import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HomeAnnouncementsFeed } from '@/features/home/components/HomeAnnouncementsFeed';
import { HomeRecentDocumentsSection } from '@/features/home/components/HomeRecentDocumentsSection';
import { HomeWeeklyCurriculumSection } from '@/features/home/components/HomeWeeklyCurriculumSection';
import HomePage from '@/features/home/containers/HomePage';
import {
  loadActiveQuizCount,
  loadInitialHomeFeed,
  loadRecentHomeDocuments,
  loadWeeklyQuizzes,
  loadWeeklyWorksheets,
} from '@/features/home/server/loadHomeFeed';
import { resolveWeeklyCurriculumForDate } from '@/features/home/server/weeklyCurriculum';
import { buildWeeklyPlan } from '@/features/home/server/weeklyPlan';
import { createPageMetadata } from '@/lib/site-metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'Uğur Hoca Matematik | 5, 6, 7, 8. Sınıf & LGS',
  description:
    '5, 6, 7 ve 8. sınıf öğrencileri için MEB müfredatına uygun yeni nesil çalışma kağıtları, yaprak testler, eğitici matematik oyunları ve LGS hazırlık içerikleri. Tamamen ücretsiz!',
  path: '/',
});

export const revalidate = 60;

async function HomeAnnouncementsSlot({
  feedPromise,
}: {
  feedPromise: ReturnType<typeof loadInitialHomeFeed>;
}) {
  const initialFeed = await feedPromise;

  return <HomeAnnouncementsFeed announcements={initialFeed.announcements} />;
}

async function HomeRecentDocumentsSlot({
  documentsPromise,
}: {
  documentsPromise: ReturnType<typeof loadRecentHomeDocuments>;
}) {
  const documents = await documentsPromise;

  return <HomeRecentDocumentsSection documents={documents} />;
}

export default function Home() {
  const weeklyCurriculum = resolveWeeklyCurriculumForDate();
  const announcementsPromise = loadInitialHomeFeed();
  const recentDocumentsPromise = loadRecentHomeDocuments();
  const activeQuizCountPromise = loadActiveQuizCount();
  const weeklyPlan = buildWeeklyPlan(new Date());
  const worksheetsPromise = loadWeeklyWorksheets();
  const quizzesPromise = loadWeeklyQuizzes();

  return (
    <HomePage
      activeQuizCountPromise={activeQuizCountPromise}
      weeklyItems={weeklyCurriculum.items}
      weeklyPlan={weeklyPlan}
      worksheetsPromise={worksheetsPromise}
      quizzesPromise={quizzesPromise}
      weeklyCurriculumSlot={
        <HomeWeeklyCurriculumSection
          items={weeklyCurriculum.items}
          weekLabel={weeklyCurriculum.weekLabel}
          period={weeklyCurriculum.period}
        />
      }
      recentDocumentsSlot={
        // Suspense'e alınmaz: sayfa önceden üretildiği için akış hız kazandırmaz,
        // sonradan araya giren bölüm ise altındaki her şeyi aşağı iter.
        <HomeRecentDocumentsSlot documentsPromise={recentDocumentsPromise} />
      }
      announcementsSlot={
        <Suspense fallback={null}>
          <HomeAnnouncementsSlot feedPromise={announcementsPromise} />
        </Suspense>
      }
    />
  );
}
