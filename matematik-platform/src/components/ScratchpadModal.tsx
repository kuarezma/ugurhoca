'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAccessibleModal } from '@/hooks/useAccessibleModal';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import ProtractorOverlay from '@/components/ProtractorOverlay';
import { useInk } from '@/components/ink/useInk';
import { createLogger } from '@/lib/logger';
import { hasInk, type InkItem, type InkShape } from '@/lib/ink/ink';

import {
  type ToolType,
  type BackgroundPattern,
  type ScratchpadQuestionContext,
  type ScratchpadDocumentContext,
  type ScratchpadModalProps,
} from './ScratchpadModal/types';
import { BoardSurface } from './ScratchpadModal/BoardSurface';
import { ScratchpadQuestionPanel } from './ScratchpadModal/ScratchpadQuestionPanel';
import { ScratchpadDocumentPanel } from './ScratchpadModal/ScratchpadDocumentPanel';
import { ScratchpadToolbar } from './ScratchpadModal/ScratchpadToolbar';

export type {
  ScratchpadDocumentContext,
  ScratchpadQuestionContext,
  ScratchpadModalProps,
  BackgroundPattern,
};

const log = createLogger('scratchpad-modal');
const toggleClass =
  'rounded-lg border border-border-default px-3 py-2 text-xs font-semibold hover:bg-surface-2';

