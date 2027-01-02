'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import './standalone/styles.css';

interface GeometryLabHandle {
  dispose: () => void;
  selectPack: (packId: string) => void;
  openQuestion: (idx: number, instant?: boolean) => void;
  getState: () => { packId: string; count: number; cur: number };
}

export default function Geometry3DLabClient() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const stageShellRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    let active = true;
    let handle: GeometryLabHandle | null = null;

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);

    (async () => {
      try {
        const mod = await import('./standalone/mountGeometryLab.js');
        if (!active || !hostRef.current) return;
        handle = mod.mountGeometryLab(hostRef.current, {
          backHref: '/araclar',
        }) as GeometryLabHandle;
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : '3B Geometri Laboratuvarı başlatılamadı.',
        );
      }
    })();

    return () => {
      active = false;
      document.removeEventListener('fullscreenchange', onFsChange);
      handle?.dispose();
    };
  }, []);

  const toggleFullscreen = async () => {
    const target = stageShellRef.current;
    if (!target) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await target.requestFullscreen();
      }
    } catch {
      // Tarayıcı tam ekranı desteklemiyorsa sessiz geç
    }
  };

  return (
    <main className="page-surface min-h-[100dvh] pt-[calc(5.25rem+env(safe-area-inset-top))] sm:pt-20 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-20 px-2 sm:px-4">
      <div className="mx-auto max-w-[1440px] flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-default bg-surface-1 px-3.5 py-2 shadow-xs">
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-lg font-bold text-primary leading-snug">
              3B Geometri Laboratuvarı
            </h1>
            <p className="text-xs sm:text-sm text-secondary">
              5–8. sınıf MEB kazanımları · Soruya tıkla, 3B katla, çevir ve tahtada adım adım anlat.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-default bg-surface-2 px-3 py-1.5 text-xs sm:text-sm font-semibold text-primary transition hover:bg-surface-3"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span>Tam Ekrandan Çık</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" />
                <span>Tam Ekran (Tahta)</span>
              </>
            )}
          </button>
        </div>

        <div
          ref={stageShellRef}
          className="relative w-full h-[calc(100dvh-18rem)] min-h-[400px] md:h-[calc(100dvh-14.75rem)] md:min-h-[480px] rounded-2xl overflow-clip border border-border-default bg-surface-2 shadow-lg"
        >
          {error ? (
            <div className="flex h-full items-center justify-center p-6 text-center">
              <div className="max-w-md rounded-2xl border border-tone-danger-border bg-tone-danger-bg p-5 text-tone-danger-fg">
                <p className="font-semibold">3B Sahne Yüklenemedi</p>
                <p className="mt-1 text-sm">{error}</p>
              </div>
            </div>
          ) : (
            <div ref={hostRef} className="h-full w-full" />
          )}
        </div>
      </div>
    </main>
  );
}
