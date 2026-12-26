'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PDFPageProxy } from 'pdfjs-dist';
import { pixelRatio } from './InkCanvas';

type PdfPageProps = {
  page: PDFPageProxy;
  width: number;
  height: number;
  scale: number;
  children: ReactNode;
};

export function PdfPage({
  page,
  width,
  height,
  scale,
  children,
}: PdfPageProps) {
  const holder = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!holder.current || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: '100% 0px' },
    );
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) {
      // Uzaktaki sayfanın belleğini bırak; yaklaşınca yeniden çizilir.
      if (canvas.current) canvas.current.width = canvas.current.height = 0;
      return;
    }
    if (!width) return;
    let task: ReturnType<PDFPageProxy['render']> | null = null;
    // Yakınlaştırma sürerken eski görüntü büyütülür; durunca net çizilir.
    const timer = setTimeout(() => {
      const target = canvas.current;
      if (!target) return;
      const viewport = page.getViewport({
        scale: scale * pixelRatio(width, height),
      });
      const buffer = document.createElement('canvas');
      buffer.width = Math.round(viewport.width);
      buffer.height = Math.round(viewport.height);
      task = page.render({ canvas: buffer, viewport });
      task.promise.then(
        () => {
          target.width = buffer.width;
          target.height = buffer.height;
          target.getContext('2d')?.drawImage(buffer, 0, 0);
        },
        () => {},
      );
    }, 120);
    return () => {
      clearTimeout(timer);
      task?.cancel();
    };
  }, [near, page, scale, width, height]);

  return (
    <div
      ref={holder}
      className="relative shrink-0 bg-white shadow-lg"
      style={{ width, height }}
    >
      <canvas ref={canvas} className="block" style={{ width, height }} />
      {near && children}
    </div>
  );
}