export default function ScratchpadModal({
  isOpen,
  onClose,
  title = 'Karalama & İşlem Tahtası',
  questionContext,
  documentContext,
}: ScratchpadModalProps) {
  const modalRef = useAccessibleModal<HTMLDivElement>(isOpen, onClose, {
    enableHistoryBack: false,
  });
  const exportRef = useRef<(() => string | null) | null>(null);
  // Doküman varken beyaz zemin ve koyu mürekkep: PDF'te sarı kalem okunmaz.
  const [isLight, setIsLight] = useState(Boolean(documentContext));
  const [activeTool, setActiveTool] = useState<ToolType>('pen');
  const [penColor, setPenColor] = useState(
    documentContext ? '#1e3a8a' : '#facc15',
  );
  const [highlighterColor, setHighlighterColor] = useState('#facc15');
  const [lineWidth, setLineWidth] = useState(3);
  const [backgroundPattern, setBackgroundPattern] =
    useState<BackgroundPattern>('grid');
  const [showQuestionPanel, setShowQuestionPanel] = useState(
    Boolean(questionContext),
  );
  const [eliminatedOptions, setEliminatedOptions] = useState<Set<number>>(
    new Set(),
  );
  const [showProtractor, setShowProtractor] = useState(false);
  const [showPatternMenu, setShowPatternMenu] = useState(false);
  const [showShapesMenu, setShowShapesMenu] = useState(false);
  const [stampRequest, setStampRequest] = useState<InkShape | null>(null);
  const clearStampRequest = useCallback(() => setStampRequest(null), []);

  const [showDocument, setShowDocument] = useState(true);
  const [showBoard, setShowBoard] = useState(!documentContext);
  const [documentExpanded, setDocumentExpanded] = useState(false);
  const [lastSurface, setLastSurface] = useState<'board' | 'pdf'>(
    documentContext ? 'pdf' : 'board',
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState('');

  const cacheKey = documentContext
    ? 'doc-scratchpad-' +
      (documentContext.documentId ||
        documentContext.fileUrl ||
        documentContext.title)
    : questionContext?.questionId || 'default-scratchpad';

  const [board, dispatchBoard] = useInk('board:' + cacheKey);
  const [sheet, dispatchSheet] = useInk('pdf:' + cacheKey);
  const documentVisible = Boolean(documentContext && showDocument);
  const boardVisible = !documentContext || showBoard;
  const surface = !documentVisible
    ? 'board'
    : !boardVisible
      ? 'pdf'
      : lastSurface;
  const active = surface === 'pdf' ? sheet : board;
  const dispatchActive = surface === 'pdf' ? dispatchSheet : dispatchBoard;

  const color = activeTool === 'highlighter' ? highlighterColor : penColor;
  const setColor =
    activeTool === 'highlighter' ? setHighlighterColor : setPenColor;

  const toggleFullscreen = async () => {
    setFullscreenError('');
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (modalRef.current?.requestFullscreen) {
        await modalRef.current.requestFullscreen();
      } else {
        setFullscreenError(
          'Bu tarayıcı tam ekranı desteklemiyor. İşlem tahtasını bu pencerede kullanabilirsin.',
        );
      }
    } catch {
      setFullscreenError(
        'Tam ekran açılamadı. İşlem tahtasını bu pencerede kullanabilirsin.',
      );
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const modal = modalRef.current;
    const syncFullscreen = () =>
      setIsFullscreen(document.fullscreenElement === modal);
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      if (modal && document.fullscreenElement === modal) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, [isOpen, modalRef]);

  useEffect(() => {
    if (isLight && penColor === '#f8fafc') {
      setPenColor('#0f172a');
    } else if (!isLight && penColor === '#0f172a') {
      setPenColor('#f8fafc');
    }
  }, [isLight, penColor]);

  useEffect(() => {
    if (isOpen) {
      setShowQuestionPanel(Boolean(questionContext));
      setEliminatedOptions(new Set());
    }
  }, [isOpen, questionContext]);

  const toggleEliminateOption = (idx: number) => {
    setEliminatedOptions((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const commitBoard = (item: InkItem) => {
    setLastSurface('board');
    dispatchBoard({ type: 'add', item });
  };

  const handleUndo = useCallback(
    () => dispatchActive({ type: 'undo' }),
    [dispatchActive],
  );
  const handleRedo = useCallback(
    () => dispatchActive({ type: 'redo' }),
    [dispatchActive],
  );
  const handleClear = () => {
    if (hasInk(active.items)) {
      dispatchActive({ type: 'add', item: { kind: 'clear' } });
    }
  };

  const handleExportPNG = () => {
    try {
      const dataUrl = exportRef.current?.();
      if (!dataUrl) return;
      const link = document.createElement('a');
      link.download = `ugur-hoca-karalama-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      log.error('Çözüm görseli indirilemedi', { error: e });
    }
  };

  const drawShape = (shape: InkShape) => {
    setShowBoard(true);
    setLastSurface('board');
    setStampRequest(shape);
  };

  // Kısayollar: Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleUndo, handleRedo]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-2 sm:p-4">
      <button
        type="button"
        aria-label="Pencereyi kapat"
        className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md"
        onClick={onClose}
      />

      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative z-10 flex w-full flex-col overflow-hidden border border-border-default bg-surface-1 shadow-2xl ${isFullscreen ? 'h-dvh max-w-none' : 'h-[95dvh] max-w-7xl rounded-3xl'}`}
      >
        <ErrorBoundary
          fallback={({ reset }) => (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-700 dark:text-slate-300">
              <p className="text-sm">
                Karalama tahtası yüklenirken beklenmedik bir durum oluştu.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={reset}
                  className="px-4 py-2 rounded-xl font-semibold text-xs transition bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                >
                  Tuvali Yeniden Başlat
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 rounded-xl text-slate-700 dark:text-white font-semibold text-xs transition"
                >
                  Kapat
                </button>
              </div>
            </div>
          )}
        >
          <div className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border-default bg-surface-1 px-3 py-2 text-primary [&>*]:shrink-0">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-pressed={isFullscreen}
              className="rounded-lg border border-border-default px-3 py-2 text-xs font-semibold hover:bg-surface-2"
            >
              {isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran aç'}
            </button>
            {documentContext && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (showDocument) setShowBoard(true);
                    setShowDocument(!showDocument);
                  }}
                  aria-pressed={showDocument}
                  className={toggleClass}
                >
                  {showDocument ? 'Dokümanı gizle' : 'Dokümanı göster'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (showBoard) setShowDocument(true);
                    else setLastSurface('board');
                    setShowBoard(!showBoard);
                  }}
                  aria-pressed={showBoard}
                  className={toggleClass}
                >
                  {showBoard ? 'Karalama alanını kapat' : 'Karalama alanı aç'}
                </button>
              </>
            )}
            {fullscreenError && (
              <p role="status" className="text-xs text-secondary">
                {fullscreenError}
              </p>
            )}
          </div>
          {/* Header & Araç Çubuğu */}
          <ScratchpadToolbar
            title={title}
            isLight={isLight}
            activeTool={activeTool}
            setActiveTool={setActiveTool}
            color={color}
            setColor={setColor}
            lineWidth={lineWidth}
            setLineWidth={setLineWidth}
            backgroundPattern={backgroundPattern}
            setBackgroundPattern={setBackgroundPattern}
            showPatternMenu={showPatternMenu}
            setShowPatternMenu={setShowPatternMenu}
            showShapesMenu={showShapesMenu}
            setShowShapesMenu={setShowShapesMenu}
            showProtractor={showProtractor}
            setShowProtractor={setShowProtractor}
            historyLength={active.items.length + 1}
            redoHistoryLength={active.redo.length}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onClear={handleClear}
            onExport={boardVisible ? handleExportPNG : undefined}
            onToggleLight={() => setIsLight((prev) => !prev)}
            onClose={onClose}
            boardVisible={boardVisible}
            questionContext={questionContext}
            showQuestionPanel={showQuestionPanel}
            setShowQuestionPanel={setShowQuestionPanel}
            onDrawCoordinatePlane={() => drawShape('coordinate')}
            onDrawNumberLine={() => drawShape('numberline')}
            onDrawGeometricShape={drawShape}
          />

          {/* Gövde: Soru Bölmesi + Çizim Alanı */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {documentContext && (
              <div
                className={`${!showDocument ? 'hidden' : boardVisible ? `hidden shrink-0 border-r border-border-default md:block ${documentExpanded ? 'md:w-2/3' : 'md:w-1/2'}` : 'block'} min-w-0 ${boardVisible ? '' : 'w-full'}`}
              >
                <ScratchpadDocumentPanel
                  key={cacheKey}
                  documentContext={documentContext}
                  expanded={documentExpanded}
                  onToggleExpanded={
                    boardVisible
                      ? () => setDocumentExpanded((value) => !value)
                      : undefined
                  }
                  ink={{
                    items: sheet.items,
                    tool: activeTool,
                    color,
                    lineWidth,
                    onCommit: (item) => {
                      setLastSurface('pdf');
                      dispatchSheet({ type: 'add', item });
                    },
                  }}
                />
              </div>
            )}
            <ScratchpadQuestionPanel
              questionContext={questionContext!}
              showQuestionPanel={Boolean(questionContext && showQuestionPanel)}
              isLight={isLight}
              eliminatedOptions={eliminatedOptions}
              onToggleEliminateOption={toggleEliminateOption}
            />

            {/* Karalama alanı */}
            <div
              className={`${boardVisible ? 'block' : 'hidden'} relative min-w-0 flex-1 transition-colors ${
                isLight ? 'bg-white' : 'bg-[#090d16]'
              }`}
            >
              <BoardSurface
                cacheKey={cacheKey}
                items={board.items}
                tool={activeTool}
                color={color}
                lineWidth={lineWidth}
                pattern={backgroundPattern}
                isLight={isLight}
                stampRequest={stampRequest}
                onStampDone={clearStampRequest}
                onCommit={commitBoard}
                exportRef={exportRef}
              />
            </div>

            <ProtractorOverlay
              isOpen={showProtractor}
              onClose={() => setShowProtractor(false)}
              isLight={isLight}
            />
          </div>
        </ErrorBoundary>
      </div>
    </div>
  );
}
