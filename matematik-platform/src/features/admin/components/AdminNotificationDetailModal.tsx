'use client';

import {
  Ban,
  Flag,
  Paperclip,
  RefreshCw,
  Send,
  Trash2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AdminNotification,
  ModerationPayload,
} from '@/features/admin/types';
import { useAccessibleModal } from '@/hooks/useAccessibleModal';
import { formatIstanbulDate, formatIstanbulDateTime } from '@/lib/date-format';
import { usePrivateFileUrl } from '@/lib/storage/usePrivateFileUrl';

function AdminAttachmentChip({
  name,
  refValue,
}: {
  name: string;
  refValue: string;
}) {
  const { retry, status, url } = usePrivateFileUrl(
    'support-attachments',
    refValue,
    { allowExternalUrlFallback: true, allowLegacyPublicUrl: true },
  );

  if (status === 'loading' || status === 'idle') {
    return (
      <span className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-surface-2 px-3 py-2 text-xs text-secondary animate-pulse">
        <Paperclip className="h-4 w-4" />
        {name} hazırlanıyor...
      </span>
    );
  }

  if (status === 'error' || !url) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl border border-tone-danger-border bg-tone-danger-bg px-3 py-2 text-xs text-tone-danger-fg">
        <span>{name} açılamadı.</span>
        <button
          type="button"
          onClick={retry}
          className="inline-flex items-center gap-1 rounded-lg border border-tone-danger-border bg-surface-1 px-2 py-0.5 font-semibold text-primary"
        >
          <RefreshCw className="h-3 w-3" />
          Tekrar dene
        </button>
      </div>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-surface-2 px-3 py-2 text-primary transition-colors hover:bg-surface-3"
    >
      <Paperclip className="h-4 w-4" />
      {name}
    </a>
  );
}

type SenderActionStatus = {
  blocked: boolean;
  expires_at: string | null;
  muted: boolean;
};

type AdminNotificationDetailModalProps = {
  getMetadataText: (value: unknown) => string;
  getNotificationBody: (notification: AdminNotification | null) => string;
  notification: AdminNotification;
  onClose: () => void;
  onDelete: (notificationId: string) => void;
  onModerationAction: (action: 'block' | 'mute' | 'report') => void;
  onReplyTextChange: (value: string) => void;
  onSendReply: () => void;
  payload: ModerationPayload | null;
  replyText: string;
  status: SenderActionStatus;
};

export default function AdminNotificationDetailModal({
  getMetadataText,
  getNotificationBody,
  notification,
  onClose,
  onDelete,
  onModerationAction,
  onReplyTextChange,
  onSendReply,
  payload,
  replyText,
  status,
}: AdminNotificationDetailModalProps) {
  const modalRef = useAccessibleModal<HTMLDivElement>(true, onClose);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
      <button
        type="button"
        aria-label="Kapat"
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-notification-title"
        tabIndex={-1}
        className="relative w-full max-w-2xl rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-fade-up"
      >
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300 mb-2">
              Öğrenci Mesajı
            </p>
            <h3
              id="admin-notification-title"
              className="text-2xl font-bold text-slate-900 dark:text-white"
            >
              {notification.title}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {formatIstanbulDate(notification.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDelete(notification.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-red-500/20 px-3 py-2 text-red-700 dark:text-red-300 hover:bg-red-500/30"
            >
              <Trash2 className="w-4 h-4" />
              Sil
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
            {getNotificationBody(notification)}
          </p>
          {payload?.metadata && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p>IP: {getMetadataText(payload.metadata.ip)}</p>
              <p className="truncate">
                Cihaz: {getMetadataText(payload.metadata.user_agent)}
              </p>
              <p>
                Zaman:{' '}
                {formatIstanbulDateTime(
                  payload.created_at || notification.created_at,
                )}
              </p>
            </div>
          )}
          {payload?.sender_id && (
            <div className="flex flex-wrap items-center gap-2">
              {status.blocked && (
                <span className="px-2 py-1 rounded-full text-[11px] bg-red-500/20 text-red-700 dark:text-red-300">
                  Bu kullanıcı engelli
                </span>
              )}
              {status.muted && status.expires_at && (
                <span className="px-2 py-1 rounded-full text-[11px] bg-amber-500/20 text-amber-700 dark:text-amber-300">
                  Sessizde (bitiş: {formatIstanbulDate(status.expires_at)})
                </span>
              )}
            </div>
          )}
          {(payload?.attachments?.length ?? 0) > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Ekler
              </p>
              <div className="flex flex-wrap gap-2">
                {payload?.attachments?.map((file, index) => {
                  const refValue = file.path || file.url || '';
                  return (
                    <AdminAttachmentChip
                      key={`${refValue}-${index}`}
                      name={file.name}
                      refValue={refValue}
                    />
                  );
                })}
              </div>
            </div>
          )}
          {notification.type === 'message' && payload?.sender_id && (
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onModerationAction('report')}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 border border-slate-200 dark:border-transparent px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <Flag className="w-4 h-4" />
                  Raporla
                </button>
                <button
                  type="button"
                  onClick={() => onModerationAction('mute')}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500/20 px-3 py-2 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30"
                >
                  <VolumeX className="w-4 h-4" />7 Gün Sessize Al
                </button>
                <button
                  type="button"
                  onClick={() => onModerationAction('block')}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-500/20 px-3 py-2 text-red-700 dark:text-red-300 hover:bg-red-500/30"
                >
                  <Ban className="w-4 h-4" />
                  Engelle
                </button>
              </div>
              <label
                htmlFor="admin-notification-reply"
                className="block text-slate-700 dark:text-slate-300 text-sm font-medium"
              >
                Cevap yaz
              </label>
              <textarea
                id="admin-notification-reply"
                rows={4}
                value={replyText}
                onChange={(event) => onReplyTextChange(event.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                placeholder="Öğrenciye cevap yaz..."
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onSendReply}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2 font-semibold transition-all bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                >
                  <Send className="w-4 h-4" />
                  Gönder
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
