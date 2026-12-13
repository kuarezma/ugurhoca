'use client';

import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { supabase } from '@/lib/supabase/client';
import {
  cleanupSupportAttachments,
  sendSupportMessage,
  uploadSupportFiles,
  validateSupportImageFile,
} from '@/features/home/queries';
import { useNavbarMessages } from '@/features/home/hooks/useNavbarMessages';
import { useScrollContainment } from '@/hooks/useScrollContainment';
import { mapStudentNotificationsToThread } from '@/features/messages/mapNotificationsToThread';
import type { DashboardNotification } from '@/types/dashboard';

// SupportChatPanel 1300+ satir ve MathText uzerinden KaTeX'i de beraberinde
// getiriyor. Statik import edildiginde bu agirlik, panel hic acilmasa bile her
// sayfada yuklenen chunk'a giriyordu. Panel yalnizca sohbet acildiginda render
// edildigi icin dinamik import ediliyor.
const SupportChatPanel = dynamic(
  () =>
    import('@/features/messages/components/SupportChatPanel').then((m) => ({
      default: m.SupportChatPanel,
    })),
  { ssr: false },
);

type HomeNavbarMessagesButtonProps = {
  userId: string;
  userName: string;
  userEmail: string;
  /** @deprecated Ignored: theme classes come from CSS. Kept for callers outside the home feature. */
  isLight?: boolean;
};

export function HomeNavbarMessagesButton({
  userId,
  userName,
  userEmail,
}: HomeNavbarMessagesButtonProps) {
  const { appendMessage, markAllAsRead, messages, refetch, unreadCount } =
    useNavbarMessages(userId);
  // The chat panel only mounts after a click, so the JS theme is settled by then.
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState<
    string | null
  >(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  useScrollContainment(panelRef, { enabled: open });

  const threadMessages = useMemo(
    () => mapStudentNotificationsToThread(messages),
    [messages],
  );

  useEffect(() => {
    if (!open) return;
    void refetch();
  }, [open, refetch]);

  useEffect(() => {
    if (!open) return;
    if (unreadCount > 0) {
      void markAllAsRead();
    }
  }, [open, unreadCount, markAllAsRead]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (attachmentPreviewUrl) {
        URL.revokeObjectURL(attachmentPreviewUrl);
      }
    };
  }, [attachmentPreviewUrl]);

  const clearAttachment = useCallback(() => {
    setSelectedImage(null);
    setAttachmentPreviewUrl(null);
  }, []);

  const handleAttachmentSelect = useCallback((files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    try {
      validateSupportImageFile(file);
      setSelectedImage(file);
      setAttachmentPreviewUrl(URL.createObjectURL(file));
      setError(null);
    } catch (selectError) {
      setError(
        selectError instanceof Error
          ? selectError.message
          : 'Fotoğraf eklenemedi.',
      );
    }
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const text = draft.trim();
      if ((!text && !selectedImage) || sending) return;

      setSending(true);
      setError(null);
      let uploadedPaths: string[] = [];

      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session?.access_token) {
          throw new Error('Oturum açmanız gerekiyor.');
        }

        const attachments = selectedImage
          ? await uploadSupportFiles([selectedImage], {
              imagesOnly: true,
              ownerUserId: userId,
            })
          : [];
        uploadedPaths = attachments.map((attachment) => attachment.path);

        const sentRow = await sendSupportMessage(
          {
            attachments,
            sender_email: userEmail || '',
            sender_id: userId,
            sender_name: userName || 'Öğrenci',
            text,
          },
          session.access_token,
        );
        uploadedPaths = [];

        if (sentRow && typeof sentRow === 'object' && 'id' in sentRow) {
          appendMessage(sentRow as DashboardNotification);
        } else {
          appendMessage({
            created_at: new Date().toISOString(),
            id: `local-${Date.now()}`,
            is_read: true,
            message:
              text ||
              (attachments[0]?.name
                ? `[Fotoğraf: ${attachments[0].name}]`
                : ''),
            metadata: {
              attachments,
              image_url:
                attachments.find((attachment) => attachment.kind === 'image')
                  ?.path || null,
              sender_id: userId,
              sender_name: userName || 'Sen',
            },
            title: 'Uğur Hoca için mesajın',
            type: 'sent-message',
            user_id: userId,
          });
        }

        setDraft('');
        clearAttachment();
      } catch (sendError) {
        if (uploadedPaths.length > 0) {
          await cleanupSupportAttachments(uploadedPaths);
        }
        setError(
          sendError instanceof Error
            ? sendError.message
            : 'Mesaj gönderilemedi.',
        );
      } finally {
        setSending(false);
      }
    },
    [
      appendMessage,
      clearAttachment,
      draft,
      selectedImage,
      sending,
      userEmail,
      userId,
      userName,
    ],
  );

  const buttonClasses = `relative inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary light:text-slate-600 light:hover:bg-slate-100 light:hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white`;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0 ? `Mesajlar: ${unreadCount} okunmamış` : 'Mesajlar'
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        className={buttonClasses}
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white dark:text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            role="dialog"
            aria-label="Uğur Hoca ile mesajlaşma"
            style={{ overscrollBehavior: 'contain' }}
            className="fixed left-4 right-4 top-[calc(3.5rem+0.25rem+env(safe-area-inset-top))] z-50 flex h-[min(80vh,28rem)] min-h-0 flex-col overflow-hidden overscroll-contain rounded-2xl border shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[24rem] md:w-[26rem] light:border-slate-200 light:bg-white dark:border-slate-700 dark:bg-slate-900"
          >
            <SupportChatPanel
              appearance="navbar"
              draft={draft}
              error={error}
              isLight={theme === 'light'}
              messages={threadMessages}
              onClose={() => setOpen(false)}
              onAttachmentRemove={clearAttachment}
              onAttachmentSelect={handleAttachmentSelect}
              onDraftChange={setDraft}
              onSubmit={handleSubmit}
              attachmentPreview={
                selectedImage && attachmentPreviewUrl
                  ? { name: selectedImage.name, url: attachmentPreviewUrl }
                  : null
              }
              peerAvatarSrc="/ugur.jpeg"
              peerDisplayName="Uğur Hoca"
              peerSubtitle="Mesajlaşma"
              placeholder="Uğur Hoca'ya mesaj yaz..."
              sending={sending}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
