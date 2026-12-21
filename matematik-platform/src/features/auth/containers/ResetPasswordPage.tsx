'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Lock,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { isRecoverySession, trackRecoverySession } from '@/lib/auth-recovery';
import { toUserMessage } from '@/lib/auth-user-message';
import { passwordStrength } from '@/lib/validation/auth';
import { Mascot } from '@/components/Mascot';
import { fireConfetti } from '@/components/ConfettiBurst';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const STRENGTH_TO_TONE: Record<
  0 | 1 | 2 | 3 | 4,
  { color: string; width: string }
> = {
  0: { color: 'bg-rose-500', width: 'w-0' },
  1: { color: 'bg-rose-500', width: 'w-1/4' },
  2: { color: 'bg-amber-500', width: 'w-2/4' },
  3: { color: 'bg-lime-500', width: 'w-3/4' },
  4: { color: 'bg-emerald-500', width: 'w-full' },
};

export default function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const rejectRecovery = () => {
      setRecoveryReady(false);
      router.replace('/sifremi-unuttum');
    };
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      trackRecoverySession(event, session);
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || event === 'TOKEN_REFRESHED') {
        if (isRecoverySession(session)) setRecoveryReady(true);
      } else if (
        event === 'SIGNED_OUT' ||
        (event === 'SIGNED_IN' && !isRecoverySession(session))
      ) {
        rejectRecovery();
      }
    });
    // SDK recovery bildirimini initialization'dan sonraki timer'da gönderir.
    let checkTimer: ReturnType<typeof setTimeout> | undefined;
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        checkTimer = setTimeout(() => {
          if (!active) return;
          if (!error && isRecoverySession(data.session)) setRecoveryReady(true);
          else rejectRecovery();
        }, 0);
      })
      .catch(() => {
        if (active) rejectRecovery();
      });
    return () => {
      active = false;
      clearTimeout(checkTimer);
      subscription.unsubscribe();
    };
  }, [router]);

  const strength = useMemo(() => passwordStrength(newPassword), [newPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!recoveryReady || loading) return;

    if (!newPassword || newPassword.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Şifreler birbiriyle eşleşmiyor.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !isRecoverySession(data.session)) {
        setRecoveryReady(false);
        router.replace('/sifremi-unuttum');
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        throw updateError;
      }

      fireConfetti();
      setSuccess(true);
      setTimeout(() => {
        router.push('/profil');
      }, 2500);
    } catch (err: unknown) {
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-surface relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 -z-10 bg-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-stretch gap-8 sm:gap-10 px-4 sm:px-6 py-8 sm:py-10 lg:flex-row lg:items-center">
        <aside className="relative hidden flex-1 items-center justify-center overflow-hidden rounded-[2rem] border border-default bg-surface-1/60 p-10 text-primary lg:flex">
          <div
            aria-hidden="true"
            className="absolute -left-16 -top-16 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl"
          />
          <div className="relative max-w-sm text-center">
            <Mascot
              pose="celebrate"
              size={200}
              className="mx-auto animate-float-y"
            />
            <p className="mt-6 font-display text-2xl font-bold text-primary">
              Yeni şifreni belirle!
            </p>
            <p className="mt-3 text-sm text-secondary">
              Güçlü bir şifre seçerek öğrenme macerana kaldığın yerden güvenle
              devam et.
            </p>
          </div>
        </aside>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative z-10 w-full max-w-md flex-1 self-center"
        >
          <Link
            href="/giris"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Giriş sayfasına dön
          </Link>

          <div className="glass rounded-3xl border border-default bg-surface-1 p-5 sm:p-8 shadow-2xl backdrop-blur-xl">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg shadow-indigo-500/30 bg-brand-secondary text-slate-950 dark:text-slate-950">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-primary">
                  Yeni Şifre Belirle
                </h1>
                <p className="text-sm text-secondary">Güvenli erişim</p>
              </div>
            </div>

            {success ? (
              <div className="space-y-5 animate-fade-in">
                <div className="rounded-2xl border border-tone-success-border bg-tone-success-bg p-5 text-tone-success-fg">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-tone-success-fg mt-0.5" />
                    <div>
                      <h3 className="font-display font-bold text-sm text-primary mb-1">
                        Şifreniz Başarıyla Değiştirildi!
                      </h3>
                      <p className="text-xs leading-relaxed text-secondary">
                        Profilinize yönlendiriliyorsunuz...
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/profil"
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold hover:brightness-110 transition bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                >
                  <span>Profile Git</span>
                </Link>
              </div>
            ) : recoveryReady ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <Input
                    label="Yeni Şifre"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="En az 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    trailingSlot={
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={
                          showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-secondary hover:bg-surface-2 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                  />

                  {newPassword && (
                    <div className="mt-2 space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-surface-2 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${STRENGTH_TO_TONE[strength.score].color} ${STRENGTH_TO_TONE[strength.score].width}`}
                        />
                      </div>
                      <p className="text-[11px] text-secondary">
                        Güç:{' '}
                        <strong className="text-primary">
                          {strength.label}
                        </strong>
                      </p>
                    </div>
                  )}
                </div>

                <Input
                  label="Yeni Şifre (Tekrar)"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Şifrenizi tekrar yazın"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />

                {error && (
                  <div
                    role="alert"
                    className="animate-fade-in rounded-xl border border-tone-danger-border bg-tone-danger-bg px-4 py-3 text-sm font-medium text-tone-danger-fg"
                  >
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  fullWidth
                  loading={loading}
                  disabled={loading}
                >
                  Şifreyi Güncelle ve Giriş Yap
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <p role="status" className="text-sm text-secondary">
                  Şifre sıfırlama bağlantınız kontrol ediliyor. Bağlantı
                  geçersiz veya süresi dolmuşsa yeni bağlantı isteyebilirsiniz.
                </p>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <Link
                    href="/sifremi-unuttum"
                    className="font-semibold text-accent-fg underline underline-offset-4 hover:text-primary"
                  >
                    Yeni sıfırlama bağlantısı iste
                  </Link>
                  <Link
                    href="/giris"
                    className="font-semibold text-secondary underline underline-offset-4 hover:text-primary"
                  >
                    Giriş sayfasına dön
                  </Link>
                </div>
              </div>
            )}

            <p className="mt-6 flex items-start gap-2 rounded-2xl border border-tone-success-border bg-tone-success-bg px-4 py-3 text-xs leading-relaxed text-tone-success-fg">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              Yeni şifreniz Supabase uçtan uca şifreleme altyapısıyla güvenle
              saklanır.
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
