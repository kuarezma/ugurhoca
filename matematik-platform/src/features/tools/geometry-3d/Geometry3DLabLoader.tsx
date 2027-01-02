'use client';

import dynamic from 'next/dynamic';

const Geometry3DLabClient = dynamic(() => import('./Geometry3DLabClient'), {
  ssr: false,
  loading: () => (
    <main className="page-surface min-h-[100dvh] pt-[calc(4.5rem+env(safe-area-inset-top))] px-4">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex h-[70dvh] min-h-[520px] flex-col items-center justify-center gap-3 rounded-2xl border border-border-default bg-surface-1 p-6 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-border-default border-t-accent-fg" />
          <p className="font-display text-lg font-bold text-primary">
            3B Geometri Laboratuvarı Hazırlanıyor
          </p>
          <p className="text-sm text-secondary">
            WebGL 3B sahne ve etkileşimli açınım motoru yükleniyor…
          </p>
        </div>
      </div>
    </main>
  ),
});

export function Geometry3DLabLoader() {
  return <Geometry3DLabClient />;
}
