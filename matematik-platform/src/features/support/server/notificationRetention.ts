import type { SupabaseClient } from '@supabase/supabase-js';
import { getAdminEmailAllowlist } from '@/lib/admin';
import { createLogger } from '@/lib/logger';
import {
  extractObjectPath,
  isSafeStorageObjectPath,
} from '@/lib/storage/private-files';

const log = createLogger('notification-retention');

/** Destek/moderasyon bildirimleri ve ekleri 12 ay saklanır (KVKK saklama planı). */
export const RETENTION_DAYS = 365;

export const RETENTION_NOTIFICATION_TYPES = [
  'message',
  'sent-message',
  'admin-message',
  'moderation',
  'report',
] as const;

const SUPPORT_ATTACHMENTS_BUCKET = 'support-attachments';
const BATCH_SIZE = 100;
// Günlük çalışmada en fazla 100 × 100 = 10.000 bildirim; kalan ertesi gün işlenir.
const MAX_BATCHES = 100;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type NotificationRetentionResult = {
  deletedNotifications: number;
  deletedStorageObjects: number;
  retentionDays: number;
};

export type ExpiredNotificationRow = {
  id: string;
  user_id: string | null;
  type: string | null;
  message: string | null;
  metadata: unknown;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_REGEX.test(value);

/**
 * Göreceli yolu (`<uid>/<dosya>` veya `support-attachments/<uid>/<dosya>`) ya da
 * `/storage/v1/object/.../support-attachments/<yol>` biçimli Supabase URL'sini
 * güvenli nesne yoluna indirger; başka kova, yabancı alan adı veya traversal null döner.
 */
export const extractSupportAttachmentPath = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const relative = trimmed.startsWith(`${SUPPORT_ATTACHMENTS_BUCKET}/`)
    ? trimmed.slice(SUPPORT_ATTACHMENTS_BUCKET.length + 1)
    : trimmed;
  const path = extractObjectPath(SUPPORT_ATTACHMENTS_BUCKET, relative);
  return isSafeStorageObjectPath(path) ? path : null;
};

const parseJsonMessage = (message: string | null): unknown => {
  if (!message) return null;
  const trimmed = message.trim();
  if (!trimmed.startsWith('{')) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
};

/**
 * Satırın eklerini silmeye yetkili olduğu tek öğrenci klasörü.
 * Yalnız admin gelen kutusundaki `message` kopyasında gönderen öğrencinin
 * `sender_id`'si kabul edilir; diğer her durumda satırın kendi `user_id`'si zorunludur.
 */
const resolveAllowedOwnerId = (
  row: ExpiredNotificationRow,
  parsedMessage: unknown,
  adminUserIds: ReadonlySet<string>,
): string | null => {
  if (
    row.type === 'message' &&
    row.user_id !== null &&
    adminUserIds.has(row.user_id)
  ) {
    const senderId = isRecord(parsedMessage)
      ? parsedMessage.sender_id
      : undefined;
    if (isUuid(senderId)) return senderId;
    const metadataSenderId = isRecord(row.metadata)
      ? row.metadata.sender_id
      : undefined;
    return isUuid(metadataSenderId) ? metadataSenderId : null;
  }
  return isUuid(row.user_id) ? row.user_id : null;
};

const collectAttachmentRefs = (source: unknown, into: unknown[]) => {
  if (!isRecord(source) || !Array.isArray(source.attachments)) return;
  for (const attachment of source.attachments) {
    if (!isRecord(attachment)) continue;
    into.push(attachment.path, attachment.url);
  }
};

/** Tek bildirimin yalnız meşru öğrenci klasörüne (`<ownerId>/...`) ait ek yollarını döndürür. */
export const collectRowStoragePaths = (
  row: ExpiredNotificationRow,
  adminUserIds: ReadonlySet<string> = new Set(),
): string[] => {
  const parsedMessage = parseJsonMessage(row.message);
  const ownerId = resolveAllowedOwnerId(row, parsedMessage, adminUserIds);
  if (!ownerId) return [];

  const refs: unknown[] = [];
  collectAttachmentRefs(row.metadata, refs);
  if (isRecord(row.metadata)) refs.push(row.metadata.image_url);
  collectAttachmentRefs(parsedMessage, refs);

  const paths = new Set<string>();
  for (const ref of refs) {
    const path = extractSupportAttachmentPath(ref);
    if (!path) continue;
    const segments = path.split('/');
    if (segments.length >= 2 && segments[0] === ownerId) paths.add(path);
  }
  return [...paths];
};

/** Bildirimlerin sahiplik doğrulamasından geçen Storage yollarını benzersiz toplar. */
export const collectNotificationStoragePaths = (
  rows: ExpiredNotificationRow[],
  adminUserIds: ReadonlySet<string> = new Set(),
): string[] => {
  const paths = new Set<string>();
  for (const row of rows) {
    for (const path of collectRowStoragePaths(row, adminUserIds)) {
      paths.add(path);
    }
  }
  return [...paths];
};

