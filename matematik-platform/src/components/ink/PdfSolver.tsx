'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import {
  visibleItems,
  type InkItem,
  type InkStroke,
  type InkTool,
} from '@/lib/ink/ink';
import { createLogger } from '@/lib/logger';
import { exportSolvedPdf } from './exportSolvedPdf';
import { InkCanvas } from './InkCanvas';
import { PdfPage } from './PdfPage';
import { useElementSize } from './useElementSize';

const log = createLogger('pdf-solver');
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4;
const clampZoom = (zoom: number) =>
  Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

const buttonClass =
  'rounded-lg border border-border-default bg-surface-2 px-3 py-2 text-xs font-semibold text-primary hover:bg-surface-3 disabled:opacity-40 aria-pressed:bg-accent-bg aria-pressed:text-accent-fg';

export type PdfInkProps = {
  items: InkItem[];
  tool: InkTool;
  color: string;
  lineWidth: number;
  onCommit: (stroke: InkStroke) => void;
};

type PdfSolverProps = PdfInkProps & {
  src: string;
  title: string;
  onFail: () => void;
  /** Araç sırasının sonuna eklenen düğmeler. */
  actions?: ReactNode;
  note?: string;
};

export function PdfSolver({
  src,
  title,
  items,
  tool,
  color,
  lineWidth,
  onCommit,
  onFail,
  actions,
  note,
}: PdfSolverProps) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pages, setPages] = useState<PDFPageProxy[]>([]);
  const [zoom, setZoom] = useState(1);
  const [hand, setHand] = useState(false);
  const [penSeen, setPenSeen] = useState(false);
  const [fingerDraws, setFingerDraws] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [sizeRef, size, scroller] = useElementSize<HTMLDivElement>();
  const failRef = useRef(onFail);
  useEffect(() => {
    failRef.current = onFail;
  }, [onFail]);

  useEffect(() => {
    let cancelled = false;
    let destroy = () => {};
    void (async () => {
      try {
        // "legacy" derleme eski akıllı tahta tarayıcılarında da çalışır.
        // Sürüm 5.4'e sabit: 5.6.83–6.2.107 açıklı (GHSA-hq66-cqwq-w95j),
        // yamalı 6.x ise daha yeni tarayıcı istiyor.
        const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
          import.meta.url,
        ).toString();
        const task = pdfjs.getDocument({ url: src });
        destroy = () => void task.destroy();
        const loaded = await task.promise;
        const all = await Promise.all(
          Array.from({ length: loaded.numPages }, (_, index) =>
            loaded.getPage(index + 1),
          ),
        );
        if (cancelled) return;
        setPdf(loaded);
        setPages(all);
      } catch (error) {
        if (cancelled) return;
        log.warn('PDF açılamadı', { error });
        failRef.current();
      }
    })();
    return () => {
      cancelled = true;
      destroy();
    };
  }, [src]);

  // Yakınlaştırırken parmakların (veya görünümün) ortasındaki nokta sabit kalır.
  const anchor = useRef<{ x: number; y: number; ratio: number } | null>(null);
  const zoomRef = useRef(zoom);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  const zoomTo = (next: number, x?: number, y?: number) => {
    const clamped = clampZoom(next);
    if (!scroller || clamped === zoomRef.current) return;
    anchor.current = {
      x: x ?? scroller.clientWidth / 2,
      y: y ?? scroller.clientHeight / 2,
      ratio: clamped / zoomRef.current,
    };
    zoomRef.current = clamped;
    setZoom(clamped);
  };
  const zoomToRef = useRef(zoomTo);
  useEffect(() => {
    zoomToRef.current = zoomTo;
  });

  useLayoutEffect(() => {
    const point = anchor.current;
    if (!scroller || !point) return;
    anchor.current = null;
    scroller.scrollLeft =
      (scroller.scrollLeft + point.x) * point.ratio - point.x;
    scroller.scrollTop = (scroller.scrollTop + point.y) * point.ratio - point.y;
  }, [zoom, scroller]);

  // Ctrl + tekerlek (ve izleme dörtgeni sıkıştırması) tarayıcıyı değil PDF'i büyütür.
  useEffect(() => {
    if (!scroller) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = scroller.getBoundingClientRect();
      zoomToRef.current(
        zoomRef.current * Math.exp(-event.deltaY / 300),
        event.clientX - rect.left,
        event.clientY - rect.top,
      );
    };
    scroller.addEventListener('wheel', onWheel, { passive: false });
    return () => scroller.removeEventListener('wheel', onWheel);
  }, [scroller]);

  const penOnly = penSeen && !fingerDraws;
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const penDown = useRef(false);

  const span = () => {
    const [a, b] = [...pointers.current.values()];
    return {
      x: b ? (a.x + b.x) / 2 : a.x,
      y: b ? (a.y + b.y) / 2 : a.y,
      distance: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
    };
  };

  const handleDown = (event: ReactPointerEvent) => {
    if (event.pointerType === 'pen') penDown.current = true;
    if (event.pointerType === 'touch' || (hand && event.button === 0)) {
      pointers.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
    }
  };

  const handleMove = (event: ReactPointerEvent) => {
    if (!scroller || !pointers.current.has(event.pointerId)) return;
    const before = span();
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    // Kalem yazarken avuç sayfayı oynatmaz.
    if (penDown.current) return;
    const after = span();
    const pinching = pointers.current.size > 1;
    if (!pinching && !hand && !penOnly) return;
    scroller.scrollLeft -= after.x - before.x;
    scroller.scrollTop -= after.y - before.y;
    if (pinching && before.distance > 0) {
      const rect = scroller.getBoundingClientRect();
      zoomTo(
        zoomRef.current * (after.distance / before.distance),
        after.x - rect.left,
        after.y - rect.top,
      );
    }
  };

  const handleUp = (event: ReactPointerEvent) => {
    if (event.pointerType === 'pen') penDown.current = false;
    pointers.current.delete(event.pointerId);
  };

  const download = async () => {
    if (!pdf) return;
    setSaving(true);
    setSaveError('');
    try {
      await exportSolvedPdf(pdf, items, title);
    } catch (error) {
      log.warn('Çözüm indirilemedi', { error });
      setSaveError('İndirilemedi, tekrar deneyin.');
    }
    setSaving(false);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border-default px-3 py-2 [&>*]:shrink-0 sm:flex-wrap">
        <button
          type="button"
          className={buttonClass}
          aria-label="Uzaklaştır"
          disabled={zoom <= MIN_ZOOM}
          onClick={() => zoomTo(zoom / 1.25)}
        >
          −
        </button>
        <span className="w-12 text-center text-xs font-semibold tabular-nums">
          %{Math.round(zoom * 100)}
        </span>
        <button
          type="button"
          className={buttonClass}
          aria-label="Yakınlaştır"
          disabled={zoom >= MAX_ZOOM}
          onClick={() => zoomTo(zoom * 1.25)}
        >
          +
        </button>
        <button type="button" className={buttonClass} onClick={() => zoomTo(1)}>
          Sığdır
        </button>
        <button
          type="button"
          className={buttonClass}
          aria-pressed={hand}
          onClick={() => setHand((value) => !value)}
        >
          Kaydır
        </button>
        {penSeen && (
          <button
            type="button"
            className={buttonClass}
            aria-pressed={fingerDraws}
            onClick={() => setFingerDraws((value) => !value)}
          >
            Parmakla yaz
          </button>
        )}
        <button
          type="button"
          className={buttonClass}
          disabled={!pdf || saving}
          onClick={() => void download()}
        >
          {saving ? 'Hazırlanıyor…' : 'Çözümü indir'}
        </button>
        {saveError && (
          <p role="status" className="text-xs text-tone-danger-fg">
            {saveError}
          </p>
        )}
        {actions}
      </div>
      {note && (
        <p className="shrink-0 px-3 py-1 text-xs text-secondary">{note}</p>
      )}
      <div
        ref={sizeRef}
        data-ink-area
        className={`min-h-0 flex-1 touch-none overflow-auto bg-surface-2 ${hand ? 'cursor-grab' : 'cursor-crosshair'}`}
        onPointerDownCapture={handleDown}
        onPointerMoveCapture={handleMove}
        onPointerUpCapture={handleUp}
        onPointerCancelCapture={handleUp}
      >
        {!pdf && (
          <p role="status" className="p-4 text-sm text-secondary">
            PDF hazırlanıyor…
          </p>
        )}
        <div className="flex w-max min-w-full flex-col items-center gap-3 p-3">
          {pages.map((page, index) => {
            const base = page.getViewport({ scale: 1 });
            const fit = Math.max(0, Math.min(size.width - 40, 1000));
            const scale = (fit / base.width) * zoom;
            const width = base.width * scale;
            const height = base.height * scale;
            return (
              <PdfPage
                key={index}
                page={page}
                width={width}
                height={height}
                scale={scale}
              >
                <InkCanvas
                  label={`${index + 1}. sayfaya yazma alanı`}
                  page={index + 1}
                  items={visibleItems(items, index + 1)}
                  width={width}
                  height={height}
                  scale={scale}
                  tool={hand ? 'hand' : tool}
                  color={color}
                  lineWidth={lineWidth / 2}
                  isLight
                  penOnly={penOnly}
                  cancelOnPinch
                  onPen={() => setPenSeen(true)}
                  onCommit={onCommit}
                />
              </PdfPage>
            );
          })}
        </div>
      </div>
    </div>
  );
}
