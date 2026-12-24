'use client';

import { Eraser, Trash2, Undo2 } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';

import {
  useWhiteboard,
  useWhiteboardStrokes,
} from '@/features/live-lessons/components/room/WhiteboardProvider';
import {
  BOARD_COLORS,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  POINT_SCALE,
  drawBoard,
} from '@/features/live-lessons/lib/whiteboard';

const MIN_POINT_DISTANCE = 1.5 * POINT_SCALE;
const ERASER_SCALE = 5;
const CONFIRM_MS = 3000;

const toolButton =
  'inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition';
const idleButton = 'border-border hover:bg-foreground/5';

function clampToGrid(ratio: number, size: number): number {
  return Math.round(Math.min(1, Math.max(0, ratio)) * size * POINT_SCALE);
}

function toBoardPoint(
  canvas: HTMLCanvasElement,
  event: { clientX: number; clientY: number },
): [number, number] {
  const rect = canvas.getBoundingClientRect();
  return [
    clampToGrid((event.clientX - rect.left) / rect.width, BOARD_WIDTH),
    clampToGrid((event.clientY - rect.top) / rect.height, BOARD_HEIGHT),
  ];
}

export function WhiteboardCanvas({ role }: { role: 'teacher' | 'student' }) {
  const { canDraw, clear, endStroke, extendStroke, startStroke, undo } =
    useWhiteboard();
  const strokes = useWhiteboardStrokes();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ id: number; last: [number, number] } | null>(
    null,
  );
  const [color, setColor] = useState<string>(BOARD_COLORS[0].value);
  const [width, setWidth] = useState(6);
  const [erasing, setErasing] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [boardFull, setBoardFull] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) drawBoard(ctx, strokes);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [strokes]);

  // Tahta temizlenince bütün sınıfın çizimi gider; tek dokunuşla olmasın.
  useEffect(() => {
    if (!confirmingClear) return;
    const timer = window.setTimeout(
      () => setConfirmingClear(false),
      CONFIRM_MS,
    );
    return () => window.clearTimeout(timer);
  }, [confirmingClear]);

  // Sekme değişince yarım kalan çizginin sonu da sınıfa ulaşsın.
  useEffect(() => endStroke, [endStroke]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    // Kalemle yazarken ele dokunan avuç ikinci bir çizgi başlatmasın.
    if (!canDraw || pointerRef.current || event.button !== 0) return;
    const point = toBoardPoint(event.currentTarget, event);
    const started = startStroke(
      {
        color,
        mode: erasing ? 'erase' : 'draw',
        width: erasing ? width * ERASER_SCALE : width,
      },
      point,
    );
    setBoardFull(!started);
    if (!started) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointerRef.current = { id: event.pointerId, last: point };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    // Tarayıcı hızlı hareketleri tek olayda toplar; ara noktalar da alınır.
    const merged = event.nativeEvent.getCoalescedEvents?.() ?? [];
    const points: number[] = [];
    for (const item of merged.length > 0 ? merged : [event]) {
      const point = toBoardPoint(event.currentTarget, item);
      const distance = Math.hypot(
        point[0] - pointer.last[0],
        point[1] - pointer.last[1],
      );
      if (distance < MIN_POINT_DISTANCE) continue;
      pointer.last = point;
      points.push(...point);
    }
    extendStroke(points);
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (pointerRef.current?.id !== event.pointerId) return;
    pointerRef.current = null;
    endStroke();
  };

  const handleClear = () => {
    setConfirmingClear(!confirmingClear);
    if (!confirmingClear) return;
    clear();
    setBoardFull(false);
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface-2">
      {canDraw && (
        <div
          role="toolbar"
          aria-label="Ortak tahta araçları"
          className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border bg-card px-3 py-2 text-xs text-foreground"
        >
          <div className="flex items-center gap-1.5">
            {BOARD_COLORS.map(({ label, value }) => {
              const selected = !erasing && color === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-label={`${label} kalem`}
                  aria-pressed={selected}
                  title={`${label} kalem`}
                  onClick={() => {
                    setColor(value);
                    setErasing(false);
                  }}
                  className={`h-8 w-8 rounded-full border-2 border-border transition ${
                    selected
                      ? 'ring-2 ring-accent ring-offset-2 ring-offset-card'
                      : ''
                  }`}
                  style={{ backgroundColor: value }}
                />
              );
            })}
          </div>
          <label className="flex items-center gap-2 text-foreground/80">
            Kalınlık
            <input
              type="range"
              min={2}
              max={14}
              value={width}
              onChange={(event) => setWidth(Number(event.target.value))}
              className="w-24 accent-accent"
            />
          </label>
          <button
            type="button"
            aria-pressed={erasing}
            onClick={() => setErasing(!erasing)}
            className={`${toolButton} ${
              erasing
                ? 'border-transparent bg-brand-primary text-slate-950 dark:text-slate-950'
                : idleButton
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            Silgi
          </button>
          <button
            type="button"
            onClick={undo}
            className={`${toolButton} ${idleButton}`}
          >
            <Undo2 className="h-3.5 w-3.5" />
            Geri al
          </button>
          {role === 'teacher' && (
            <button
              type="button"
              onClick={handleClear}
              className={`${toolButton} ${
                confirmingClear
                  ? 'border-tone-danger-border bg-tone-danger-bg text-tone-danger-fg'
                  : idleButton
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {confirmingClear ? 'Hepsi silinsin mi?' : 'Temizle'}
            </button>
          )}
          {boardFull && (
            <span role="status" className="font-medium text-tone-warn-fg">
              {role === 'teacher'
                ? 'Tahta doldu. Devam etmek için temizleyin.'
                : 'Tahta doldu.'}
            </span>
          )}
        </div>
      )}
      <div className="flex min-h-0 flex-1 items-center justify-center p-2">
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          role="img"
          aria-label="Ortak tahta"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(event) => {
            handlePointerMove(event);
            handlePointerEnd(event);
          }}
          onPointerCancel={handlePointerEnd}
          className={`max-h-full max-w-full rounded-lg bg-white shadow-sm ${
            canDraw ? 'cursor-crosshair touch-none' : ''
          }`}
        />
      </div>
    </div>
  );
}
