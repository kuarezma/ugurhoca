import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import ContentsPage from '@/features/content/containers/ContentsPage';
import { CONTENT_PAGE_SIZE } from '@/features/content/constants';
import {
  loadInitialContentDocuments,
  loadInitialWorksheetDocuments,
} from '@/features/content/server';
import { normalizeContentGrade } from '@/features/content/utils';
import {
  isContentGrade,
  isWorksheetType,
  resolveContentTypeFromParams,
} from '@/features/content/worksheet-display';
import { buildWorksheetTopicPlan } from '@/features/content/worksheet-topic-plan';
import { getServerAuthSnapshot } from '@/lib/auth-snapshot.server';
import { createPageMetadata } from '@/lib/site-metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'İçerikler',
  description:
    'Çalışma kağıtları, ders notları, videolar ve dokümanları sınıf ve türe göre keşfet.',
  path: '/icerikler',
});

export const revalidate = 60;

type IceriklerPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

// Bunlardan biri varsa öğrenci belirli bir görünümü ya da belgeyi açıyordur.
const VIEW_PARAMS = ['type', 'category', 'grade', 'q', 'outcome', 'id', 'doc'];

const getSingleParam = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

export default async function IceriklerPage({
  searchParams,
}: IceriklerPageProps) {
  const resolvedSearchParams = (await searchParams) || {};
  const initialSearchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    const single = getSingleParam(value);
    if (single !== undefined) initialSearchParams.set(key, single);
  }
  if (!VIEW_PARAMS.some((key) => initialSearchParams.has(key))) {
    // İmzasız çerez yalnız açılış sınıfını seçer; yetki kararı değildir.
    const viewer = await getServerAuthSnapshot();
    if (viewer && !viewer.isAdmin && isContentGrade(viewer.grade)) {
      redirect(`/icerikler?grade=${viewer.grade}`);
    }
  }
  const initialType = resolveContentTypeFromParams(initialSearchParams);
  const rawGrade = getSingleParam(resolvedSearchParams.grade);
  const initialGrade = rawGrade ? normalizeContentGrade(rawGrade) : 'all';

  const worksheetBrowser = isWorksheetType(initialType);
  const initialWorksheetData =
    worksheetBrowser && initialGrade !== 'all'
      ? await loadInitialWorksheetDocuments(initialGrade)
      : { count: 0, documents: [], isHydrated: false };
  const initialData = worksheetBrowser
    ? { count: 0, documents: [], isHydrated: false }
    : await loadInitialContentDocuments(
        1,
        CONTENT_PAGE_SIZE,
        initialGrade,
        initialType,
      );

  return (
    <ContentsPage
      initialDocuments={initialData.documents}
      initialLoadSucceeded={initialData.isHydrated}
      initialGrade={initialGrade}
      initialTotalCount={initialData.count}
      initialType={initialType}
      initialSearchParams={initialSearchParams.toString()}
      initialWorksheetDocuments={initialWorksheetData.documents}
      initialWorksheetLoadSucceeded={initialWorksheetData.isHydrated}
      worksheetTopicPlan={buildWorksheetTopicPlan(new Date())}
    />
  );
}
