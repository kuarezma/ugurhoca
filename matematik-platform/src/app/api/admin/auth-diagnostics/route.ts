import { apiError, apiOk } from '@/lib/api-response';
import { requireAdmin } from '@/lib/api-auth';
import { toDisplayGrade } from '@/lib/grade';
import { createLogger } from '@/lib/logger';
import { enforceRateLimit } from '@/lib/rate-limit';

const log = createLogger('api:admin:auth-diagnostics');

export const runtime = 'nodejs';

const getIstanbulDayDaysAgo = (daysAgo: number): string => {
  const date = new Date(Date.now() - daysAgo * 86_400_000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
};

type RawResetRequestRow = {
  id: string;
  student_id: string;
  created_at: string;
  resolved_at: string | null;
  profiles?:
    | {
        id: string;
        name: string | null;
        grade: number | null;
        email: string | null;
      }
    | Array<{
        id: string;
        name: string | null;
        grade: number | null;
        email: string | null;
      }>
    | null;
};

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if ('error' in auth && auth.error) return auth.error;

  const limited = await enforceRateLimit(
    'admin-auth-diagnostics',
    auth.user.id,
    {
      limit: 60,
      windowSeconds: 60,
    },
  );
  if (limited) return limited;

  const sinceDay = getIstanbulDayDaysAgo(13);

  try {
    const [pendingRes, countsRes] = await Promise.all([
      auth.serviceRole
        .from('password_reset_requests')
        .select(
          'id, student_id, created_at, resolved_at, profiles(id, name, grade, email)',
        )
        .is('resolved_at', null)
        .order('created_at', { ascending: false }),
      auth.serviceRole
        .from('auth_event_counts')
        .select('day, stage, count')
        .gte('day', sinceDay)
        .order('day', { ascending: false })
        .order('stage', { ascending: true }),
    ]);

    if (pendingRes.error) {
      log.error(
        'pending password_reset_requests sorgusu başarısız',
        pendingRes.error,
      );
      return apiError(
        'Şifre sıfırlama talepleri yüklenemedi.',
        500,
        'reset_requests_read_failed',
      );
    }

    if (countsRes.error) {
      log.error('auth_event_counts sorgusu başarısız', countsRes.error);
      return apiError(
        'Giriş aşama sayaçları yüklenemedi.',
        500,
        'auth_counts_read_failed',
      );
    }

    const pendingResetRequests = (
      (pendingRes.data ?? []) as RawResetRequestRow[]
    ).map((row) => {
      const rawProfile = Array.isArray(row.profiles)
        ? (row.profiles[0] ?? null)
        : (row.profiles ?? null);

      return {
        id: row.id,
        student_id: row.student_id,
        created_at: row.created_at,
        resolved_at: row.resolved_at,
        student: rawProfile
          ? {
              id: rawProfile.id,
              name: rawProfile.name ?? '',
              grade: toDisplayGrade(rawProfile.grade),
              email: rawProfile.email ?? '',
            }
          : null,
      };
    });

    const authEventCounts = (countsRes.data ?? []) as Array<{
      day: string;
      stage: string;
      count: number;
    }>;

    return apiOk(
      {
        pendingResetRequests,
        authEventCounts,
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch (error) {
    log.error('auth-diagnostics beklenmeyen hata', error);
    return apiError(
      'Giriş teşhis verileri yüklenemedi.',
      500,
      'auth_diagnostics_failed',
    );
  }
}
