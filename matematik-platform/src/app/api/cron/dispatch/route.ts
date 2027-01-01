import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isAuthorizedCronRequest } from '@/lib/cron-auth';
import { sendDueLiveLessonReminders } from '@/features/live-lessons/server/liveLessons';
import { sendDueStreakReminders } from '@/features/profile/server/streakReminders';
import { cleanupExpiredNotifications } from '@/features/support/server/notificationRetention';
import { scanCurrentWeekWorksheetCandidates } from '@/lib/worksheet-candidate-scan';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { createLogger } from '@/lib/logger';
import {
  extractObjectPath,
  isSafeStorageObjectPath,
} from '@/lib/storage/private-files';

const log = createLogger('cron-dispatch');

export const runtime = 'nodejs';

/**
 * Kişisel veri saklama temizliği varsayılan olarak yalnız sayar (dry-run).
 * Gerçek silme; ilk 14 gün (1 Ocak 2027 + 14 gün) geçtikten sonra ve kullanıcı
 * sayımları doğrulayıp PERSONAL_DATA_PURGE_DRY_RUN=false ayarladığında başlar.
 */
const PERSONAL_DATA_PURGE_ENABLE_AFTER = '2027-01-15T00:00:00.000Z';
const SUBMISSIONS_BUCKET = 'submissions';
const SUBMISSION_PAGE_SIZE = 500;
const STORAGE_REMOVE_CHUNK = 100;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ExpiredSubmissionRow = {
  id: string;
  student_id: string | null;
  file_url: string | null;
  annotated_feedback_url: string | null;
};

/**
 * Teslimin yalnız kendisine ait nesne yolları: öğrencinin klasörü
 * (`<student_id>/...`) ve teslime bağlı çizimli geri bildirim (`annotations/<id>_...`).
 */
const submissionStoragePaths = (row: ExpiredSubmissionRow): string[] => {
  const paths: string[] = [];
  const filePath = extractObjectPath(SUBMISSIONS_BUCKET, row.file_url);
  if (
    isSafeStorageObjectPath(filePath) &&
    typeof row.student_id === 'string' &&
    UUID_REGEX.test(row.student_id)
  ) {
    const segments = filePath.split('/');
    if (segments.length >= 2 && segments[0] === row.student_id) {
      paths.push(filePath);
    }
  }
  const annotationPath = extractObjectPath(
    SUBMISSIONS_BUCKET,
    row.annotated_feedback_url,
  );
  if (
    isSafeStorageObjectPath(annotationPath) &&
    annotationPath.startsWith(`annotations/${row.id}_`)
  ) {
    paths.push(annotationPath);
  }
  return paths;
};

/**
 * Akademik saklama süresi dolan teslimlerin dosyalarını, satırlar
 * purge_expired_personal_data(false) ile silinmeden önce kaldırır.
 * Sınır tek kaynaktan (RPC dry-run raporu) okunur; Storage hatası fırlatılır
 * ve satır silme atlanır, böylece ertesi çalıştırmada yeniden denenir.
 */
async function removeExpiredSubmissionFiles(
  supabase: SupabaseClient,
): Promise<number> {
  const { data: preview, error: previewError } = await supabase.rpc(
    'purge_expired_personal_data',
    { dry_run: true },
  );
  if (previewError) throw previewError;
  const cutoff = (preview as { cutoffs?: { academic_records?: unknown } })
    ?.cutoffs?.academic_records;
  if (typeof cutoff !== 'string' || !cutoff) {
    throw new Error('Akademik saklama sınırı alınamadı.');
  }

  const paths = new Set<string>();
  for (let offset = 0; ; offset += SUBMISSION_PAGE_SIZE) {
    const { data, error } = await supabase
      .from('assignment_submissions')
      .select('id, student_id, file_url, annotated_feedback_url')
      .lt('submitted_at', cutoff)
      .order('id', { ascending: true })
      .range(offset, offset + SUBMISSION_PAGE_SIZE - 1);
    if (error) throw error;
    const rows = (data ?? []) as ExpiredSubmissionRow[];
    for (const row of rows) {
      for (const path of submissionStoragePaths(row)) paths.add(path);
    }
    if (rows.length < SUBMISSION_PAGE_SIZE) break;
  }

  const allPaths = [...paths];
  let removedCount = 0;
  for (let index = 0; index < allPaths.length; index += STORAGE_REMOVE_CHUNK) {
    const { data: removed, error } = await supabase.storage
      .from(SUBMISSIONS_BUCKET)
      .remove(allPaths.slice(index, index + STORAGE_REMOVE_CHUNK));
    if (error) {
      throw new Error(
        `Teslim dosyaları silinemedi (${error.message}); satır silme atlandı.`,
      );
    }
    removedCount += Array.isArray(removed) ? removed.length : 0;
  }
  return removedCount;
}

