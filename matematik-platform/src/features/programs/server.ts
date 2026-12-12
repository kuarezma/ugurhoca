import 'server-only';
import { unstable_cache } from 'next/cache';

import {
  MINIMUM_FULL_LGS_ROW_COUNT,
  MINIMUM_FULL_YKS_ROW_COUNT,
} from '@/features/programs/constants';
import type {
  LgsSchoolPageData,
  LgsSchoolTarget,
  LgsSchoolWithHistory,
  YksProgramTarget,
} from '@/features/programs/types';
import { createServiceRoleClient } from '@/lib/supabase/server';

const PROGRAM_QUERY_PAGE_SIZE = 1000;
const LGS_PAGE_BATCH_SIZE = 4;
const YKS_PAGE_BATCH_SIZE = 6;

const YKS_PROGRAM_SELECT_COLUMNS = [
  'id',
  'year',
  'program_code',
  'university_name',
  'university_type',
  'faculty_or_school',
  'program_name',
  'level',
  'city',
  'score_type',
  'teaching_type',
  'scholarship_rate',
  'instruction_language',
  'quota_total',
  'base_rank',
  'base_score',
  'source_url_osym',
  'source_url_yokatlas',
].join(',');

async function fetchLgsPage(
  offset: number,
): Promise<{ rows: LgsSchoolTarget[]; count: number | null }> {
  const supabase = createServiceRoleClient();
  const { data, error, count } = await supabase
    .from('lgs_school_targets')
    .select('*', { count: 'exact' })
    .order('year', { ascending: false })
    .order('base_score', { ascending: false })
    .order('id', { ascending: true })
    .range(offset, offset + PROGRAM_QUERY_PAGE_SIZE - 1);

  if (error || count === null)
    throw new Error('LGS school page could not be loaded');
  return { rows: (data ?? []) as LgsSchoolTarget[], count };
}

// Each page is well below the data cache's item size limit. Errors must not be cached.
const getCachedLgsPage = unstable_cache(fetchLgsPage, ['lgs-school-page-v2'], {
  revalidate: 3600,
  tags: ['lgs-school-targets'],
});

async function fetchLgsSchoolPageDataInternal(
  preferredYear = 2026,
): Promise<LgsSchoolPageData> {
  const loadPage =
    process.env.NODE_ENV === 'test' ? fetchLgsPage : getCachedLgsPage;
  let allRows: LgsSchoolTarget[];
  try {
    const first = await loadPage(0);
    const offsets = Array.from(
      {
        length: Math.max(
          0,
          Math.ceil((first.count ?? 0) / PROGRAM_QUERY_PAGE_SIZE) - 1,
        ),
      },
      (_, index) => (index + 1) * PROGRAM_QUERY_PAGE_SIZE,
    );
    allRows = [...first.rows];
    for (let i = 0; i < offsets.length; i += LGS_PAGE_BATCH_SIZE) {
      const pages = await Promise.all(
        offsets.slice(i, i + LGS_PAGE_BATCH_SIZE).map(loadPage),
      );
      for (const page of pages) {
        if (page.count !== first.count)
          throw new Error('LGS catalog changed during loading');
        allRows.push(...page.rows);
      }
    }
    if (
      allRows.length !== first.count ||
      new Set(allRows.map((row) => row.id)).size !== allRows.length
    ) {
      throw new Error('LGS catalog pages are inconsistent');
    }
  } catch {
    return {
      dataYear: preferredYear,
      error: 'LGS okul verileri okunamadı. Lütfen daha sonra tekrar dene.',
      historyYears: [],
      schools: [],
    };
  }

  const counts = new Map<number, number>();
  for (const row of allRows)
    counts.set(row.year, (counts.get(row.year) ?? 0) + 1);
  const availableYears = [...counts.keys()].sort((a, b) => b - a);

  if (!availableYears.length) {
    return {
      dataYear: preferredYear,
      error:
        'LGS hedef okul verisi bulunamadı. Supabase tablosuna resmi veriler yüklenmeli.',
      historyYears: [],
      schools: [],
    };
  }

  const preferredCount = counts.get(preferredYear) ?? 0;
  const selectedYear =
    preferredCount >= MINIMUM_FULL_LGS_ROW_COUNT
      ? preferredYear
      : (availableYears.find(
          (year) => (counts.get(year) ?? 0) >= MINIMUM_FULL_LGS_ROW_COUNT,
        ) ?? availableYears[0]);

  const historyYears = availableYears
    .filter((year) => year <= selectedYear)
    .slice(0, 5);

  const grouped = new Map<string, LgsSchoolTarget[]>();

  for (const row of allRows) {
    if (!historyYears.includes(row.year)) continue;
    const key = `${row.school_name}::${row.province}::${row.district}`;
    const current = grouped.get(key) || [];
    current.push(row);
    grouped.set(key, current);
  }

  const schools = [...grouped.values()]
    .map((rows) => {
      const sortedRows = [...rows].sort((a, b) => b.year - a.year);
      const latestRow =
        sortedRows.find((row) => row.year === selectedYear) || sortedRows[0];

      if (!latestRow || latestRow.placement_mode !== 'central') {
        return null;
      }

      const school: LgsSchoolWithHistory = {
        id: latestRow.id,
        district: latestRow.district,
        province: latestRow.province,
        school_name: latestRow.school_name,
        school_type: latestRow.school_type,
        placement_mode: latestRow.placement_mode,
        instruction_language: latestRow.instruction_language,
        boarding: latestRow.boarding,
        prep_class: latestRow.prep_class,
        latest_year: latestRow.year,
        base_score: latestRow.base_score,
        national_percentile: latestRow.national_percentile,
        quota_total: latestRow.quota_total,
        source_url: latestRow.source_url,
        source_year: latestRow.source_year,
        history: sortedRows
          .map((row) => ({
            year: row.year,
            base_score: row.base_score,
            national_percentile: row.national_percentile,
            quota_total: row.quota_total,
            source_url: row.source_url,
          }))
          .sort((a, b) => a.year - b.year),
      };

      return school;
    })
    .filter((school): school is LgsSchoolWithHistory => school !== null)
    .sort((a, b) => b.base_score - a.base_score);

  return {
    dataYear: selectedYear,
    error: schools.length
      ? ''
      : 'LGS hedef okul verisi bulunamadı. Supabase tablosuna resmi veriler yüklenmeli.',
    historyYears: [...historyYears].sort((a, b) => a - b),
    schools,
  };
}

