import 'server-only';
import { unstable_cache } from 'next/cache';

import { hasSupabasePublicEnv } from '@/lib/env.server';
import { createCachedPublicSupabaseClient } from '@/lib/supabase/server';
import { resolveYandexPublicDownloadUrl } from '@/lib/yandex-public-download';
import { createLogger } from '@/lib/logger';
import type { HomeInitialFeed } from '@/features/home/home-initial-feed';
import type { Announcement, ContentDocument } from '@/types';
import type {
  WeeklyQuizzes,
  WeeklyWorksheets,
} from '@/features/home/weekly-plan-types';
import {
  buildWeeklyQuizzes,
  buildWeeklyWorksheets,
  type OnlineTestRow,
  type WorksheetRow,
} from './weeklyPlan';

const log = createLogger('home:load-feed');

// Supabase yanıt vermezse build/ISR 60 sn'lik üretim sınırına takılmasın.
const ANNOUNCEMENTS_QUERY_TIMEOUT_MS = 10_000;
export const ACTIVE_QUIZ_COUNT_TIMEOUT_MS = 1_500;
const RECENT_DOCUMENTS_DEFAULT_LIMIT = 16;

async function fetchAnnouncementsServer(
  supabase: ReturnType<typeof createCachedPublicSupabaseClient>,
) {
  const { data } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(4)
    .abortSignal(AbortSignal.timeout(ANNOUNCEMENTS_QUERY_TIMEOUT_MS));

  const sorted = [...(data || [])]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 4) as Announcement[];

  return Promise.all(
    sorted.map(async (item) => {
      const images =
        item.image_urls?.length && Array.isArray(item.image_urls)
          ? item.image_urls
          : item.image_url
            ? [item.image_url]
            : [];

      if (images.length === 0) {
        return item;
      }

      // Yalnızca kart önizlemesi için ilk görseli çöz; TTFB’yi kısaltır.
      // Modal’daki ek görseller istemcide çözülür.
      const resolvedFirst = await resolveYandexPublicDownloadUrl(images[0]);

      if (item.image_urls?.length && Array.isArray(item.image_urls)) {
        return {
          ...item,
          image_url: resolvedFirst || item.image_url,
          image_urls: [resolvedFirst, ...item.image_urls.slice(1)],
        };
      }

      return {
        ...item,
        image_url: resolvedFirst || item.image_url,
      };
    }),
  );
}

export async function loadInitialHomeFeed(): Promise<HomeInitialFeed> {
  // CI / önizleme derlemesinde Supabase env yoksa statik üretim yine de tamamlanır.
  if (!hasSupabasePublicEnv()) {
    return { announcements: [] };
  }

  const supabase = createCachedPublicSupabaseClient('home-announcements');

  // Not: Burada eskiden `documents` listesi ve dört adet `count: 'exact'` sayımı
  // (students/quizzes/documents/assignments) da çekiliyordu. Exact count Postgres’te
  // tam tablo taraması demek; dördü birden her ana sayfa isteğinde TTFB’ye ekleniyordu.
  // Ana sayfa bu iki alanın hiçbirini render etmiyor (HomeStatsStrip ve
  // HomeRecentDocumentsSection hiçbir yerde mount edilmiyor), dolayısıyla sonuç
  // doğrudan çöpe gidiyordu. Yalnızca gerçekten gösterilen duyurular çekiliyor.
  try {
    return {
      announcements: await fetchAnnouncementsServer(supabase),
    };
  } catch {
    // Duyuru kaynağındaki geçici hata ana sayfanın üretimini durdurmamalı.
    log.warn('Duyurular yüklenemedi');
    return { announcements: [] };
  }
}

const HOME_DOC_DESCRIPTION_PREVIEW_LIMIT = 260;

function trimHomeDocumentDescription(
  description?: string | null,
): string | null | undefined {
  if (
    !description ||
    description.length <= HOME_DOC_DESCRIPTION_PREVIEW_LIMIT
  ) {
    return description;
  }

  if (description.startsWith('__WS_META__')) {
    const lineBreak = description.indexOf('\n');
    if (lineBreak === -1) {
      return description;
    }
    const metaLine = description.slice(0, lineBreak + 1);
    const body = description.slice(lineBreak + 1);
    if (body.length <= HOME_DOC_DESCRIPTION_PREVIEW_LIMIT) {
      return description;
    }
    return `${metaLine}${body.slice(0, HOME_DOC_DESCRIPTION_PREVIEW_LIMIT).trimEnd()}…`;
  }

  return `${description.slice(0, HOME_DOC_DESCRIPTION_PREVIEW_LIMIT).trimEnd()}…`;
}