const chunk = <T>(items: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
};

const loadAdminUserIds = async (
  supabase: SupabaseClient,
): Promise<Set<string>> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .in('email', getAdminEmailAllowlist());
  if (error) throw error;
  return new Set(
    ((data ?? []) as { id: unknown }[])
      .map((profile) => profile.id)
      .filter(isUuid),
  );
};

/**
 * Silinen satırlardan sonra kalan herhangi bir bildirim (süresi dolmamış veya
 * sonraki toplu işte bekleyen) yolu hâlâ anıyorsa dosya korunur.
 * Not: `is_support_attachment_referenced` RPC'si `auth.uid()` ister; service_role
 * ile her zaman true döndüğü için burada doğrudan sorgu kullanılır.
 */
const isStillReferenced = async (
  supabase: SupabaseClient,
  path: string,
): Promise<boolean> => {
  const pattern = `"*${path}*"`;
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .or(
      [
        `message.like.${pattern}`,
        `metadata->>attachments.like.${pattern}`,
        `metadata->>image_url.like.${pattern}`,
      ].join(','),
    );
  if (error) throw error;
  return (count ?? 0) > 0;
};

/**
 * Saklama süresi dolan destek/moderasyon bildirimlerini ekleriyle birlikte siler.
 *
 * Sıra: (1) toplu işin kimlikleri ve sahiplik doğrulamalı ek yolları toplanır,
 * (2) bildirim satırları silinir, (3) yalnız gerçekten silinen satırlara ait ve
 * artık hiçbir bildirimde geçmeyen ekler Storage'dan kaldırılır. Böylece silinmiş
 * dosyaya işaret eden bildirim kalmaz; Storage hatası loglanıp fırlatılır.
 */
export async function cleanupExpiredNotifications(
  supabase: SupabaseClient,
): Promise<NotificationRetentionResult> {
  const cutoffIso = new Date(
    Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  let deletedNotifications = 0;
  let deletedStorageObjects = 0;
  let adminUserIds: Set<string> | null = null;

  for (let batch = 0; batch < MAX_BATCHES; batch++) {
    const { data, error: selectError } = await supabase
      .from('notifications')
      .select('id, user_id, type, message, metadata')
      .in('type', [...RETENTION_NOTIFICATION_TYPES])
      .lt('created_at', cutoffIso)
      .order('created_at', { ascending: true })
      .limit(BATCH_SIZE);

    if (selectError) throw selectError;
    const rows = (data ?? []) as ExpiredNotificationRow[];
    if (rows.length === 0) break;

    adminUserIds ??= await loadAdminUserIds(supabase);
    const pathsByRowId = new Map<string, string[]>();
    for (const row of rows) {
      pathsByRowId.set(row.id, collectRowStoragePaths(row, adminUserIds));
    }

    const ids = rows.map((row) => row.id);
    const { data: deletedRows, error: deleteError } = await supabase
      .from('notifications')
      .delete()
      .in('id', ids)
      .select('id');

    if (deleteError) throw deleteError;
    const deletedIds = ((deletedRows ?? []) as { id: string }[]).map(
      (row) => row.id,
    );
    if (deletedIds.length === 0) {
      // Seçilen satırlar silinemiyorsa aynı satırlar için döngüye girilmez.
      throw new Error('Süresi dolan bildirimler silinemedi (0 satır).');
    }
    deletedNotifications += deletedIds.length;

    const candidates = new Set<string>();
    for (const id of deletedIds) {
      for (const path of pathsByRowId.get(id) ?? []) candidates.add(path);
    }

    const removable: string[] = [];
    for (const path of candidates) {
      if (!(await isStillReferenced(supabase, path))) removable.push(path);
    }

    for (const pathChunk of chunk(removable, BATCH_SIZE)) {
      const { data: removed, error: storageError } = await supabase.storage
        .from(SUPPORT_ATTACHMENTS_BUCKET)
        .remove(pathChunk);
      if (storageError) {
        log.error('Bildirim ekleri silinemedi', storageError, {
          pendingPaths: pathChunk.length,
        });
        throw new Error(
          `Bildirim ekleri silinemedi (${storageError.message}); temizlik durduruldu. ` +
            `Bu çalıştırmada silinen: ${deletedNotifications} bildirim, ${deletedStorageObjects} dosya.`,
        );
      }
      deletedStorageObjects += Array.isArray(removed) ? removed.length : 0;
    }

    if (rows.length < BATCH_SIZE) break;
  }

  return {
    deletedNotifications,
    deletedStorageObjects,
    retentionDays: RETENTION_DAYS,
  };
}
