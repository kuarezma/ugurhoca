'use client';

import { useId, useState } from 'react';
import { Key, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { loginPasswordSchema, newPasswordSchema } from '@/lib/validation/auth';

type ChangePasswordFormProps = {
  isLight?: boolean;
};

export default function ChangePasswordForm({
  isLight = false,
}: ChangePasswordFormProps) {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const baseId = useId();
  const currentPasswordId = `${baseId}-current`;
  const newPasswordId = `${baseId}-new`;
  const confirmPasswordId = `${baseId}-confirm`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const currentCheck = loginPasswordSchema.safeParse(currentPassword);
    if (!currentCheck.success) {
      setError('Mevcut şifrenizi girin.');
      return;
    }
    const newCheck = newPasswordSchema.safeParse(newPassword);
    if (!newCheck.success) {
      setError(newCheck.error.issues[0]?.message || 'Yeni şifre geçersiz.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Yeni şifreler eşleşmiyor.');
      return;
    }
    if (currentPassword === newPassword) {
      setError('Yeni şifre mevcut şifreden farklı olmalı.');
      return;
    }

    setSending(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user?.email) throw new Error('Kullanıcı bulunamadı.');

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (signInError) {
        throw new Error('Mevcut şifre yanlış.');
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateError)
        throw new Error(updateError.message || 'Şifre güncellenemedi.');

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Şifre güncellenemedi. Lütfen tekrar dene.';
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  const inputClass = `w-full rounded-xl border px-4 py-2.5 pr-10 text-sm focus:outline-none focus:border-accent-fg transition-colors ${
    isLight
      ? 'bg-surface-1 border-border-default text-primary placeholder:text-tertiary'
      : 'bg-surface-2 border-border-default text-primary placeholder:text-tertiary'
  }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-accent-bg">
          <Key className="w-5 h-5 text-accent-fg" aria-hidden="true" />
        </div>
        <h3 className="font-display text-lg font-bold text-primary">
          Şifre Değiştir
        </h3>
      </div>

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-tone-success-border bg-tone-success-bg p-3 text-sm text-tone-success-fg"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          Şifren başarıyla güncellendi.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-tone-danger-border bg-tone-danger-bg p-3 text-sm text-tone-danger-fg"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor={currentPasswordId}
          className="block mb-1.5 text-sm font-semibold text-secondary"
        >
          Mevcut Şifre
        </label>
        <div className="relative">
          <input
            id={currentPasswordId}
            type={showCurrent ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Mevcut şifreniz"
            autoComplete="current-password"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setShowCurrent(!showCurrent)}
            aria-label={
              showCurrent ? 'Mevcut şifreyi gizle' : 'Mevcut şifreyi göster'
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary hover:text-primary"
          >
            {showCurrent ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor={newPasswordId}
          className="block mb-1.5 text-sm font-semibold text-secondary"
        >
          Yeni Şifre
        </label>
        <div className="relative">
          <input
            id={newPasswordId}
            type={showNew ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="En az 8 karakter (harf ve rakam)"
            autoComplete="new-password"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setShowNew(!showNew)}
            aria-label={showNew ? 'Yeni şifreyi gizle' : 'Yeni şifreyi göster'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary hover:text-primary"
          >
            {showNew ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <p className="mt-1 text-xs text-tertiary">
          En az 8 karakter, en az 1 harf ve 1 rakam içermeli.
        </p>
      </div>

      <div>
        <label
          htmlFor={confirmPasswordId}
          className="block mb-1.5 text-sm font-semibold text-secondary"
        >
          Yeni Şifre Tekrar
        </label>
        <div className="relative">
          <input
            id={confirmPasswordId}
            type={showConfirm ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Yeni şifreyi tekrar gir"
            autoComplete="new-password"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            aria-label={
              showConfirm
                ? 'Yeni şifre tekrarını gizle'
                : 'Yeni şifre tekrarını göster'
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary hover:text-primary"
          >
            {showConfirm ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={
          sending || !currentPassword || !newPassword || !confirmPassword
        }
        className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all text-slate-950 dark:text-slate-950 ${
          sending || !currentPassword || !newPassword || !confirmPassword
            ? 'bg-slate-500/40 cursor-not-allowed'
            : 'bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none'
        }`}
      >
        {sending ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
      </button>
    </form>
  );
}
