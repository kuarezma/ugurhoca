'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import {
  X,
  PenTool,
  RotateCcw,
  Download,
  Check,
  Palette,
  Eraser,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useAccessibleModal } from '@/hooks/useAccessibleModal';
import { useToast } from '@/components/Toast';
import { getErrorMessage } from '@/lib/error-utils';
import { usePrivateFileUrl } from '@/lib/storage/usePrivateFileUrl';
import { supabase } from '@/lib/supabase/client';

type SubmissionDrawingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  studentName?: string;
  submissionId?: string;
  onSaveFeedback?: (notes: string, annotatedUrl?: string) => void;
};

const COLORS = [
  { name: 'Kırmızı', value: '#ef4444' },
  { name: 'Sarı', value: '#f59e0b' },
  { name: 'Yeşil', value: '#10b981' },
  { name: 'Mavi', value: '#3b82f6' },
];

export function SubmissionDrawingModal({
  isOpen,
  onClose,
  imageUrl,
  studentName = 'Öğrenci',
  submissionId,
  onSaveFeedback,
}: SubmissionDrawingModalProps) {
  const { showToast } = useToast();
  const modalRef = useAccessibleModal<HTMLDivElement>(isOpen, onClose);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState('#ef4444');
  const [lineWidth, setLineWidth] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const resolvedImage = usePrivateFileUrl(
    'submissions',
    isOpen ? imageUrl : null,
  );
  const resolvedImageUrl = resolvedImage.url;
  const loadedPathRef = useRef<string | null>(null);
  const latestSignedUrlRef = useRef<string | null>(resolvedImageUrl);

  useEffect(() => {
    latestSignedUrlRef.current = resolvedImageUrl;
  }, [resolvedImageUrl]);

  useEffect(() => {
    if (!isOpen) {
      loadedPathRef.current = null;
      setHasDrawn(false);
      setImageLoadError(false);
    }
  }, [isOpen]);

  // Kanvas yalnızca dosya YOLU değişince kurulur; imzalı URL yenilenmesi çizimi asla sıfırlamaz.
  useEffect(() => {
    if (!isOpen || !imageUrl || !resolvedImageUrl) return;
    if (loadedPathRef.current === imageUrl) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    setImageLoadError(false);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      canvas.width = img.width || 800;
      canvas.height = img.height || 600;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      loadedPathRef.current = imageUrl;
      setHasDrawn(false);
    };
    img.onerror = () => {
      if (!cancelled) {
        setImageLoadError(true);
      }
    };
    img.src = resolvedImageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl, isOpen, resolvedImageUrl]);

  const getCoordinates = (
    e:
      React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (
    e:
      React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = isEraser ? '#ffffff' : currentColor;
    ctx.lineWidth = isEraser ? lineWidth * 3 : lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const draw = (
    e:
      React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawn(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = useCallback(() => {
    const activeUrl = latestSignedUrlRef.current;
    if (!activeUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = activeUrl;
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setHasDrawn(false);
    };
  }, []);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${studentName}_odev_kontrol.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCompleteAnnotation = async () => {
    setIsSaving(true);
    let savedPath: string | undefined = undefined;
    let uploadedPath: string | null = null;

    try {
      const canvas = canvasRef.current;
      if (hasDrawn && canvas) {
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), 'image/png');
        });

        if (!blob) {
          throw new Error('Çizim görseli oluşturulamadı.');
        }

        const targetId = submissionId || `sub_${Date.now()}`;
        const filePath = `annotations/${targetId}_${Date.now()}.png`;

        const { error: uploadError } = await supabase.storage
          .from('submissions')
          .upload(filePath, blob, {
            contentType: 'image/png',
            upsert: true,
          });

        if (uploadError) {
          throw uploadError;
        }

        uploadedPath = filePath;
        savedPath = filePath;

        if (submissionId) {
          const { error: dbError } = await supabase
            .from('assignment_submissions')
            .update({ annotated_feedback_url: savedPath })
            .eq('id', submissionId);

          if (dbError) {
            throw dbError;
          }
        }
      }

      if (hasDrawn) {
        showToast('success', 'Çizimli geri bildirim kaydedildi.');
      } else {
        showToast('info', 'Çizim eklenmeden inceleme tamamlandı.');
      }
      if (onSaveFeedback) {
        onSaveFeedback(
          hasDrawn
            ? 'Ödev üzerinde işaretlemeler ve çizim notları yapıldı.'
            : 'Ödev incelendi.',
          savedPath,
        );
      }
      onClose();
    } catch (error) {
      if (uploadedPath) {
        try {
          await supabase.storage.from('submissions').remove([uploadedPath]);
        } catch {
          // Temizlik hatası asıl kaydetme hatasını gizlememeli.
        }
      }
      showToast(
        'error',
        `Çizimli geri bildirim kaydedilemedi: ${getErrorMessage(error)}`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Ödev Çizim ve İnceleme Paneli"
      className="fixed inset-0 z-[160] flex items-center justify-center bg-slate-950/85 dark:bg-slate-950/85 p-2 sm:p-4 backdrop-blur-md outline-none"
    >
      <div className="relative flex flex-col w-full max-w-5xl max-h-[94vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                Ödev İnceleme & Çizim Notu
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {studentName} adlı öğrencinin ödev görseli üzerine kırmızı
                kalemle işaretleme yapın
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
              title="İşaretli görseli indir"
            >
              <Download className="w-3.5 h-3.5" />
              <span>İndir</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="p-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TOOLBAR */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-100/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700/60 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-600 dark:text-slate-400 font-semibold mr-1 flex items-center gap-1">
              <Palette className="w-3.5 h-3.5" />
              Renk:
            </span>
            {COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => {
                  setCurrentColor(c.value);
                  setIsEraser(false);
                }}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-transform flex items-center justify-center shrink-0 ${
                  currentColor === c.value && !isEraser
                    ? 'ring-2 ring-brand-primary dark:ring-white scale-110 shadow-sm'
                    : 'opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: c.value }}
                title={c.name}
                aria-label={`Çizim rengi: ${c.name}`}
              />
            ))}

            <button
              type="button"
              onClick={() => setIsEraser(!isEraser)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition ${
                isEraser
                  ? 'bg-brand-primary/20 text-tone-success-fg dark:text-brand-primary-soft border-brand-primary/30'
                  : 'bg-white dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Silgi</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-slate-600 dark:text-slate-400">
                Kalınlık:
              </span>
              <input
                type="range"
                min="1"
                max="8"
                value={lineWidth}
                onChange={(e) => setLineWidth(Number(e.target.value))}
                className="w-20 accent-rose-500"
              />
            </div>

            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-1 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 font-medium transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Temizle</span>
            </button>
          </div>
        </div>

        {/* CANVAS WORKSPACE */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-surface-2 min-h-[400px]">
          {resolvedImage.status === 'loading' ||
          resolvedImage.status === 'idle' ? (
            <div
              role="status"
              className="flex flex-col items-center gap-2 rounded-2xl border border-border-default bg-surface-1 px-6 py-8 text-sm text-secondary"
            >
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Ödev görseli yükleniyor...</span>
            </div>
          ) : resolvedImage.status === 'error' || imageLoadError ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-tone-danger-border bg-tone-danger-bg px-6 py-8 text-center text-sm text-tone-danger-fg">
              <span>Ödev görseli yüklenemedi.</span>
              <button
                type="button"
                onClick={() => {
                  loadedPathRef.current = null;
                  setImageLoadError(false);
                  resolvedImage.retry();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-tone-danger-border bg-surface-1 px-4 py-2 text-xs font-bold text-primary hover:bg-surface-2"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Tekrar dene
              </button>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="border border-border-default rounded-xl shadow-lg cursor-crosshair max-w-full max-h-[65vh] object-contain bg-surface-1"
            />
          )}
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-between p-4 border-t border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/70 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            {hasDrawn
              ? '✏️ Görsel üzerine notlar çizildi'
              : 'Çizim yapmak için tıklayıp sürükleyin'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition font-medium"
            >
              İptal
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCompleteAnnotation}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl font-bold transition bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>
                {isSaving ? 'Kaydediliyor...' : 'Değerlendirmeyi Tamamla'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
