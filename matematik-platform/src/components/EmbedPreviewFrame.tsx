'use client';

import { useEffect, useRef, useState } from 'react';

type EmbedPreviewFrameProps = {
  src: string;
  title: string;
  allow?: string;
  allowFullScreen?: boolean;
  sandbox?: string;
  className?: string;
  wrapperClassName?: string;
  loadingLabel?: string;
};

/**
 * Harici doküman ve video iframe'leri yüklenirken (özellikle Google Drive'ın
 * gri -> siyah -> beyaz geçişlerinde) ortaya çıkan parlama flaşlarını gizler.
 */
export function EmbedPreviewFrame({
  src,
  title,
  allow,
  allowFullScreen,
  sandbox,
  className = 'h-full w-full border-0',
  wrapperClassName = 'relative h-full w-full overflow-hidden bg-surface-2',
  loadingLabel = 'Önizleme hazırlanıyor...',
}: EmbedPreviewFrameProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const isReady = loadedSrc === src;

  useEffect(() => {
    const frame = frameRef.current;
    const markReady = () => setLoadedSrc(src);
    frame?.addEventListener('load', markReady, { once: true });
    const fallbackTimer = window.setTimeout(markReady, 2500);

    return () => {
      frame?.removeEventListener('load', markReady);
      window.clearTimeout(fallbackTimer);
    };
  }, [src]);

  return (
    <div className={wrapperClassName}>
      {!isReady && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-surface-2"
        >
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-accent-fg border-t-transparent" />
          <span className="text-xs font-semibold text-secondary">
            {loadingLabel}
          </span>
        </div>
      )}
      <iframe
        ref={frameRef}
        key={src}
        src={src}
        title={title}
        allow={allow}
        allowFullScreen={allowFullScreen}
        sandbox={sandbox}
        className={`${className} transition-opacity duration-200 ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
