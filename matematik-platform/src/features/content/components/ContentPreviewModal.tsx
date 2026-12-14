import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Key,
  PenTool,
  Printer,
  Share2,
  X,
  ExternalLink,
} from 'lucide-react';

const ScratchpadModal = dynamic(() => import('@/components/ScratchpadModal'), {
  ssr: false,
});
import {
  getDriveId,
  getYouTubeId,
  isEmbeddablePdfUrl,
} from '@/features/content/utils';
import { getWorksheetVisibleDescription } from '@/features/content/worksheet-display';
import { useAccessibleModal } from '@/hooks/useAccessibleModal';
import { useToast } from '@/components/Toast';
import { copyToClipboard } from '@/lib/clipboard';
import { buildDocumentSlug } from '@/lib/document-slug';
import type { ContentDocument } from '@/types';

type ContentPreviewModalProps = {
  isCompleted?: boolean;
  onClose: () => void;
  onDownload: (content: ContentDocument) => void | Promise<void>;
  onToggleAnswerKey: () => void;
  onToggleCompleted?: (content: ContentDocument) => void | Promise<void>;
  previewDoc: ContentDocument;
  showAnswerKey: boolean;
};

export default function ContentPreviewModal({
  isCompleted,
  onClose,
  onDownload,
  onToggleAnswerKey,
  onToggleCompleted,
  previewDoc,
  showAnswerKey,
}: ContentPreviewModalProps) {
  const { showToast } = useToast();
  const [copiedLink, setCopiedLink] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [loadedEmbedKey, setLoadedEmbedKey] = useState<string | null>(null);
  const embedFrameRef = useRef<HTMLIFrameElement | null>(null);
  // Geçmiş girdisini ContentsPage yönetiyor (`?id=` parametresi). Modal ikinci bir
  // girdi daha push ederse App Router'ın kendi geçmiş senkronizasyonu `popstate`
  // yayıyor, hook bunu "geri tuşuna basıldı" sanıp modalı kendiliğinden kapatıyor.
  const modalRef = useAccessibleModal<HTMLDivElement>(
    !isScratchpadOpen,
    onClose,
    {
      enableHistoryBack: false,
    },
  );
  const visibleDescription = getWorksheetVisibleDescription(previewDoc);
  const previewVideoId = previewDoc.video_url
    ? getYouTubeId(previewDoc.video_url)
    : null;
  const driveId = previewDoc.file_url ? getDriveId(previewDoc.file_url) : null;
  const canEmbedPdf = isEmbeddablePdfUrl(previewDoc.file_url);
  const embedKey =
    previewDoc.type === 'ders-videolari' && previewVideoId
      ? `yt:${previewDoc.id}:${previewVideoId}`
      : canEmbedPdf && previewDoc.file_url
        ? `pdf:${previewDoc.id}:${previewDoc.file_url}`
        : driveId
          ? `drive:${previewDoc.id}:${driveId}`
          : previewDoc.video_url
            ? `yt:${previewDoc.id}:${previewDoc.video_url}`
            : null;
  const isEmbedReady = !embedKey || loadedEmbedKey === embedKey;

  useEffect(() => {
    if (!embedKey) return;
    const frame = embedFrameRef.current;
    const markReady = () => setLoadedEmbedKey(embedKey);
    frame?.addEventListener('load', markReady, { once: true });
    const fallbackTimer = window.setTimeout(markReady, 2500);
    return () => {
      frame?.removeEventListener('load', markReady);
      window.clearTimeout(fallbackTimer);
    };
  }, [embedKey]);

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/icerikler/${buildDocumentSlug(previewDoc)}`;
    const success = await copyToClipboard(url);
    if (success) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      showToast(
        'share',
        `"${previewDoc.title}" bağlantısı kopyalandı! Artık dilediğin yerde paylaşabilirsin.`,
        { title: 'Bağlantı Kopyalandı' },
      );
    } else {
      showToast('error', 'Bağlantı kopyalanamadı. Lütfen tekrar deneyin.');
    }
  };

  const handlePrint = () => {
    if (previewDoc.file_url) {
      window.open(previewDoc.file_url, '_blank');
    } else {
      window.print();
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.14, ease: 'easeOut' }}
        className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-2.5 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          onClick={(event) => event.stopPropagation()}
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="content-preview-title"
          tabIndex={-1}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-y-auto overscroll-contain rounded-3xl p-3.5 sm:max-h-[90dvh] sm:p-6"
        >
          <div className="mb-2.5 flex shrink-0 items-start justify-between gap-3 sm:mb-4 sm:items-center">
            <div className="min-w-0">
              <h3
                id="content-preview-title"
                className="line-clamp-2 sm:line-clamp-none text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-xl"
              >
                {previewDoc.title}
              </h3>
              <p className="mt-0.5 line-clamp-1 sm:line-clamp-2 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {visibleDescription}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Kapat"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>

          <div className="relative min-h-[34dvh] flex-1 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 sm:min-h-[54vh]">
            {!isEmbedReady && (
              <div
                aria-live="polite"
                className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-slate-100 dark:bg-slate-800"
              >
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Önizleme hazırlanıyor...
                </span>
              </div>
            )}
            {previewDoc.type === 'ders-videolari' && previewVideoId ? (
              <iframe
                ref={embedFrameRef}
                key={embedKey}
                src={`https://www.youtube.com/embed/${previewVideoId}`}
                className={`h-full min-h-[34dvh] w-full sm:min-h-[54vh] transition-opacity duration-200 ${
                  isEmbedReady ? 'opacity-100' : 'opacity-0'
                }`}
                title={previewDoc.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : canEmbedPdf && previewDoc.file_url ? (
              <iframe
                ref={embedFrameRef}
                key={embedKey}
                src={previewDoc.file_url}
                className={`h-full min-h-[34dvh] w-full sm:min-h-[54vh] border-0 transition-opacity duration-200 ${
                  isEmbedReady ? 'opacity-100' : 'opacity-0'
                }`}
                title={previewDoc.title}
              />
            ) : driveId ? (
              <iframe
                ref={embedFrameRef}
                key={embedKey}
                src={`https://drive.google.com/file/d/${driveId}/preview`}
                className={`h-full min-h-[34dvh] w-full sm:min-h-[54vh] transition-opacity duration-200 ${
                  isEmbedReady ? 'opacity-100' : 'opacity-0'
                }`}
                title={previewDoc.title}
                allow="autoplay"
              />
            ) : previewDoc.video_url ? (
              <iframe
                ref={embedFrameRef}
                key={embedKey}
                src={`https://www.youtube.com/embed/${getYouTubeId(previewDoc.video_url)}`}
                className={`h-full min-h-[34dvh] w-full sm:min-h-[54vh] transition-opacity duration-200 ${
                  isEmbedReady ? 'opacity-100' : 'opacity-0'
                }`}
                title={previewDoc.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : previewDoc.file_url ? (
              <div className="flex h-full min-h-[34dvh] flex-col items-center justify-center p-6 text-center sm:min-h-[54vh] sm:p-8">
                <FileText className="mb-4 h-16 w-16 text-slate-400 sm:h-24 sm:w-24" />
                <p className="mb-2 text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
                  Dosya Önizlemesi
                </p>
                <p className="mb-5 text-sm text-slate-500 dark:text-slate-400 sm:text-base">
                  Bu dosya harici kaynakta barındırıldığı için tarayıcı güvenliği gereği yeni sekmede açılır.
                </p>
                <div className="flex w-full flex-col items-center justify-center gap-2.5 sm:w-auto sm:flex-row">
                  <a
                    href={previewDoc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/10 px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white transition-colors hover:bg-slate-100 dark:hover:bg-white/20 sm:w-auto sm:px-6 sm:text-base"
                  >
                    <ExternalLink className="h-4 w-4 sm:h-5 sm:w-5" />
                    Yeni Sekmede Görüntüle
                  </a>
                  <button
                    onClick={() => onDownload(previewDoc)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all sm:w-auto sm:px-6 sm:text-base bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                  >
                    <Download className="h-4 w-4 sm:h-5 sm:w-5" />
                    İndir
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[34dvh] flex-col items-center justify-center p-6 text-center sm:min-h-[54vh] sm:p-8">
                <p className="text-slate-400">Dosya bulunamadı</p>
              </div>
            )}
          </div>

          <div className="mt-3 flex shrink-0 flex-col gap-2.5 border-t border-slate-200 dark:border-slate-700 pt-3 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-4">
            <div className="grid w-full grid-cols-2 gap-2 text-[11px] text-slate-700 dark:text-slate-300 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3 sm:text-sm">
              <span className="flex min-w-0 items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 px-2.5 py-1.5 sm:px-3 sm:py-2">
                <Eye className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                {previewDoc.views || 0} görüntülenme
              </span>
              <span className="flex min-w-0 items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 px-2.5 py-1.5 sm:px-3 sm:py-2">
                <Download className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                {previewDoc.downloads || 0} indirme
              </span>
              {previewDoc.answer_key_text && (
                <span className="col-span-2 rounded-xl bg-emerald-100 dark:bg-green-500/20 px-3 py-1.5 text-center text-[11px] font-semibold text-emerald-800 dark:text-tone-success-fg sm:col-auto sm:py-2 sm:text-xs">
                  Cevap Anahtarı Var
                </span>
              )}
            </div>
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end sm:gap-2.5">
              {previewDoc.answer_key_text && (
                <button
                  onClick={onToggleAnswerKey}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300 dark:border-green-500/30 bg-emerald-50 dark:bg-green-500/20 px-2.5 py-2 text-xs font-semibold text-emerald-800 dark:text-tone-success-fg transition-colors hover:bg-emerald-100 dark:hover:bg-green-500/30 sm:w-auto sm:px-3.5 sm:py-2.5 sm:text-sm"
                >
                  <Key className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="truncate">Cevap Anahtarı</span>
                </button>
              )}
              {previewDoc.solution_url && (
                <a
                  href={previewDoc.solution_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-green-500 px-2.5 py-2 text-xs font-semibold text-slate-950 dark:text-slate-950 transition-colors hover:bg-green-600 sm:w-auto sm:px-3.5 sm:py-2.5 sm:text-sm"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="truncate">Çözüm PDF</span>
                </a>
              )}
              {onToggleCompleted && (
                <button
                  onClick={() => onToggleCompleted(previewDoc)}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors sm:w-auto sm:px-3.5 sm:py-2.5 sm:text-sm ${
                    isCompleted
                      ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-accent-success-ink sm:h-4 sm:w-4" />
                  <span className="truncate">{isCompleted ? 'Çözüldü' : 'Tamamla'}</span>
                </button>
              )}
              <button
                onClick={handleCopyLink}
                className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors sm:w-auto sm:px-3.5 sm:py-2.5 sm:text-sm ${
                  copiedLink
                    ? 'border-cyan-300 dark:border-cyan-400/40 bg-cyan-50 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400 sm:h-4 sm:w-4" />
                ) : (
                  <Share2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                )}
                <span className="truncate">{copiedLink ? 'Kopyalandı!' : 'Paylaş'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsScratchpadOpen(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-200 dark:border-indigo-400/30 bg-indigo-50 dark:bg-indigo-500/20 px-2.5 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200 transition-colors hover:bg-indigo-100 dark:hover:bg-indigo-500/30 sm:w-auto sm:px-3.5 sm:py-2.5 sm:text-sm"
              >
                <PenTool className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-300 sm:h-4 sm:w-4" />
                <span className="truncate">İşlem Tahtası</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800/60 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 sm:w-auto sm:px-3.5 sm:py-2.5 sm:text-sm"
              >
                <Printer className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300 sm:h-4 sm:w-4" />
                <span className="truncate">Yazdır</span>
              </button>
              {previewDoc.file_url && (
                <a
                  href={previewDoc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/10 px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-white transition-colors hover:bg-slate-200 dark:hover:bg-white/20 sm:w-auto sm:px-3.5 sm:py-2.5 sm:text-sm"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-300 sm:h-4 sm:w-4" />
                  <span className="truncate">Ayrı Sekmede Aç</span>
                </a>
              )}
              <button
                onClick={() => onDownload(previewDoc)}
                className="col-span-2 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors sm:col-auto sm:w-auto sm:px-4 sm:text-sm bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>İndir</span>
              </button>
            </div>
          </div>

          {showAnswerKey && previewDoc.answer_key_text && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 p-4 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 rounded-xl"
            >
              <h4 className="text-emerald-800 dark:text-green-ink font-semibold mb-2 flex items-center gap-2">
                <Key className="w-4 h-4" />
                Cevap Anahtarı
              </h4>
              <pre className="text-slate-800 dark:text-slate-200 text-sm whitespace-pre-wrap font-mono">
                {previewDoc.answer_key_text}
              </pre>
            </motion.div>
          )}
        </motion.div>
      </motion.div>

      {isScratchpadOpen && (
        <ScratchpadModal
          isOpen={isScratchpadOpen}
          onClose={() => setIsScratchpadOpen(false)}
          title={`${previewDoc.title} — Karalama & İşlem Tahtası`}
          documentContext={{
            documentId: previewDoc.id,
            title: previewDoc.title,
            fileUrl: previewDoc.file_url,
            driveId,
            type: previewDoc.type,
            answerKeyText: previewDoc.answer_key_text,
          }}
        />
      )}
    </>
  );
}