export async function loadLgsSchoolPageData(
  preferredYear = 2026,
): Promise<LgsSchoolPageData> {
  return fetchLgsSchoolPageDataInternal(preferredYear);
}

async function fetchYksLatestAvailableYear(): Promise<number | null> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from('yks_program_targets')
    .select('year')
    .order('year', { ascending: false })
    .limit(1);

  if (error) {
    throw new Error('YKS latest year could not be loaded');
  }
  const latest = (data?.[0] as { year?: number } | undefined)?.year;
  return typeof latest === 'number' && Number.isFinite(latest) ? latest : null;
}

const getCachedYksLatestYear = unstable_cache(
  fetchYksLatestAvailableYear,
  ['yks-latest-year-v1'],
  {
    revalidate: 3600,
    tags: ['yks-program-targets'],
  },
);

async function fetchYksPage(
  year: number,
  offset: number,
): Promise<{ rows: YksProgramTarget[]; count: number | null }> {
  const supabase = createServiceRoleClient();
  const { data, error, count } = await supabase
    .from('yks_program_targets')
    .select(YKS_PROGRAM_SELECT_COLUMNS, { count: 'exact' })
    .eq('year', year)
    .order('base_rank', { ascending: true })
    .order('id', { ascending: true })
    .range(offset, offset + PROGRAM_QUERY_PAGE_SIZE - 1);

  if (error || count === null) {
    throw new Error('YKS program page could not be loaded');
  }
  return { rows: (data ?? []) as unknown as YksProgramTarget[], count };
}

// Her 1000 satırlık sayfa ~550 KB olup Next.js Data Cache 2 MB sınırının altındadır.
// Hatalar throw edilerek önbelleğe alınması engellenir.
const getCachedYksPage = unstable_cache(
  fetchYksPage,
  ['yks-program-page-v1'],
  {
    revalidate: 3600,
    tags: ['yks-program-targets'],
  },
);

async function fetchYksProgramPageDataInternal(
  preferredYear = 2026,
): Promise<{ dataYear: number; error: string; rows: YksProgramTarget[] }> {
  const loadPage =
    process.env.NODE_ENV === 'test' ? fetchYksPage : getCachedYksPage;
  const loadLatestYear =
    process.env.NODE_ENV === 'test'
      ? fetchYksLatestAvailableYear
      : getCachedYksLatestYear;

  try {
    let selectedYear = preferredYear;
    let first = await loadPage(selectedYear, 0);

    if ((first.count ?? 0) < MINIMUM_FULL_YKS_ROW_COUNT) {
      const latestYear = await loadLatestYear();
      if (latestYear !== null && latestYear !== selectedYear) {
        const latestFirst = await loadPage(latestYear, 0);
        if ((latestFirst.count ?? 0) >= (first.count ?? 0)) {
          selectedYear = latestYear;
          first = latestFirst;
        }
      }
      // En yeni yıl da kısmi ise bir önceki yıla geri dön (örn. taslak yıl yüklüyse)
      if ((first.count ?? 0) < MINIMUM_FULL_YKS_ROW_COUNT) {
        const fallbackYear = selectedYear - 1;
        const prevFirst = await loadPage(fallbackYear, 0);
        if ((prevFirst.count ?? 0) > (first.count ?? 0)) {
          selectedYear = fallbackYear;
          first = prevFirst;
        }
      }
    }

    const totalCount = first.count ?? 0;
    if (totalCount === 0) {
      return {
        dataYear: selectedYear,
        error:
          'YKS hedef program verisi bulunamadı. Supabase tablosuna resmi veriler yüklenmeli.',
        rows: [],
      };
    }

    const offsets = Array.from(
      {
        length: Math.max(
          0,
          Math.ceil(totalCount / PROGRAM_QUERY_PAGE_SIZE) - 1,
        ),
      },
      (_, index) => (index + 1) * PROGRAM_QUERY_PAGE_SIZE,
    );

    const rows: YksProgramTarget[] = [...first.rows];
    for (let i = 0; i < offsets.length; i += YKS_PAGE_BATCH_SIZE) {
      const pages = await Promise.all(
        offsets
          .slice(i, i + YKS_PAGE_BATCH_SIZE)
          .map((offset) => loadPage(selectedYear, offset)),
      );
      for (const page of pages) {
        if (page.count !== totalCount) {
          throw new Error('YKS catalog changed during loading');
        }
        rows.push(...page.rows);
      }
    }

    return {
      dataYear: selectedYear,
      error: rows.length
        ? ''
        : 'YKS hedef program verisi bulunamadı. Supabase tablosuna resmi veriler yüklenmeli.',
      rows,
    };
  } catch {
    return {
      dataYear: preferredYear,
      error:
        'YKS program verileri okunamadı. Lütfen veritabanı tablosunu kontrol et.',
      rows: [],
    };
  }
}

export async function loadYksProgramPageData(
  preferredYear = 2026,
): Promise<{ dataYear: number; error: string; rows: YksProgramTarget[] }> {
  return fetchYksProgramPageDataInternal(preferredYear);
}
