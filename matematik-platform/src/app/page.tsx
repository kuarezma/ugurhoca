import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HomeAnnouncementsFeed } from '@/features/home/components/HomeAnnouncementsFeed';
import { HomeRecentDocumentsSection } from '@/features/home/components/HomeRecentDocumentsSection';
import { HomeWeeklyCurriculumSection } from '@/features/home/components/HomeWeeklyCurriculumSection';
import HomePage from '@/features/home/containers/HomePage';
import {
  loadInitialHomeFeed,
  loadRecentHomeDocuments,
} from '@/features/home/server/loadHomeFeed';
import { resolveWeeklyCurriculumForDate } from '@/features/home/server/weeklyCurriculum';
import { createPageMetadata } from '@/lib/site-metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'Uğur Hoca Matematik | 5, 6, 7, 8. Sınıf & LGS',
  description:
    '5, 6, 7 ve 8. sınıf öğrencileri için MEB müfredatına uygun yeni nesil çalışma kağıtları, yaprak testler, eğitici matematik oyunları ve LGS hazırlık içerikleri. Tamamen ücretsiz!',
  path: '/',
});

export const revalidate = 60;

async function HomeAnnouncementsSlot() {
  const initialFeed = await loadInitialHomeFeed();

  return <HomeAnnouncementsFeed announcements={initialFeed.announcements} />;
}

async function HomeRecentDocumentsSlot() {
  const documents = await loadRecentHomeDocuments();

  return <HomeRecentDocumentsSection documents={documents} />;
}

export default function Home() {
  const weeklyCurriculum = resolveWeeklyCurriculumForDate();

  return (
    <HomePage
      weeklyItems={weeklyCurriculum.items}
      weeklyCurriculumSlot={
        <HomeWeeklyCurriculumSection
          items={weeklyCurriculum.items}
          weekLabel={weeklyCurriculum.weekLabel}
          period={weeklyCurriculum.period}
        />
      }
      recentDocumentsSlot={
        <Suspense fallback={null}>
          <HomeRecentDocumentsSlot />
        </Suspense>
      }
      announcementsSlot={
        <Suspense fallback={null}>
          <HomeAnnouncementsSlot />
        </Suspense>
      }
    />
  );
}
