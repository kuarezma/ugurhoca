import type { Metadata } from 'next';
import { NotFoundView } from '@/components/NotFoundView';
import { SitePageNavigation } from '@/components/SitePageNavigation';

export const metadata: Metadata = { title: 'Sayfa bulunamadı' };

export default function NotFound() {
  return (
    <>
      <SitePageNavigation />
      <NotFoundView />
    </>
  );
}
