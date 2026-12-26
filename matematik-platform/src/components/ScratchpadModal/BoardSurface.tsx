'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import { InkCanvas, pixelRatio } from '@/components/ink/InkCanvas';
import { useElementSize } from '@/components/ink/useElementSize';
import {
  fitScale,
  growBase,
  visibleItems,
  type InkItem,
  type InkShape,
  type InkSize,
  type InkTool,
} from '@/lib/ink/ink';
import { drawBackground } from './canvasBackgrounds';
import { drawStamp } from './geometricTools';
import type { BackgroundPattern } from './types';

// İlk çizimin yapıldığı tahta boyutu; sonraki boyutlar buna eşit oranla sığdırılır.
// Temizleyince de değişmez: geri alınan eski çizimler aynı koordinatta kalır.
const bases = new Map<string, InkSize>();

type BoardSurfaceProps = {
  cacheKey: string;
  items: InkItem[];
  tool: InkTool;
  color: string;
  lineWidth: number;
  pattern: BackgroundPattern;
  isLight: boolean;
  stampRequest: InkShape | null;
  onStampDone: () => void;
  onCommit: (item: InkItem) => void;
  exportRef: MutableRefObject<(() => string | null) | null>;
};

export function BoardSurface({
  cacheKey,
  items,
  tool,
  color,
  lineWidth,
  pattern,
  isLight,
  stampRequest,
  onStampDone,
  onCommit,
  exportRef,
}: BoardSurfaceProps) {
  const [holder, size] = useElementSize<HTMLDivElement>();
  const background = useRef<HTMLCanvasElement | null>(null);
  const ink = useRef<HTMLCanvasElement | null>(null);
  const scale = fitScale(bases.get(cacheKey) ?? size, size);

  useEffect(() => {
    const canvas = background.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !size.width) return;
    const ratio = pixelRatio(size.width, size.height);
    canvas.width = Math.round(size.width * ratio);
    canvas.height = Math.round(size.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawBackground(ctx, size.width, size.height, pattern, isLight);
  }, [size.width, size.height, pattern, isLight]);

  const commit = (item: InkItem) => {
    bases.set(
      cacheKey,
      growBase(bases.get(cacheKey) ?? size, item, {
        width: size.width / scale,
        height: size.height / scale,
      }),
    );
    onCommit(item);
  };
  const commitRef = useRef(commit);
  useEffect(() => {
    commitRef.current = commit;
  });

  useEffect(() => {
    if (!stampRequest || !size.width) return;
    commitRef.current({
      kind: 'stamp',
      page: 0,
      shape: stampRequest,
      color,
      width: lineWidth,
      size: { width: size.width / scale, height: size.height / scale },
    });
    onStampDone();
  }, [stampRequest, size, scale, color, lineWidth, onStampDone]);

  useEffect(() => {
    exportRef.current = () => {
      if (!background.current || !ink.current) return null;
      const output = document.createElement('canvas');
      output.width = background.current.width;
      output.height = background.current.height;
      const ctx = output.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(background.current, 0, 0);
      ctx.drawImage(ink.current, 0, 0, output.width, output.height);
      return output.toDataURL('image/png');
    };
  });

  return (
    <div ref={holder} className="relative h-full w-full overflow-hidden">
      <canvas
        ref={background}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0"
        style={{ width: size.width, height: size.height }}
      />
      <InkCanvas
        label="İşlem tahtası çizim alanı"
        page={0}
        items={visibleItems(items, 0)}
        width={size.width}
        height={size.height}
        scale={scale}
        tool={tool}
        color={color}
        lineWidth={lineWidth}
        isLight={isLight}
        drawStamp={drawStamp}
        onCommit={commit}
        canvasRef={(canvas) => {
          ink.current = canvas;
        }}
      />
    </div>
  );
}