export async function loadRecentHomeDocuments(
  limit = RECENT_DOCUMENTS_DEFAULT_LIMIT,
): Promise<ContentDocument[]> {
  if (!hasSupabasePublicEnv()) {
    return [];
  }

  const supabase = createCachedPublicSupabaseClient('home-recent-documents');

  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)
      .abortSignal(AbortSignal.timeout(ANNOUNCEMENTS_QUERY_TIMEOUT_MS));

    if (error || !data) {
      return [];
    }

    return [...(data as ContentDocument[])]
      .filter((doc) => !doc.is_admin_only)
      .sort((a, b) => {
        const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return timeB - timeA;
      })
      .map((doc) => ({
        ...doc,
        description: trimHomeDocumentDescription(doc.description) ?? undefined,
      }));
  } catch {
    log.warn('Son eklenen içerikler yüklenemedi');
    return [];
  }
}

async function fetchActiveQuizCountStrict(): Promise<number> {
  const supabase = createCachedPublicSupabaseClient('home-active-quizzes');
  const { data, error } = await supabase
    .from('quizzes')
    .select('id')
    .eq('is_active', true)
    .limit(1)
    .abortSignal(AbortSignal.timeout(ACTIVE_QUIZ_COUNT_TIMEOUT_MS));

  if (error || !Array.isArray(data)) {
    throw new Error(error?.message || 'Etkin test sayısı alınamadı');
  }

  return data.length;
}

// Hata/zaman aşımı durumunda inner fonksiyon fırlatır; böylece başarısız sonuç önbelleğe yazılmaz.
const getCachedActiveQuizCount = unstable_cache(
  fetchActiveQuizCountStrict,
  ['home-active-quizzes-v1'],
  {
    revalidate: 60,
    tags: ['home-active-quizzes'],
  },
);

export async function loadActiveQuizCount(): Promise<number | null> {
  if (!hasSupabasePublicEnv()) {
    return null;
  }

  try {
    return await getCachedActiveQuizCount();
  } catch {
    log.warn('Etkin test sayısı yüklenemedi');
    return null;
  }
}

async function fetchWeeklyWorksheetsStrict(): Promise<WeeklyWorksheets> {
  const supabase = createCachedPublicSupabaseClient('home-weekly-worksheets');
  const { data, error } = await supabase
    .from('documents')
    .select('id,title,description,type,grade,is_admin_only')
    .eq('type', 'yaprak-test')
    .order('created_at', { ascending: false })
    .limit(1000)
    .abortSignal(AbortSignal.timeout(ANNOUNCEMENTS_QUERY_TIMEOUT_MS));

  if (error || !Array.isArray(data)) {
    throw new Error(error?.message || 'Yaprak testler alınamadı');
  }

  const rows = data as (WorksheetRow & { is_admin_only?: boolean | null })[];
  return buildWeeklyWorksheets(rows.filter((row) => !row.is_admin_only));
}

// Başarısız sonuç önbelleğe yazılmaz (bkz. getCachedActiveQuizCount).
const getCachedWeeklyWorksheets = unstable_cache(
  fetchWeeklyWorksheetsStrict,
  ['home-weekly-worksheets-v2'],
  { revalidate: 300, tags: ['home-weekly-worksheets'] },
);

export async function loadWeeklyWorksheets(): Promise<WeeklyWorksheets> {
  if (!hasSupabasePublicEnv()) {
    return {};
  }

  try {
    return await getCachedWeeklyWorksheets();
  } catch {
    log.warn('Haftalık yaprak testler yüklenemedi');
    return {};
  }
}

async function fetchWeeklyQuizzesStrict(): Promise<WeeklyQuizzes> {
  const supabase = createCachedPublicSupabaseClient('home-weekly-quizzes');
  const { data, error } = await supabase
    .from('quizzes')
    .select('id,title,grade')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1000)
    .abortSignal(AbortSignal.timeout(ANNOUNCEMENTS_QUERY_TIMEOUT_MS));

  if (error || !Array.isArray(data)) {
    throw new Error(error?.message || 'Haftalık testler alınamadı');
  }

  return buildWeeklyQuizzes(data as OnlineTestRow[]);
}

const getCachedWeeklyQuizzes = unstable_cache(
  fetchWeeklyQuizzesStrict,
  ['home-weekly-quizzes-v1'],
  { revalidate: 300, tags: ['home-weekly-quizzes'] },
);

export async function loadWeeklyQuizzes(): Promise<WeeklyQuizzes> {
  if (!hasSupabasePublicEnv()) {
    return {};
  }

  try {
    return await getCachedWeeklyQuizzes();
  } catch {
    log.warn('Haftalık testler yüklenemedi');
    return {};
  }
}
