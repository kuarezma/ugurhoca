import { apiError, apiOk } from '@/lib/api-response';
import { requireAdmin } from '@/lib/api-auth';
import { getAdminEmailAllowlist } from '@/lib/admin';
import { toDisplayGrade } from '@/lib/grade';
import { createLogger } from '@/lib/logger';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  canonicalRateLimitSlug,
  normalizeFullNameForMatch,
} from '@/lib/student-identity';
import type { AdminUser } from '@/features/admin/types';

const log = createLogger('api:admin:students');
const PAGE_SIZE = 40;
const LEGACY_CODE_REGEX = / k-\d{4}$/i;

const getBaseCanonicalSlug = (student: {
  name?: string | null;
  name_normalized?: string | null;
}): string => {
  const normalized = (
    student.name_normalized || normalizeFullNameForMatch(student.name || '')
  ).trim();
  const baseName = normalized.replace(LEGACY_CODE_REGEX, '').trim();
  return canonicalRateLimitSlug(baseName);
};

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if ('error' in auth && auth.error) return auth.error;

  const limited = await enforceRateLimit(
    'admin-students',
    getClientIp(request),
    {
      limit: 60,
      windowSeconds: 60,
    },
  );
  if (limited) return limited;

  const params = new URL(request.url).searchParams;
  const page = Number(params.get('page') ?? '0');
  const sort = params.get('sort') ?? 'name';
  const grade = params.get('grade') ?? 'all';
  const favorite = params.get('favorite') ?? '0';
  const search = (params.get('search') ?? '').trim();
  if (
    !Number.isSafeInteger(page) ||
    page < 0 ||
    page > 100_000 ||
    (sort !== 'name' && sort !== 'created_at') ||
    (grade !== 'all' &&
      grade !== 'Mezun' &&
      (!/^\d{1,2}$/.test(grade) || Number(grade) < 1 || Number(grade) > 12)) ||
    (favorite !== '0' && favorite !== '1') ||
    search.length > 80
  ) {
    return apiError(
      'Geçersiz öğrenci listesi filtresi.',
      400,
      'invalid_student_list_filter',
    );
  }

  const adminAllowlist = getAdminEmailAllowlist();
  let query = auth.serviceRole.from('profiles').select('*', { count: 'exact' });
  for (const email of adminAllowlist) query = query.neq('email', email);
  if (grade !== 'all')
    query = query.eq('grade', grade === 'Mezun' ? 0 : Number(grade));
  if (favorite === '1') query = query.eq('is_favorite', true);
  if (search) {
    const escaped = search.replace(/[\\%_]/g, '\\$&');
    query = query.ilike('name', `%${escaped}%`);
  }

  query =
    sort === 'name'
      ? query
          .order('name', { ascending: true })
          .order('id', { ascending: true })
      : query
          .order('created_at', { ascending: false })
          .order('id', { ascending: false });
  const { data, count, error } = await query.range(
    page * PAGE_SIZE,
    (page + 1) * PAGE_SIZE - 1,
  );
  if (error || count === null) {
    log.error('Öğrenci listesi yüklenemedi', error);
    return apiError('Öğrenciler yüklenemedi.', 500, 'student_list_failed');
  }

  const pageItems = (data || []) as AdminUser[];

  // Tüm öğrenci profilleri arasında aynı kanonik temel ada (K-1234 eki hariç) sahip hesapları say.
  const slugCounts = new Map<string, number>();
  try {
    let allNamesQuery = auth.serviceRole
      .from('profiles')
      .select('id, name, name_normalized');
    for (const email of adminAllowlist) {
      allNamesQuery = allNamesQuery.neq('email', email);
    }
    const allNamesResult = await allNamesQuery;
    const allProfiles = Array.isArray(allNamesResult?.data)
      ? (allNamesResult.data as Array<{
          id?: string;
          name?: string | null;
          name_normalized?: string | null;
        }>)
      : pageItems;

    for (const row of allProfiles) {
      const slug = getBaseCanonicalSlug(row);
      if (!slug) continue;
      slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1);
    }
  } catch (dupError) {
    log.warn('Öğrenci çakışma kontrolü yapılamadı', {
      errorName: dupError instanceof Error ? dupError.name : typeof dupError,
    });
    for (const row of pageItems) {
      const slug = getBaseCanonicalSlug(row);
      if (!slug) continue;
      slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1);
    }
  }

  return apiOk(
    {
      items: pageItems.map((student) => {
        const baseSlug = getBaseCanonicalSlug(student);
        return {
          ...student,
          grade: toDisplayGrade(student.grade),
          login_name: student.name,
          is_legacy_code: LEGACY_CODE_REGEX.test(student.name_normalized || ''),
          has_duplicate_name: baseSlug
            ? (slugCounts.get(baseSlug) ?? 0) > 1
            : false,
        };
      }),
      page,
      pageSize: PAGE_SIZE,
      total: count,
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
