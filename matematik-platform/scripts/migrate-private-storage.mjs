#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createAdminClient, loadEnv } from './import/utils.mjs';

const LEGACY_PUBLIC_BUCKET = 'documents';
const PRIVATE_SUPPORT_BUCKET = 'support-attachments';
const UNOWNED_FOLDER = '_unowned';
export const MAX_SUPPORT_FILE_BYTES = 5 * 1024 * 1024;

const LEGACY_SUPPORT_URL_REGEX =
  /\/storage\/v1\/object\/(?:public|sign|authenticated)\/documents\/([^/?#]+)/;

const SAFE_SEGMENT_REGEX = /^[a-zA-Z0-9._-]+$/;

const SUPPORT_EXT_BY_MIME = {
  'application/pdf': 'pdf',
  'audio/aac': 'aac',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/webm': 'webm',
  'audio/x-m4a': 'm4a',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const SUPPORT_MIME_BY_EXT = {
  aac: 'audio/aac',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  mp4: 'audio/mp4',
  ogg: 'audio/ogg',
  pdf: 'application/pdf',
  png: 'image/png',
  wav: 'audio/wav',
  webm: 'audio/webm',
  webp: 'image/webp',
};

const MIME_ALIASES = {
  'audio/m4a': 'audio/mp4',
  'audio/x-wav': 'audio/wav',
  'image/jpg': 'image/jpeg',
  'video/mp4': 'audio/mp4',
  'video/ogg': 'audio/ogg',
  'video/webm': 'audio/webm',
};

export function normalizeMimeType(mimeType = '') {
  if (!mimeType || typeof mimeType !== 'string') {
    return '';
  }
  const base = mimeType.split(';')[0]?.trim().toLowerCase() || '';
  return MIME_ALIASES[base] || base;
}

export function resolveSupportMimeAndExt(rawMimeType, legacyFileName = '') {
  const dotIdx =
    typeof legacyFileName === 'string' ? legacyFileName.lastIndexOf('.') : -1;
  const rawExt =
    dotIdx > 0 ? legacyFileName.slice(dotIdx + 1).toLowerCase() : '';
  const safeFileExt = /^[a-z0-9]{1,8}$/.test(rawExt) ? rawExt : '';

  const normalizedMime = normalizeMimeType(rawMimeType);
  const inferredMime =
    normalizedMime && normalizedMime !== 'application/octet-stream'
      ? normalizedMime
      : SUPPORT_MIME_BY_EXT[safeFileExt] || 'application/octet-stream';

  const ext =
    SUPPORT_EXT_BY_MIME[inferredMime] ||
    (safeFileExt === 'jpeg' ? 'jpg' : safeFileExt) ||
    'bin';

  return {
    contentType: inferredMime,
    ext,
  };
}

export function findRepoRoot(startDir) {
  let current = path.resolve(
    startDir || path.dirname(fileURLToPath(import.meta.url)),
  );
  while (true) {
    if (fs.existsSync(path.join(current, '.git'))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return path.resolve(
        path.dirname(fileURLToPath(import.meta.url)),
        '..',
        '..',
      );
    }
    current = parent;
  }
}

function resolveCanonicalPath(targetPath) {
  const resolved = path.resolve(targetPath);
  const missingSegments = [];
  let cursor = resolved;

  while (!fs.existsSync(cursor)) {
    const parent = path.dirname(cursor);
    if (parent === cursor) {
      break;
    }
    missingSegments.unshift(path.basename(cursor));
    cursor = parent;
  }

  let base = cursor;
  try {
    base = fs.realpathSync(cursor);
  } catch {
    base = cursor;
  }

  return path.join(base, ...missingSegments);
}

export function assertManifestOutsideRepo(manifestPath, repoRoot) {
  if (
    !manifestPath ||
    typeof manifestPath !== 'string' ||
    !manifestPath.trim()
  ) {
    throw new Error('--manifest için geçerli bir dosya yolu gereklidir.');
  }

  const resolvedRepoRoot = resolveCanonicalPath(repoRoot || findRepoRoot());
  const resolvedManifest = resolveCanonicalPath(manifestPath.trim());
  const relative = path.relative(resolvedRepoRoot, resolvedManifest);

  if (
    relative === '' ||
    (!relative.startsWith('..') && !path.isAbsolute(relative))
  ) {
    throw new Error(
      'Eşleme (manifest) dosyası repo içine yazılamaz; repo dışında bir yol verin.',
    );
  }

  return resolvedManifest;
}

export function parseMigrationFlags(argv = process.argv, options = {}) {
  const rawArgs = Array.isArray(argv) ? argv.slice(2) : [];
  const modes = new Set();
  let manifestPath = null;
  let codeDeployed = false;

  for (let i = 0; i < rawArgs.length; i += 1) {
    const token = rawArgs[i];
    if (token === '--dry-run') {
      modes.add('dry-run');
      continue;
    }
    if (token === '--apply') {
      modes.add('apply');
      continue;
    }
    if (token === '--delete-public') {
      modes.add('delete-public');
      continue;
    }
    if (token === '--rollback') {
      modes.add('rollback');
      continue;
    }
    if (token === '--code-deployed') {
      codeDeployed = true;
      continue;
    }
    if (token === '--manifest') {
      const next = rawArgs[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('--manifest bayrağı bir dosya yolu gerektirir.');
      }
      if (manifestPath !== null) {
        throw new Error('--manifest birden fazla kez verilemez.');
      }
      manifestPath = next;
      i += 1;
      continue;
    }
    if (token.startsWith('--manifest=')) {
      const value = token.slice('--manifest='.length);
      if (!value) {
        throw new Error('--manifest bayrağı boş olamaz.');
      }
      if (manifestPath !== null) {
        throw new Error('--manifest birden fazla kez verilemez.');
      }
      manifestPath = value;
      continue;
    }

    throw new Error(`Bilinmeyen veya geçersiz argüman: ${token}`);
  }

  if (modes.size > 1) {
    throw new Error(
      `Çelişen çalışma modları birlikte kullanılamaz: ${[...modes].join(', ')}`,
    );
  }

  const mode = modes.size === 1 ? [...modes][0] : 'dry-run';

  if (mode === 'dry-run') {
    if (codeDeployed) {
      throw new Error('--code-deployed yalnız --apply ile kullanılır.');
    }
    if (manifestPath !== null) {
      throw new Error(
        '--manifest yalnız --apply, --delete-public veya --rollback ile kullanılır.',
      );
    }
    return {
      apply: false,
      codeDeployed: false,
      deletePublic: false,
      dryRun: true,
      manifestPath: null,
      mode: 'dry-run',
      rollback: false,
    };
  }

  if (mode === 'apply' && !codeDeployed) {
    throw new Error(
      '--apply için yeni kod yayında olmalı (--code-deployed bayrağı zorunludur).',
    );
  }

  if (mode !== 'apply' && codeDeployed) {
    throw new Error('--code-deployed yalnız --apply ile kullanılır.');
  }

  if (!manifestPath) {
    throw new Error(`--${mode} için --manifest <dosya> zorunludur.`);
  }

  const validatedManifest = assertManifestOutsideRepo(
    manifestPath,
    options.repoRoot,
  );

  return {
    apply: mode === 'apply',
    codeDeployed,
    deletePublic: mode === 'delete-public',
    dryRun: false,
    manifestPath: validatedManifest,
    mode,
    rollback: mode === 'rollback',
  };
}

export function extractLegacySupportFileName(value) {
  if (!value || typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  let candidate = '';
  const urlMatch = LEGACY_SUPPORT_URL_REGEX.exec(trimmed);
  if (urlMatch) {
    try {
      candidate = decodeURIComponent(urlMatch[1] || '');
    } catch {
      return null;
    }
  } else if (
    !trimmed.includes('/') &&
    !trimmed.includes('\\') &&
    !trimmed.includes('://')
  ) {
    candidate = trimmed.split(/[?#]/, 1)[0] || '';
  } else {
    return null;
  }

  if (
    !candidate.startsWith('support_') ||
    candidate.includes('/') ||
    candidate.includes('\\') ||
    candidate.includes('..') ||
    candidate.includes('\0')
  ) {
    return null;
  }

  return candidate;
}

export function isValidOwnerUid(value) {
  if (!value || typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  return (
    Boolean(trimmed) &&
    trimmed !== UNOWNED_FOLDER &&
    !trimmed.includes('/') &&
    !trimmed.includes('..') &&
    SAFE_SEGMENT_REGEX.test(trimmed)
  );
}

export function buildPrivateSupportPath(
  ownerFolder,
  legacyFileName,
  rawMimeType = '',
) {
  const hashHex = crypto
    .createHash('sha256')
    .update(String(legacyFileName))
    .digest('hex')
    .slice(0, 32);
  const { ext } = resolveSupportMimeAndExt(rawMimeType, legacyFileName);
  return `${ownerFolder}/${hashHex}.${ext}`;
}

function addReference(ownerMap, legacyFileName, ownerUid) {
  if (!legacyFileName || !isValidOwnerUid(ownerUid)) {
    return;
  }
  let owners = ownerMap.get(legacyFileName);
  if (!owners) {
    owners = new Set();
    ownerMap.set(legacyFileName, owners);
  }
  owners.add(ownerUid.trim());
}

function parseJsonObject(raw) {
  if (!raw || typeof raw !== 'string') {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed
      : null;
  } catch {
    return null;
  }
}

export function collectSupportReferencesFromNotifications(notifications = []) {
  const ownerMap = new Map();

  for (const row of notifications) {
    if (!row || typeof row !== 'object') {
      continue;
    }

    if (row.type === 'message' && typeof row.message === 'string') {
      const payload = parseJsonObject(row.message);
      const ownerUid =
        typeof payload?.sender_id === 'string' ? payload.sender_id : '';
      if (Array.isArray(payload?.attachments)) {
        for (const item of payload.attachments) {
          if (!item || typeof item !== 'object') continue;
          const legacyName =
            extractLegacySupportFileName(item.url) ||
            extractLegacySupportFileName(item.path);
          if (legacyName) {
            addReference(ownerMap, legacyName, ownerUid);
          }
        }
      }
    }

    if (row.metadata && typeof row.metadata === 'object') {
      const ownerUid = typeof row.user_id === 'string' ? row.user_id : '';
      if (Array.isArray(row.metadata.attachments)) {
        for (const item of row.metadata.attachments) {
          if (!item || typeof item !== 'object') continue;
          const legacyName =
            extractLegacySupportFileName(item.url) ||
            extractLegacySupportFileName(item.path);
          if (legacyName) {
            addReference(ownerMap, legacyName, ownerUid);
          }
        }
      }
      if (typeof row.metadata.image_url === 'string') {
        const legacyName = extractLegacySupportFileName(row.metadata.image_url);
        if (legacyName) {
          addReference(ownerMap, legacyName, ownerUid);
        }
      }
    }
  }

  return ownerMap;
}

export function collectAllReferencedLegacyNames(notifications = []) {
  const names = new Set();

  for (const row of notifications) {
    if (!row || typeof row !== 'object') continue;

    if (row.type === 'message' && typeof row.message === 'string') {
      const payload = parseJsonObject(row.message);
      if (Array.isArray(payload?.attachments)) {
        for (const item of payload.attachments) {
          if (!item || typeof item !== 'object') continue;
          const legacyName =
            extractLegacySupportFileName(item.url) ||
            extractLegacySupportFileName(item.path);
          if (legacyName) names.add(legacyName);
        }
      }
    }

    if (row.metadata && typeof row.metadata === 'object') {
      if (Array.isArray(row.metadata.attachments)) {
        for (const item of row.metadata.attachments) {
          if (!item || typeof item !== 'object') continue;
          const legacyName =
            extractLegacySupportFileName(item.url) ||
            extractLegacySupportFileName(item.path);
          if (legacyName) names.add(legacyName);
        }
      }
      if (typeof row.metadata.image_url === 'string') {
        const legacyName = extractLegacySupportFileName(row.metadata.image_url);
        if (legacyName) names.add(legacyName);
      }
    }
  }

  return names;
}

function rewriteAttachmentItem(item, legacyToTargetMap) {
  if (!item || typeof item !== 'object') {
    return { changed: false, item };
  }

  const legacyName =
    extractLegacySupportFileName(item.url) ||
    extractLegacySupportFileName(item.path);

  if (!legacyName) {
    return { changed: false, item };
  }

  const targetPath = legacyToTargetMap.get(legacyName);
  if (!targetPath) {
    return { changed: false, item };
  }

  const nextItem = {
    kind: item.kind === 'audio' ? 'audio' : 'image',
    name: typeof item.name === 'string' && item.name.trim() ? item.name : 'Ek',
    path: targetPath,
  };

  return { changed: true, item: nextItem, legacyName };
}

export function rewriteNotificationRow(row, legacyToTargetMap) {
  /** @type {{ message?: string; metadata?: Record<string, unknown> }} */
  const updates = {};
  if (!row || typeof row !== 'object') {
    return { changed: false, referencedLegacyFiles: [], updates };
  }

  const referencedLegacyFiles = new Set();
  let changed = false;

  if (row.type === 'message' && typeof row.message === 'string') {
    const payload = parseJsonObject(row.message);
    if (payload && Array.isArray(payload.attachments)) {
      let msgAttachmentsChanged = false;
      const nextAttachments = payload.attachments.map((item) => {
        const rewritten = rewriteAttachmentItem(item, legacyToTargetMap);
        if (rewritten.changed) {
          msgAttachmentsChanged = true;
          referencedLegacyFiles.add(rewritten.legacyName);
        }
        return rewritten.item;
      });

      if (msgAttachmentsChanged) {
        updates.message = JSON.stringify({
          ...payload,
          attachments: nextAttachments,
        });
        changed = true;
      }
    }
  }

  if (row.metadata && typeof row.metadata === 'object') {
    const nextMetadata = { ...row.metadata };
    let metadataChanged = false;

    if (Array.isArray(row.metadata.attachments)) {
      let listChanged = false;
      const nextAttachments = row.metadata.attachments.map((item) => {
        const rewritten = rewriteAttachmentItem(item, legacyToTargetMap);
        if (rewritten.changed) {
          listChanged = true;
          referencedLegacyFiles.add(rewritten.legacyName);
        }
        return rewritten.item;
      });

      if (listChanged) {
        nextMetadata.attachments = nextAttachments;
        metadataChanged = true;
      }
    }

    if (typeof row.metadata.image_url === 'string') {
      const legacyName = extractLegacySupportFileName(row.metadata.image_url);
      const targetPath = legacyName ? legacyToTargetMap.get(legacyName) : null;
      if (legacyName && targetPath) {
        nextMetadata.image_url = targetPath;
        referencedLegacyFiles.add(legacyName);
        metadataChanged = true;
      }
    }

    if (metadataChanged) {
      updates.metadata = nextMetadata;
      changed = true;
    }
  }

  return {
    changed,
    referencedLegacyFiles: [...referencedLegacyFiles],
    updates,
  };
}

function getStorageEntrySize(entry) {
  if (!entry || typeof entry !== 'object') return null;
  if (typeof entry.metadata?.size === 'number') return entry.metadata.size;
  if (typeof entry.size === 'number') return entry.size;
  return null;
}

function getStorageEntryMime(entry) {
  if (!entry || typeof entry !== 'object') return '';
  if (typeof entry.metadata?.mimetype === 'string') {
    return entry.metadata.mimetype;
  }
  if (typeof entry.mimetype === 'string') return entry.mimetype;
  return '';
}

export function planStorageMigration(
  storageFiles = [],
  notifications = [],
  existingManifestFiles = [],
) {
  const supportEntries = storageFiles
    .map((entry) =>
      typeof entry === 'string'
        ? { mime: '', name: entry, size: null }
        : {
            mime: getStorageEntryMime(entry),
            name: entry?.name || '',
            size: getStorageEntrySize(entry),
          },
    )
    .filter((entry) => Boolean(extractLegacySupportFileName(entry.name)));

  const existingByName = new Map(
    (Array.isArray(existingManifestFiles) ? existingManifestFiles : [])
      .filter((item) => item && typeof item.eskiAd === 'string')
      .map((item) => [item.eskiAd, item]),
  );

  const ownerMap = collectSupportReferencesFromNotifications(notifications);
  const matched = [];
  const unowned = [];
  const oversized = [];

  for (const entry of supportEntries) {
    const legacyFileName = entry.name;
    if (entry.size !== null && entry.size > MAX_SUPPORT_FILE_BYTES) {
      oversized.push({
        boyut: entry.size,
        legacyFileName,
      });
      continue;
    }

    const owners = ownerMap.get(legacyFileName);
    if (!owners || owners.size !== 1) {
      // Yarıda kesilen --apply sonrası bildirim zaten güncellenmişse eşleme dosyasındaki sahibi koru.
      const prev = existingByName.get(legacyFileName);
      const prevOwner =
        prev &&
        (prev.durum === 'copied' || prev.durum === 'deleted_public') &&
        typeof prev.yeniYol === 'string'
          ? prev.yeniYol.split('/')[0]
          : '';
      if (prev && prevOwner && isValidOwnerUid(prevOwner)) {
        matched.push({
          boyut: entry.size,
          legacyFileName,
          ownerUid: prevOwner,
          targetPath: prev.yeniYol,
        });
        continue;
      }

      unowned.push({
        boyut: entry.size,
        legacyFileName,
        ownerUid: UNOWNED_FOLDER,
        targetPath: buildPrivateSupportPath(
          UNOWNED_FOLDER,
          legacyFileName,
          entry.mime,
        ),
      });
      continue;
    }

    const [ownerUid] = owners;
    matched.push({
      boyut: entry.size,
      legacyFileName,
      ownerUid,
      targetPath: buildPrivateSupportPath(ownerUid, legacyFileName, entry.mime),
    });
  }

  const pathMap = new Map(
    matched.map((item) => [item.legacyFileName, item.targetPath]),
  );

  let rowsToUpdateCount = 0;
  for (const row of notifications) {
    if (rewriteNotificationRow(row, pathMap).changed) {
      rowsToUpdateCount += 1;
    }
  }

  return {
    matched,
    oversized,
    oversizedCount: oversized.length,
    rowsToUpdateCount,
    totalSupportFiles: supportEntries.length,
    unowned,
    unownedCount: unowned.length,
  };
}

export function formatMigrationReport(stats) {
  return [
    `[migrate-private-storage] mod=${stats.mode}`,
    `  toplam_destek_dosyasi: ${stats.totalSupportFiles ?? 0}`,
    `  eslesen_dosya: ${stats.matchedCount ?? 0}`,
    `  sahipsiz_veya_celisen_unowned: ${stats.unownedCount ?? 0}`,
    `  limit_ustu_oversized: ${stats.oversizedCount ?? 0}`,
    `  kopyalanan: ${stats.copiedCount ?? 0}`,
    `  zaten_mevcut_atlanan: ${stats.skippedExistingCount ?? 0}`,
    `  dogrulanan: ${stats.verifiedCount ?? 0}`,
    `  guncellenecek_bildirim_satiri: ${stats.rowsToUpdateCount ?? 0}`,
    `  guncellenen_bildirim_satiri: ${stats.rowsUpdatedCount ?? 0}`,
    `  silinen_eski_public_dosya: ${stats.deletedPublicCount ?? 0}`,
    `  geri_alinan_bildirim_satiri: ${stats.rolledBackCount ?? 0}`,
    `  geri_almada_atlanan_degismis_satir: ${stats.rollbackSkippedCount ?? 0}`,
    `  hata_sayisi: ${stats.errorCount ?? 0}`,
  ].join('\n');
}

async function writeManifestAtomically(manifestPath, manifest) {
  const dir = path.dirname(manifestPath);
  await fsp.mkdir(dir, { recursive: true });
  const tempPath = path.join(
    dir,
    `.${path.basename(manifestPath)}.tmp.${process.pid}.${crypto.randomBytes(6).toString('hex')}`,
  );
  manifest.updatedAt = new Date().toISOString();
  const payload = `${JSON.stringify(manifest, null, 2)}\n`;
  await fsp.writeFile(tempPath, payload, { encoding: 'utf8', mode: 0o600 });
  await fsp.chmod(tempPath, 0o600);
  await fsp.rename(tempPath, manifestPath);
  await fsp.chmod(manifestPath, 0o600);
}

async function readManifestFile(manifestPath, { allowMissing = false } = {}) {
  try {
    const raw = await fsp.readFile(manifestPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.files) ||
      !Array.isArray(parsed.notifications)
    ) {
      throw new Error('Eşleme (manifest) dosyası geçersiz biçimde.');
    }
    return parsed;
  } catch (error) {
    if (allowMissing && error && error.code === 'ENOENT') {
      return {
        createdAt: new Date().toISOString(),
        files: [],
        notifications: [],
        updatedAt: new Date().toISOString(),
        version: 1,
      };
    }
    throw error;
  }
}

function upsertManifestFile(manifest, record) {
  const idx = manifest.files.findIndex((item) => item.eskiAd === record.eskiAd);
  if (idx >= 0) {
    manifest.files[idx] = { ...manifest.files[idx], ...record };
  } else {
    manifest.files.push(record);
  }
}

function upsertManifestNotification(manifest, record) {
  const idx = manifest.notifications.findIndex((item) => item.id === record.id);
  if (idx >= 0) {
    // Orijinal değerler yeniden çalıştırmada asla ezilmez.
    const nextRecord = {
      ...manifest.notifications[idx],
      ...record,
      originalMessage: manifest.notifications[idx].originalMessage,
      originalMetadata: manifest.notifications[idx].originalMetadata,
    };
    manifest.notifications[idx] = nextRecord;
    return nextRecord;
  }
  manifest.notifications.push(record);
  return record;
}

function stableJsonEqual(a, b) {
  const normalize = (value) => {
    if (value === null || typeof value !== 'object') {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map(normalize);
    }
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      sorted[key] = normalize(value[key]);
    }
    return sorted;
  };
  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}

async function listAllLegacySupportFiles(adminClient) {
  const result = [];
  const pageSize = 100;
  let offset = 0;

  while (true) {
    const { data, error } = await adminClient.storage
      .from(LEGACY_PUBLIC_BUCKET)
      .list('', { limit: pageSize, offset, search: 'support_' });

    if (error) {
      throw new Error(`Storage listeleme hatası: ${error.message}`);
    }

    const batch = data ?? [];
    for (const item of batch) {
      if (item?.name && extractLegacySupportFileName(item.name)) {
        result.push(item);
      }
    }

    if (batch.length < pageSize) {
      break;
    }
    offset += pageSize;
  }

  return result;
}

async function fetchAllNotifications(adminClient) {
  const rows = [];
  const pageSize = 500;
  let from = 0;

  while (true) {
    const { data, error } = await adminClient
      .from('notifications')
      .select('id, user_id, type, message, metadata')
      .in('type', ['message', 'sent-message', 'admin-message'])
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Bildirim okuma hatası: ${error.message}`);
    }

    const batch = data ?? [];
    rows.push(...batch);

    if (batch.length < pageSize) {
      break;
    }
    from += pageSize;
  }

  return rows;
}

async function inspectStorageObject(adminClient, bucket, objectPath) {
  const slashIdx = objectPath.lastIndexOf('/');
  const folder = slashIdx >= 0 ? objectPath.slice(0, slashIdx) : '';
  const fileName = slashIdx >= 0 ? objectPath.slice(slashIdx + 1) : objectPath;

  const { data, error } = await adminClient.storage
    .from(bucket)
    .list(folder, { limit: 50, search: fileName });

  if (error || !Array.isArray(data)) {
    return null;
  }

  const found = data.find((entry) => entry?.name === fileName);
  if (!found) {
    return null;
  }

  return {
    exists: true,
    size: getStorageEntrySize(found),
  };
}

async function runApply(adminClient, flags, logger) {
  const manifest = await readManifestFile(flags.manifestPath, {
    allowMissing: true,
  });

  const [storageFiles, notifications] = await Promise.all([
    listAllLegacySupportFiles(adminClient),
    fetchAllNotifications(adminClient),
  ]);

  const plan = planStorageMigration(
    storageFiles,
    notifications,
    manifest.files,
  );
  const stats = {
    copiedCount: 0,
    deletedPublicCount: 0,
    errorCount: 0,
    exitCode: 0,
    matchedCount: plan.matched.length,
    mode: 'apply',
    oversizedCount: 0,
    rolledBackCount: 0,
    rollbackSkippedCount: 0,
    rowsToUpdateCount: plan.rowsToUpdateCount,
    rowsUpdatedCount: 0,
    skippedExistingCount: 0,
    totalSupportFiles: plan.totalSupportFiles,
    unownedCount: plan.unowned.length,
    verifiedCount: 0,
  };

  for (const oversizedItem of plan.oversized) {
    stats.oversizedCount += 1;
    upsertManifestFile(manifest, {
      boyut: oversizedItem.boyut,
      durum: 'oversized',
      eskiAd: oversizedItem.legacyFileName,
      yeniYol: null,
    });
    await writeManifestAtomically(flags.manifestPath, manifest);
  }

  const verifiedOwnedMap = new Map();
  const workItems = [
    ...plan.matched.map((item) => ({ ...item, targetStatus: 'copied' })),
    ...plan.unowned.map((item) => ({ ...item, targetStatus: 'unowned' })),
  ];

  for (const item of workItems) {
    const existingPrivate = await inspectStorageObject(
      adminClient,
      PRIVATE_SUPPORT_BUCKET,
      item.targetPath,
    );

    if (
      existingPrivate?.exists &&
      item.boyut !== null &&
      existingPrivate.size === item.boyut
    ) {
      stats.skippedExistingCount += 1;
      stats.verifiedCount += 1;
      if (item.targetStatus === 'copied') {
        verifiedOwnedMap.set(item.legacyFileName, item.targetPath);
      }
      upsertManifestFile(manifest, {
        boyut: item.boyut,
        durum: item.targetStatus,
        eskiAd: item.legacyFileName,
        yeniYol: item.targetPath,
      });
      await writeManifestAtomically(flags.manifestPath, manifest);
      continue;
    }

    const { data: blob, error: downloadError } = await adminClient.storage
      .from(LEGACY_PUBLIC_BUCKET)
      .download(item.legacyFileName);

    if (downloadError || !blob) {
      stats.errorCount += 1;
      upsertManifestFile(manifest, {
        boyut: item.boyut ?? 0,
        durum: 'error',
        eskiAd: item.legacyFileName,
        yeniYol: item.targetPath,
      });
      await writeManifestAtomically(flags.manifestPath, manifest);
      continue;
    }

    const actualSize = typeof blob.size === 'number' ? blob.size : 0;
    if (actualSize > MAX_SUPPORT_FILE_BYTES) {
      stats.oversizedCount += 1;
      if (item.targetStatus === 'copied') {
        stats.matchedCount = Math.max(0, stats.matchedCount - 1);
      } else {
        stats.unownedCount = Math.max(0, stats.unownedCount - 1);
      }
      upsertManifestFile(manifest, {
        boyut: actualSize,
        durum: 'oversized',
        eskiAd: item.legacyFileName,
        yeniYol: null,
      });
      await writeManifestAtomically(flags.manifestPath, manifest);
      continue;
    }

    if (existingPrivate?.exists && existingPrivate.size === actualSize) {
      stats.skippedExistingCount += 1;
      stats.verifiedCount += 1;
      if (item.targetStatus === 'copied') {
        verifiedOwnedMap.set(item.legacyFileName, item.targetPath);
      }
      upsertManifestFile(manifest, {
        boyut: actualSize,
        durum: item.targetStatus,
        eskiAd: item.legacyFileName,
        yeniYol: item.targetPath,
      });
      await writeManifestAtomically(flags.manifestPath, manifest);
      continue;
    }

    const { contentType } = resolveSupportMimeAndExt(
      blob.type,
      item.legacyFileName,
    );
    const uploadBlob = new Blob([await blob.arrayBuffer()], {
      type: contentType,
    });

    const { error: uploadError } = await adminClient.storage
      .from(PRIVATE_SUPPORT_BUCKET)
      .upload(item.targetPath, uploadBlob, {
        contentType,
        upsert: Boolean(existingPrivate?.exists),
      });

    if (uploadError) {
      stats.errorCount += 1;
      upsertManifestFile(manifest, {
        boyut: actualSize,
        durum: 'error',
        eskiAd: item.legacyFileName,
        yeniYol: item.targetPath,
      });
      await writeManifestAtomically(flags.manifestPath, manifest);
      continue;
    }
    stats.copiedCount += 1;

    const verified = await inspectStorageObject(
      adminClient,
      PRIVATE_SUPPORT_BUCKET,
      item.targetPath,
    );
    if (
      !verified?.exists ||
      (verified.size !== null && verified.size !== actualSize)
    ) {
      stats.errorCount += 1;
      upsertManifestFile(manifest, {
        boyut: actualSize,
        durum: 'error',
        eskiAd: item.legacyFileName,
        yeniYol: item.targetPath,
      });
      await writeManifestAtomically(flags.manifestPath, manifest);
      continue;
    }

    stats.verifiedCount += 1;
    if (item.targetStatus === 'copied') {
      verifiedOwnedMap.set(item.legacyFileName, item.targetPath);
    }

    upsertManifestFile(manifest, {
      boyut: actualSize,
      durum: item.targetStatus,
      eskiAd: item.legacyFileName,
      yeniYol: item.targetPath,
    });
    await writeManifestAtomically(flags.manifestPath, manifest);
  }

  const manifestNotificationById = new Map(
    manifest.notifications.map((item) => [item.id, item]),
  );

  for (const row of notifications) {
    const rewritten = rewriteNotificationRow(row, verifiedOwnedMap);
    const existingNotif = manifestNotificationById.get(row.id);

    if (!rewritten.changed) {
      if (
        existingNotif &&
        !existingNotif.rolledBack &&
        existingNotif.status === 'pending' &&
        (row.message ?? null) === (existingNotif.writtenMessage ?? null) &&
        stableJsonEqual(
          row.metadata ?? null,
          existingNotif.writtenMetadata ?? null,
        )
      ) {
        existingNotif.status = 'done';
        await writeManifestAtomically(flags.manifestPath, manifest);
      }
      continue;
    }

    const writtenMessage =
      'message' in rewritten.updates
        ? rewritten.updates.message
        : (row.message ?? null);
    const writtenMetadata =
      'metadata' in rewritten.updates
        ? rewritten.updates.metadata
        : (row.metadata ?? null);

    // Bildirim satırını güncellemeden ÖNCE özgün değerler pending olarak kalıcılaştırılır.
    const pendingRecord = upsertManifestNotification(manifest, {
      id: row.id,
      originalMessage: row.message ?? null,
      originalMetadata: row.metadata ?? null,
      rolledBack: false,
      status: 'pending',
      writtenMessage,
      writtenMetadata,
    });
    manifestNotificationById.set(row.id, pendingRecord);
    await writeManifestAtomically(flags.manifestPath, manifest);

    const { error: updateError } = await adminClient
      .from('notifications')
      .update(rewritten.updates)
      .eq('id', row.id);

    if (updateError) {
      stats.errorCount += 1;
      continue;
    }

    stats.rowsUpdatedCount += 1;
    const doneRecord = upsertManifestNotification(manifest, {
      id: row.id,
      originalMessage: row.message ?? null,
      originalMetadata: row.metadata ?? null,
      rolledBack: false,
      status: 'done',
      writtenMessage,
      writtenMetadata,
    });
    manifestNotificationById.set(row.id, doneRecord);
    await writeManifestAtomically(flags.manifestPath, manifest);
  }

  await writeManifestAtomically(flags.manifestPath, manifest);

  if (stats.oversizedCount > 0) {
    stats.exitCode = 2;
  } else if (stats.errorCount > 0) {
    stats.exitCode = 1;
  }

  logger(formatMigrationReport(stats));
  return stats;
}

async function runDeletePublic(adminClient, flags, logger) {
  const manifest = await readManifestFile(flags.manifestPath, {
    allowMissing: false,
  });
  const notifications = await fetchAllNotifications(adminClient);
  const stillReferenced = collectAllReferencedLegacyNames(notifications);

  const stats = {
    copiedCount: 0,
    deletedPublicCount: 0,
    errorCount: 0,
    exitCode: 0,
    matchedCount: manifest.files.filter((f) => f.durum === 'copied').length,
    mode: 'delete-public',
    oversizedCount: manifest.files.filter((f) => f.durum === 'oversized')
      .length,
    rolledBackCount: 0,
    rollbackSkippedCount: 0,
    rowsToUpdateCount: 0,
    rowsUpdatedCount: 0,
    skippedExistingCount: 0,
    totalSupportFiles: manifest.files.length,
    unownedCount: manifest.files.filter((f) => f.durum === 'unowned').length,
    verifiedCount: 0,
  };

  for (const entry of manifest.files) {
    if (entry.durum === 'deleted_public' || entry.durum === 'oversized') {
      continue;
    }
    if (
      (entry.durum !== 'copied' && entry.durum !== 'unowned') ||
      !entry.yeniYol
    ) {
      continue;
    }

    const privateObj = await inspectStorageObject(
      adminClient,
      PRIVATE_SUPPORT_BUCKET,
      entry.yeniYol,
    );
    if (
      !privateObj?.exists ||
      privateObj.size === null ||
      privateObj.size !== entry.boyut
    ) {
      stats.errorCount += 1;
      continue;
    }

    if (stillReferenced.has(entry.eskiAd)) {
      stats.errorCount += 1;
      continue;
    }

    stats.verifiedCount += 1;

    const publicObj = await inspectStorageObject(
      adminClient,
      LEGACY_PUBLIC_BUCKET,
      entry.eskiAd,
    );
    if (!publicObj?.exists) {
      entry.durum = 'deleted_public';
      await writeManifestAtomically(flags.manifestPath, manifest);
      continue;
    }

    const { error: removeError } = await adminClient.storage
      .from(LEGACY_PUBLIC_BUCKET)
      .remove([entry.eskiAd]);

    if (removeError) {
      stats.errorCount += 1;
      continue;
    }

    entry.durum = 'deleted_public';
    stats.deletedPublicCount += 1;
    await writeManifestAtomically(flags.manifestPath, manifest);
  }

  if (stats.oversizedCount > 0) {
    stats.exitCode = 2;
  } else if (stats.errorCount > 0) {
    stats.exitCode = 1;
  }

  logger(formatMigrationReport(stats));
  return stats;
}

async function runRollback(adminClient, flags, logger) {
  const manifest = await readManifestFile(flags.manifestPath, {
    allowMissing: false,
  });

  if (manifest.files.some((entry) => entry.durum === 'deleted_public')) {
    throw new Error(
      'Açık (public) kopyalar silindiği için geri alma reddedildi.',
    );
  }

  for (const entry of manifest.files) {
    if (entry.durum === 'copied') {
      const publicObj = await inspectStorageObject(
        adminClient,
        LEGACY_PUBLIC_BUCKET,
        entry.eskiAd,
      );
      if (!publicObj?.exists) {
        throw new Error(
          'Açık (public) kopya kovada bulunamadığı için geri alma reddedildi.',
        );
      }
    }
  }

  const notifications = await fetchAllNotifications(adminClient);
  const byId = new Map(notifications.map((row) => [row.id, row]));

  const stats = {
    copiedCount: 0,
    deletedPublicCount: 0,
    errorCount: 0,
    exitCode: 0,
    matchedCount: manifest.files.filter((f) => f.durum === 'copied').length,
    mode: 'rollback',
    oversizedCount: manifest.files.filter((f) => f.durum === 'oversized')
      .length,
    rolledBackCount: 0,
    rollbackSkippedCount: 0,
    rowsToUpdateCount: manifest.notifications.filter((n) => !n.rolledBack)
      .length,
    rowsUpdatedCount: 0,
    skippedExistingCount: 0,
    totalSupportFiles: manifest.files.length,
    unownedCount: manifest.files.filter((f) => f.durum === 'unowned').length,
    verifiedCount: 0,
  };

  for (const record of manifest.notifications) {
    if (record.rolledBack) {
      continue;
    }
    if (
      record.status !== undefined &&
      record.status !== 'pending' &&
      record.status !== 'done'
    ) {
      continue;
    }

    const currentRow = byId.get(record.id);
    if (!currentRow) {
      stats.rollbackSkippedCount += 1;
      continue;
    }

    const messageMatches =
      (currentRow.message ?? null) === (record.writtenMessage ?? null);
    const metadataMatches = stableJsonEqual(
      currentRow.metadata ?? null,
      record.writtenMetadata ?? null,
    );

    if (!messageMatches || !metadataMatches) {
      stats.rollbackSkippedCount += 1;
      continue;
    }

    const { error: updateError } = await adminClient
      .from('notifications')
      .update({
        message: record.originalMessage,
        metadata: record.originalMetadata,
      })
      .eq('id', record.id);

    if (updateError) {
      stats.errorCount += 1;
      continue;
    }

    record.rolledBack = true;
    stats.rolledBackCount += 1;
    await writeManifestAtomically(flags.manifestPath, manifest);
  }

  if (stats.errorCount > 0) {
    stats.exitCode = 1;
  }

  logger(formatMigrationReport(stats));
  return stats;
}

export async function runMigration(argv = process.argv, deps = {}) {
  const flags = parseMigrationFlags(argv, { repoRoot: deps.repoRoot });
  const logger = deps.logger ?? ((line) => console.log(line));

  let adminClient = deps.adminClient;
  if (!adminClient) {
    loadEnv();
    adminClient = createAdminClient();
  }

  if (flags.dryRun) {
    const [storageFiles, notifications] = await Promise.all([
      listAllLegacySupportFiles(adminClient),
      fetchAllNotifications(adminClient),
    ]);
    const plan = planStorageMigration(storageFiles, notifications);
    const stats = {
      copiedCount: 0,
      deletedPublicCount: 0,
      errorCount: 0,
      exitCode: plan.oversizedCount > 0 ? 2 : 0,
      matchedCount: plan.matched.length,
      mode: 'dry-run',
      oversizedCount: plan.oversizedCount,
      rolledBackCount: 0,
      rollbackSkippedCount: 0,
      rowsToUpdateCount: plan.rowsToUpdateCount,
      rowsUpdatedCount: 0,
      skippedExistingCount: 0,
      totalSupportFiles: plan.totalSupportFiles,
      unownedCount: plan.unownedCount,
      verifiedCount: 0,
    };
    logger(formatMigrationReport(stats));
    return stats;
  }

  if (flags.apply) {
    return runApply(adminClient, flags, logger);
  }

  if (flags.deletePublic) {
    return runDeletePublic(adminClient, flags, logger);
  }

  return runRollback(adminClient, flags, logger);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  runMigration()
    .then((stats) => {
      if (stats?.exitCode) {
        process.exitCode = stats.exitCode;
      }
    })
    .catch((error) => {
      console.error(
        `[migrate-private-storage] Hata: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`,
      );
      process.exitCode = 1;
    });
}