const errorMessage = (err: unknown): string => {
  if (err instanceof Error) return err.message;
  if (
    typeof err === 'object' &&
    err !== null &&
    'message' in err &&
    typeof err.message === 'string'
  ) {
    return err.message;
  }
  return String(err);
};

export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: 'Yetkisiz istek.' }, { status: 401 });
  }

  const url = new URL(request.url);
  const specificJob = url.searchParams.get('job');
  const now = new Date();
  const isMonday = now.getDay() === 1;

  const results: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  log.info('Cron dispatch started', {
    specificJob,
    dayOfWeek: now.getDay(),
    isMonday,
  });

  // 1. Ödev hatırlatmaları donduruldu (özellik kullanımdan kaldırıldı).
  // 2. Canlı Ders Hatırlatmaları (Günlük)
  if (
    !specificJob ||
    specificJob === 'daily' ||
    specificJob === 'live-lesson-reminders'
  ) {
    try {
      results.liveLessonReminders = await sendDueLiveLessonReminders();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log.error('Cron job failed: live-lesson-reminders', { error: msg });
      errors.liveLessonReminders = msg;
    }
  }

  // 3. Haftalık Çalışma Kâğıdı Aday Taraması (Pazartesi günleri veya haftalık tetiklemede)
  if (
    !specificJob
      ? isMonday
      : specificJob === 'weekly' || specificJob === 'worksheet-candidates'
  ) {
    try {
      results.worksheetCandidates = await scanCurrentWeekWorksheetCandidates(
        createServiceRoleClient(),
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log.error('Cron job failed: worksheet-candidates', { error: msg });
      errors.worksheetCandidates = msg;
    }
  }

  // 4. Supabase Free Tier Inactivity Keepalive (Haftalık uykuya geçişi önleme)
  if (
    !specificJob ||
    specificJob === 'daily' ||
    specificJob === 'supabase-keepalive'
  ) {
    try {
      const supabase = createServiceRoleClient();
      const { count, error } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true });

      if (error) throw error;
      results.supabaseKeepalive = { ok: true, count };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log.error('Cron job failed: supabase-keepalive', { error: msg });
      errors.supabaseKeepalive = msg;
    }
  }

  // 5. Günlük Seri (Streak) Hatırlatıcıları (Serisi bozulma riski olan öğrencileri koruma)
  if (
    !specificJob ||
    specificJob === 'daily' ||
    specificJob === 'streak-reminders'
  ) {
    try {
      results.streakReminders = await sendDueStreakReminders();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log.error('Cron job failed: streak-reminders', { error: msg });
      errors.streakReminders = msg;
    }
  }

  // 6. Eski destek ve moderasyon bildirimleri (günlük)
  if (
    !specificJob ||
    specificJob === 'daily' ||
    specificJob === 'notification-retention'
  ) {
    try {
      const retention = await cleanupExpiredNotifications(
        createServiceRoleClient(),
      );
      results.notificationRetention = { ok: true, ...retention };
    } catch (err) {
      const msg = errorMessage(err);
      log.error('Cron job failed: notification-retention', { error: msg });
      errors.notificationRetention = msg;
    }
  }

  // 7. KVKK kişisel veri saklama temizliği (günlük; açıkça etkinleştirilene dek yalnız sayar)
  if (
    !specificJob ||
    specificJob === 'daily' ||
    specificJob === 'personal-data-retention'
  ) {
    try {
      const dryRun = !(
        process.env.PERSONAL_DATA_PURGE_DRY_RUN === 'false' &&
        now >= new Date(PERSONAL_DATA_PURGE_ENABLE_AFTER) &&
        url.searchParams.get('dry_run') !== 'true'
      );
      const supabase = createServiceRoleClient();
      const deletedSubmissionFiles = dryRun
        ? undefined
        : await removeExpiredSubmissionFiles(supabase);
      const { data, error } = await supabase.rpc(
        'purge_expired_personal_data',
        { dry_run: dryRun },
      );
      if (error) throw error;
      results.personalDataRetention = {
        dryRun,
        ...(data && typeof data === 'object' ? data : {}),
        ...(deletedSubmissionFiles === undefined
          ? {}
          : { deletedSubmissionFiles }),
      };
    } catch (err) {
      const msg = errorMessage(err);
      log.error('Cron job failed: personal-data-retention', { error: msg });
      errors.personalDataRetention = msg;
    }
  }

  const hasErrors = Object.keys(errors).length > 0;
  log.info('Cron dispatch finished', {
    hasErrors,
    executedJobs: Object.keys(results),
  });

  return NextResponse.json(
    {
      ok: !hasErrors,
      timestamp: now.toISOString(),
      results,
      ...(hasErrors ? { errors } : {}),
    },
    { status: hasErrors ? 207 : 200 },
  );
}
