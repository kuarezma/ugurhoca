'use client';

import Image from 'next/image';
import { useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus, LoaderCircle, RefreshCw, Upload, X } from 'lucide-react';
import { useToast } from '@/components/Toast';
import {
  isAvatarImage,
  PROFILE_AVATAR_ACCEPT,
  PROFILE_AVATAR_BUCKET,
  PROFILE_AVATAR_MAX_LABEL,
} from '@/features/profile/utils/avatar-upload';
import { useAccessibleModal } from '@/hooks/useAccessibleModal';
import {
  usePrivateFileUrl,
  useStableMediaUrl,
} from '@/lib/storage/usePrivateFileUrl';

const AVATAR_LIST = [
  '🦊',
  '🦁',
  '🐼',
  '🐶',
  '🦄',
  '🐰',
  '🐱',
  '🐯',
  '🚀',
  '🌟',
  '💡',
  '🎨',
  '🎮',
  '⚽️',
  '🎸',
  '🏆',
];

interface AvatarSelectionModalProps {
  currentAvatar?: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect: (avatar: string) => Promise<void> | void;
  onUpload: (file: File) => Promise<void>;
}

export default function AvatarSelectionModal({
  currentAvatar,
  isOpen,
  onClose,
  onSelect,
  onUpload,
}: AvatarSelectionModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();
  const hasImageAvatar = isAvatarImage(currentAvatar);
  const avatarFile = usePrivateFileUrl(
    PROFILE_AVATAR_BUCKET,
    isOpen && hasImageAvatar ? currentAvatar : null,
    { allowExternalUrlFallback: true },
  );
  const { displayUrl: avatarDisplayUrl, handleError: handleAvatarError } =
    useStableMediaUrl(
      isOpen && hasImageAvatar ? currentAvatar : null,
      avatarFile.url,
      avatarFile.retry,
    );
  const modalRef = useAccessibleModal<HTMLDivElement>(isOpen, onClose);

  const handleEmojiSelect = async (avatar: string) => {
    try {
      await onSelect(avatar);
      onClose();
      showToast('success', 'Profil simgesi güncellendi.');
    } catch (error) {
      showToast(
        'error',
        error instanceof Error
          ? error.message
          : 'Profil simgesi güncellenemedi.',
      );
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploading(true);

    try {
      await onUpload(file);
      showToast(
        'success',
        `Profil fotoğrafı ${PROFILE_AVATAR_MAX_LABEL} altına sıkıştırılıp kaydedildi.`,
      );
      onClose();
    } catch (error) {
      showToast(
        'error',
        error instanceof Error
          ? error.message
          : 'Profil fotoğrafı yüklenemedi.',
      );
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 dark:bg-black/60 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            onClick={(event) => event.stopPropagation()}
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Profil simgesi seç"
            tabIndex={-1}
            className="w-full max-w-2xl overflow-hidden rounded-[2rem] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Profil Simgesi Seç
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Emoji seçebilir ya da fotoğraf yükleyebilirsin.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-300/80 dark:hover:bg-white/20 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6 p-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-[1.75rem] border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-white">
                    <ImagePlus className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-300">
                      Fotoğraf Yükle
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Dosya ne kadar büyük olursa olsun{' '}
                      {PROFILE_AVATAR_MAX_LABEL} altına sıkıştırılır.
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-3xl border border-dashed border-slate-300 dark:border-white/10 bg-slate-100/70 dark:bg-black/20 p-5 text-center">
                  <div className="relative mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border border-border-default bg-surface-1 text-5xl text-primary">
                    {hasImageAvatar ? (
                      avatarFile.status === 'ready' && avatarDisplayUrl ? (
                        <Image
                          src={avatarDisplayUrl}
                          alt="Mevcut profil fotoğrafı"
                          fill
                          sizes="112px"
                          onError={handleAvatarError}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : avatarFile.status === 'error' ? (
                        <span className="px-2 text-center text-xs font-semibold text-tone-danger-fg">
                          Fotoğraf yüklenemedi
                        </span>
                      ) : (
                        <span
                          role="status"
                          aria-label="Profil fotoğrafı yükleniyor"
                          className="h-full w-full bg-surface-3 animate-pulse"
                        />
                      )
                    ) : currentAvatar ? (
                      <span>{currentAvatar}</span>
                    ) : (
                      <span>🙂</span>
                    )}
                  </div>
                  {hasImageAvatar && avatarFile.status === 'error' && (
                    <div className="mt-2 flex flex-col items-center gap-1 text-xs text-tone-danger-fg">
                      <span>Profil fotoğrafı yüklenemedi.</span>
                      <button
                        type="button"
                        onClick={avatarFile.retry}
                        className="inline-flex items-center gap-1 rounded-lg border border-tone-danger-border bg-surface-1 px-2.5 py-1 font-semibold text-primary hover:bg-surface-2"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Tekrar dene
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl dark:bg-white dark:hover:bg-slate-100 px-4 py-3 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                  >
                    {uploading ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Yükleniyor...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Fotoğraf Seç
                      </>
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={PROFILE_AVATAR_ACCEPT}
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
              </div>

              <div>
                <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-300">
                  Emoji Seç
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {AVATAR_LIST.map((avatar) => (
                    <button
                      key={avatar}
                      type="button"
                      onClick={() => {
                        void handleEmojiSelect(avatar);
                      }}
                      className={`flex aspect-square items-center justify-center rounded-2xl text-4xl transition-all hover:scale-110 ${
                        currentAvatar === avatar
                          ? 'border-2 border-brand-primary/50 bg-brand-primary/20 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                          : 'border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                      }`}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
