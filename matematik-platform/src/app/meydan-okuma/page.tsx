import type { Metadata } from 'next';
import { ChallengePageContainer } from '@/features/challenge/containers/ChallengePageContainer';
import { loadActiveQuizCount } from '@/features/home/server/loadHomeFeed';
import { createPageMetadata } from '@/lib/site-metadata';

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: 'Meydan Okuma & Günlük Hedefler',
  description:
    'Günün matematik meydan okuması, günlük soru hedefi, LGS matematik taktik köşesi ve başarı yol haritası ile hedeflerine adım adım ulaş.',
  path: '/meydan-okuma',
  noIndex: true,
});

export default async function MeydanOkumaPage() {
  const activeQuizCount = await loadActiveQuizCount();
  return <ChallengePageContainer activeQuizCount={activeQuizCount} />;
}
