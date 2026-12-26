'use client';

import {
  useCallback,
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  renderItems,
  type InkStamp,
  type InkStroke,
  type InkTool,
} from '@/lib/ink/ink';

type InkCanvasProps = {
  label: string;
  page: number;
  items: Array<InkStroke | InkStamp>;
  /** CSS pikseli cinsinden boyut. */
  width: number;
  height: number;
  /** Bir çizim biriminin kaç CSS pikseli ettiği. */
  scale: number;
  tool: InkTool | 'hand';
  color: string;
  lineWidth: number;
  isLight: boolean;
  /** Kalem algılandıysa parmak ve avuç çizmez. */
  penOnly?: boolean;
  /** İkinci parmak gelirse (yakınlaştırma) başlayan çizgi atılır. */
  cancelOnPinch?: boolean;
  drawStamp?: (ctx: CanvasRenderingContext2D, stamp: InkStamp) => void;
  onPen?: () => void;
  onCommit: (stroke: InkStroke) => void;
  canvasRef?: (canvas: HTMLCanvasElement | null) => void;
};

// Mobil tarayıcılar çok büyük tuvalleri boş çizer.
export const MAX_CANVAS_PIXELS = 12_000_000;

export function pixelRatio(width: number, height: number) {
  const dpr = window.devicePixelRatio || 1;
  return Math.min(dpr, Math.sqrt(MAX_CANVAS_PIXELS / (width * height || 1)));
}

export function InkCanvas({
  label,
  page,
  items,
  width,
  height,
  scale,
  tool,
  color,
  lineWidth,
  isLight,
  penOnly = false,
  cancelOnPinch = false,
  drawStamp,
  onPen,
  onCommit,
  canvasRef,
}: InkCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const live = useRef<{
    id: number;
    type: string;
    stroke: InkStroke;
  } | null>(null);

  const paint = useCallback(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !width || !height) return;
    const ratio = pixelRatio(width, height);
    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, 0, 0);
    const current = live.current?.stroke;
    renderItems(ctx, current ? [...items, current] : items, isLight, drawStamp);
  }, [items, width, height, scale, isLight, drawStamp]);

  useEffect(paint, [paint]);

  useEffect(() => {
    if (!cancelOnPinch) return;
    // Başka sayfadaki ikinci parmak da buradaki yarım çizgiyi iptal eder.
    const onSecondTouch = (event: PointerEvent) => {
      if (
        event.pointerType === 'touch' &&
        !event.isPrimary &&
        live.current?.type === 'touch' &&
        // Araç çubuğuna değen parmak yakınlaştırma değildir.
        (event.target as Element).closest?.('[data-ink-area]')
      ) {
        live.current = null;
        paint();
      }
    };
    window.addEventListener('pointerdown', onSecondTouch, true);
    return () => window.removeEventListener('pointerdown', onSecondTouch, true);
  }, [cancelOnPinch, paint]);

  const toPoint = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / scale,
      y: (event.clientY - rect.top) / scale,
    };
  };

  const handleDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (tool === 'hand' || event.button > 0) return;
    if (event.pointerType === 'pen') onPen?.();
    // Tek seferde tek işaretçi: ikinci dokunuş çizgileri birbirine bağlamaz.
    if (live.current) return;
    // İkinci parmak yakınlaştırmadır; hangi sayfaya değerse değsin çizmez.
    if (cancelOnPinch && event.pointerType === 'touch' && !event.isPrimary) {
      return;
    }
    if (penOnly && event.pointerType === 'touch') return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    live.current = {
      id: event.pointerId,
      type: event.pointerType,
      stroke: {
        kind: 'stroke',
        page,
        tool,
        color,
        width: lineWidth,
        points: [toPoint(event)],
      },
    };
    paint();
  };

  const handleMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const current = live.current;
    if (!current || current.id !== event.pointerId) return;
    const point = toPoint(event);
    const { stroke } = current;
    stroke.points =
      stroke.tool === 'line'
        ? [stroke.points[0], point]
        : [...stroke.points, point];
    paint();
  };

  const handleUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const current = live.current;
    if (!current || current.id !== event.pointerId) return;
    live.current = null;
    onCommit(current.stroke);
  };

  return (
    <canvas
      ref={(canvas) => {
        ref.current = canvas;
        canvasRef?.(canvas);
      }}
      aria-label={label}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      className="absolute left-0 top-0 block touch-none"
      style={{ width, height }}
    />
  );
}
