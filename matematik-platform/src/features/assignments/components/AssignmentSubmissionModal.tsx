'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { useId, type DragEvent, type ChangeEvent } from 'react';
import {
  ClipboardList,
  FileText,
  Upload,
  X,
  PenTool,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import type { Assignment, Submission } from '@/types';
import { useAccessibleModal } from '@/hooks/useAccessibleModal';
import { MathInputToolbar } from '@/components/MathInputToolbar';
import MathText from '@/components/MathText';
import { formatIstanbulDateTime } from '@/lib/date-format';
import {
  usePrivateFileUrl,
  useStableMediaUrl,
} from '@/lib/storage/usePrivateFileUrl';

type AssignmentSubmissionModalProps = {
  assignment: Assignment;
  activeSubmission?: Submission;
  comment: string;
  isDragging: boolean;
  isLight?: boolean;
  onCancelUpload?: () => void;
  onClose: () => void;
  onCommentChange: (value: string) => void;
  onDragLeave: (event: DragEvent<HTMLLabelElement>) => void;
  onDragOver: (event: DragEvent<HTMLLabelElement>) => void;
  onDrop: (event: DragEvent<HTMLLabelElement>) => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onOverlayClick: () => void;
  uploadProgress: number | null;
  uploading: string | null;
};

export function AssignmentSubmissionModal({
  assignment,
  activeSubmission,
  comment,
  isDragging,
  isLight: _isLight,
  onCancelUpload,
  onClose,
  onCommentChange,
  onDragLeave,
  onDragOver,
  onDrop,
  onFileChange,
  onOverlayClick,
  uploadProgress,
  uploading,
}: AssignmentSubmissionModalProps) {
  const modalRef = useAccessibleModal<HTMLDivElement>(true, onClose);
  const baseId = useId();
  const commentId = `${baseId}-comment`;
  const fileUploadId = `${baseId}-file`;
  const isReturned = activeSubmission?.status === 'returned';
  const isReviewed = activeSubmission?.status === 'reviewed';
  const hasTeacherFeedback = isReviewed || isReturned;
  const submissionFile = usePrivateFileUrl(
    'submissions',
    activeSubmission?.file_url,
  );
  const annotatedFeedbackFile = usePrivateFileUrl(
    'submissions',
    activeSubmission?.annotated_feedback_url,
  );
  const {
    displayUrl: annotatedDisplayUrl,
    handleError: handleAnnotatedImageError,
  } = useStableMediaUrl(
    activeSubmission?.annotated_feedback_url,
    annotatedFeedbackFile.url,
    annotatedFeedbackFile.retry,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.button
        type="button"
        aria-label="Kapat"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onOverlayClick}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={assignment.title}
        tabIndex={-1}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-border-default bg-surface-1 p-6 text-primary shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="absolute right-4 top-4 rounded-xl p-2 text-secondary transition hover:bg-surface-2 hover:text-primary"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="mb-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-border-subtle bg-accent-bg text-accent-fg">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-primary">
            {assignment.title}
          </h2>
          <div className="text-sm text-secondary">
            {assignment.description ? (
              <MathText>{assignment.description}</MathText>
            ) : null}
          </div>
        </div>

        {activeSubmission ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border-default bg-surface-2 p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-tertiary">
                Teslimat Detayı
              </p>
              <div className="mb-4 flex items-center justify-between gap-3">
                {submissionFile.status === 'ready' && submissionFile.url ? (
                  <a
                    href={submissionFile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 font-bold text-accent-fg hover:underline"
                  >
                    <FileText className="h-5 w-5" />
                    Dosyayı Görüntüle
                  </a>
                ) : submissionFile.status === 'error' ? (
                  <div className="flex items-center gap-2 text-xs text-tone-danger-fg">
                    <span>Teslim dosyası açılamadı.</span>
                    <button
                      type="button"
                      onClick={submissionFile.retry}
                      className="inline-flex items-center gap-1 rounded-lg border border-tone-danger-border bg-surface-1 px-2 py-1 font-semibold text-primary hover:bg-surface-3"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Tekrar dene
                    </button>
                  </div>
                ) : (
                  <span className="flex items-center gap-2 text-sm text-secondary animate-pulse">
                    <FileText className="h-5 w-5" />
                    Dosya bağlantısı hazırlanıyor...
                  </span>
                )}
                <span className="text-xs font-medium text-tertiary">
                  {activeSubmission.submitted_at
                    ? formatIstanbulDateTime(activeSubmission.submitted_at)
                    : '-'}
                </span>
              </div>
              {activeSubmission.comment ? (
                <p className="text-sm italic text-secondary">
                  &quot;{activeSubmission.comment}&quot;
                </p>
              ) : (
                <p className="text-sm text-tertiary">Not eklenmemiş.</p>
              )}
            </div>

            {hasTeacherFeedback && (
              <div
                className={`rounded-2xl border p-4 ${
                  isReturned
                    ? 'border-tone-warn-border bg-tone-warn-bg'
                    : 'border-tone-success-border bg-tone-success-bg'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      isReturned ? 'text-tone-warn-fg' : 'text-tone-success-fg'
                    }`}
                  >
                    {isReturned
                      ? 'Öğretmen geri bildirimi'
                      : "Uğur Hoca'nın Notu"}
                  </span>
                  {activeSubmission.grade !== null &&
                  activeSubmission.grade !== undefined ? (
                    <div className="rounded-lg border border-tone-success-border bg-surface-1 px-3 py-1 text-xs font-bold text-tone-success-fg">
                      {activeSubmission.grade} / 100
                    </div>
                  ) : isReturned ? (
                    <div className="rounded-lg border border-tone-warn-border bg-surface-1 px-2.5 py-1 text-xs font-bold text-tone-warn-fg">
                      İncelendi
                    </div>
                  ) : null}
                </div>
                <p
                  className={`text-sm leading-relaxed ${
                    isReturned ? 'text-tone-warn-fg' : 'text-tone-success-fg'
                  }`}
                >
                  {activeSubmission.feedback ||
                    (isReturned
                      ? 'Öğretmen teslimini inceledi ve geri bildirim paylaştı. Mevcut teslimini ve varsa çizimli notu buradan inceleyebilirsin.'
                      : 'Harika iş çıkarmışsın! Başarılarının devamını dilerim.')}
                </p>
              </div>
            )}

            {activeSubmission.annotated_feedback_url && (
              <div className="rounded-2xl border border-tone-danger-border bg-tone-danger-bg p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-bold text-tone-danger-fg">
                    <PenTool className="h-4 w-4" />
                    Öğretmen Çizimli Geri Bildirimi
                  </span>
                </div>
                <div className="mt-2 space-y-3">
                  {annotatedFeedbackFile.status === 'ready' &&
                  annotatedFeedbackFile.url &&
                  annotatedDisplayUrl ? (
                    <>
                      <div className="relative flex max-h-64 items-center justify-center overflow-hidden rounded-xl border border-tone-danger-border bg-surface-1">
                        <Image
                          src={annotatedDisplayUrl}
                          alt="Öğretmen çizimli geri bildirimi"
                          width={640}
                          height={360}
                          onError={handleAnnotatedImageError}
                          unoptimized
                          className="max-h-64 w-auto rounded-lg object-contain"
                        />
                      </div>
                      <a
                        href={annotatedFeedbackFile.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-surface-1 px-3.5 py-2 text-xs font-bold text-primary shadow-sm transition hover:bg-surface-2"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Öğretmen Çizimli Geri Bildirimi Gör
                      </a>
                    </>
                  ) : annotatedFeedbackFile.status === 'error' ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-tone-danger-border bg-surface-1 p-3 text-xs text-tone-danger-fg">
                      <span>Çizimli geri bildirim görseli yüklenemedi.</span>
                      <button
                        type="button"
                        onClick={annotatedFeedbackFile.retry}
                        className="inline-flex items-center gap-1 rounded-lg border border-tone-danger-border bg-surface-2 px-2.5 py-1 font-semibold text-primary hover:bg-surface-3"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Tekrar dene
                      </button>
                    </div>
                  ) : (
                    <div
                      role="status"
                      className="flex h-40 items-center justify-center rounded-xl border border-tone-danger-border bg-surface-1 text-xs text-secondary animate-pulse"
                    >
                      Çizimli geri bildirim yükleniyor...
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-2xl border border-border-default bg-surface-2 py-4 font-bold text-primary transition-colors hover:bg-surface-3"
            >
              Kapat
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <label
                htmlFor={commentId}
                className="mb-2 block text-sm font-bold uppercase tracking-wider text-secondary"
              >
                Hocana Not (Opsiyonel)
              </label>
              <textarea
                id={commentId}
                placeholder="Ödevle ilgili eklemek istediğin bir şey var mı?"
                value={comment}
                onChange={(e) => onCommentChange(e.target.value)}
                className="h-24 w-full resize-none rounded-2xl border border-border-default bg-surface-2 px-4 py-3 text-primary placeholder:text-tertiary transition-colors focus:border-border-strong focus:outline-none"
              />
              <div className="mt-1.5">
                <MathInputToolbar
                  onInsertSymbol={(sym) =>
                    onCommentChange(comment ? `${comment} ${sym}` : sym)
                  }
                />
              </div>
            </div>

            <div className="relative">
              <input
                type="file"
                id={fileUploadId}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={onFileChange}
                disabled={!!uploading}
              />
              {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- label form kontrolüyle ilişkili ve drag&drop desteği için listenerlara ihtiyaç duyar */}
              <label
                htmlFor={fileUploadId}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={`relative flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-2 border-dashed p-8 transition-all duration-300 ${
                  uploading
                    ? 'pointer-events-none border-border-strong bg-surface-2 opacity-80'
                    : isDragging
                      ? 'scale-[1.02] border-border-strong bg-accent-bg'
                      : 'border-border-default bg-surface-2/60 hover:border-border-strong hover:bg-surface-2'
                }`}
              >
                {uploadProgress !== null && (
                  <div
                    className="absolute bottom-0 left-0 z-0 h-1 bg-brand-primary transition-all duration-300 ease-out"
                    style={{ width: `${Math.min(uploadProgress, 100)}%` }}
                  />
                )}

                <div
                  className={`z-10 flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-300 ${
                    isDragging
                      ? 'scale-110 border-border-strong bg-accent-bg text-accent-fg shadow-md'
                      : 'border-border-default bg-surface-1 text-secondary'
                  }`}
                >
                  {uploading ? (
                    <div className="flex items-center gap-1">
                      <div
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary"
                        style={{ animationDelay: '0ms' }}
                      />
                      <div
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary"
                        style={{ animationDelay: '150ms' }}
                      />
                      <div
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary"
                        style={{ animationDelay: '300ms' }}
                      />
                    </div>
                  ) : (
                    <Upload className="h-6 w-6" />
                  )}
                </div>
                <div className="z-10 text-center">
                  <p
                    className={`mb-1 font-bold ${
                      isDragging
                        ? 'text-base text-accent-fg'
                        : 'text-sm text-primary'
                    }`}
                  >
                    {uploading
                      ? `Yükleniyor... ${Math.round(uploadProgress || 0)}%`
                      : isDragging
                        ? 'Buraya Bırak'
                        : 'Dosyayı Sürükle veya Seç'}
                  </p>
                  <p className="text-xs text-tertiary">
                    PDF, JPG veya PNG (Max 5MB)
                  </p>
                </div>
              </label>
              {uploading && onCancelUpload && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={onCancelUpload}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-tone-danger-border bg-tone-danger-bg px-3.5 py-2 text-xs font-bold text-tone-danger-fg transition hover:bg-surface-2"
                  >
                    <X className="h-3.5 w-3.5" />
                    İptal
                  </button>
                </div>
              )}
            </div>

            <p className="text-center text-[10px] uppercase leading-relaxed tracking-tighter text-tertiary">
              Ödevi teslim ettiğinde Uğur Hoca&apos;ya bildirim gidecektir.
              Teslim tarihinden sonra yüklediğin ödevler &quot;Gecikmiş&quot;
              olarak işaretlenebilir.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
