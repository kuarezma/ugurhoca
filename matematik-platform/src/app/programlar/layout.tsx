import { SitePageNavigation } from '@/components/SitePageNavigation';

// Başlık burada verilmez: ara layout'taki düz başlık, kökteki
// "%s | Uğur Hoca Matematik" şablonunu alt sayfalarda düşürür.
export default function ProgramlarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SitePageNavigation />
      {children}
    </>
  );
}
