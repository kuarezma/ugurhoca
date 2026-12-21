'use client';

import { toStoredGrade } from '@/lib/grade';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import {
  clearUserProfileCache,
  syncCurrentUserSnapshotCookie,
  writeAccessTokenCookie,
} from '@/lib/auth-client';
import {
  normalizeFullNameForMatch,
  studentLoginEmail,
} from '@/lib/student-identity';
import { toUserMessage } from '@/lib/auth-user-message';
import { createLogger } from '@/lib/logger';
import { passwordStrength } from '@/lib/validation/auth';
import { Mascot } from '@/components/Mascot';
import { fireConfetti } from '@/components/ConfettiBurst';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const log = createLogger('register-page');

type FormState = {
  name: string;
  password: string;
  confirmPassword: string;
  grade: string;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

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

export default function RegisterPage() {
  const [formData, setFormData] = useState<FormState>({
    name: '',
    password: '',
    confirmPassword: '',
    grade: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const strength = useMemo(
    () => passwordStrength(formData.password),
    [formData.password],
  );

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    const name = formData.name.trim();
    if (!name) errs.name = 'Ad ve soyad gerekli.';
    else if (name.split(/\s+/).filter(Boolean).length < 2)
      errs.name = 'Lütfen ad ve soyadı birlikte girin.';
    if (!formData.grade) errs.grade = 'Sınıf seçimi gerekli.';
    if (!formData.password) errs.password = 'Şifre gerekli.';
    else if (formData.password.length < 6)
      errs.password = 'Şifre en az 6 karakter olmalı.';
    if (formData.password !== formData.confirmPassword)
      errs.confirmPassword = 'Şifreler eşleşmiyor.';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    setLoading(true);
    try {
      const displayName = formData.name.trim();
      const nameNormalized = normalizeFullNameForMatch(displayName);
      let fakeEmail: string;
      try {
        fakeEmail = studentLoginEmail(displayName);
      } catch {
        setError('Ad soyadı geçerli değil.');
        return;
      }

      const gradeValue = toStoredGrade(formData.grade);

      const lookupRes = await fetch('/api/auth/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          email: fakeEmail,
          nameNormalized,
        }),
      });
      const lookupJson = (await lookupRes.json().catch(() => ({}))) as {
        data?: { existsReason?: string | null };
        error?: { message?: string } | string;
      };
      if (!lookupRes.ok) {
        const errMsg =
          typeof lookupJson.error === 'string'
            ? lookupJson.error
            : lookupJson.error?.message;
        setError(errMsg || 'Kayıt kontrolü yapılamadı. Lütfen tekrar deneyin.');
        return;
      }

      const existsReason = lookupJson.data?.existsReason ?? null;

      if (existsReason) {
        setError(
          `Bu ad soyad ile sistemde zaten bir hesap kayıtlı. Eğer aynı isimde farklı bir öğrenciysen, adının sonuna sınıfını veya ayırt edici bir kod ekleyerek (${displayName} 8-A gibi) kayıt olabilirsin. Şifreni unuttuysan öğretmeninden sıfırlama talep edebilirsin.`,
        );
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: fakeEmail,
        password: formData.password,
        options: {
          data: {
            name: displayName,
            grade: gradeValue,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (data.user) {
        const { error: profileErr } = await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            name: displayName,
            name_normalized: nameNormalized,
            email: fakeEmail,
            grade: gradeValue,
            created_at: new Date().toISOString(),
          },
          { onConflict: 'id', ignoreDuplicates: true },
        );
        if (profileErr) throw profileErr;
      }

      clearUserProfileCache();
      if (data.session?.access_token) {
        writeAccessTokenCookie(data.session.access_token);
        void syncCurrentUserSnapshotCookie();
      }

      setSuccess(true);
      void fireConfetti({
        particleCount: 180,
        spread: 120,
        origin: { y: 0.5 },
      });
      setTimeout(() => {
        router.push('/profil');
      }, 1800);
    } catch (err: unknown) {
      log.warn('Register failure', {
        message: err instanceof Error ? err.message : String(err),
      });
      setError(toUserMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="page-surface relative flex min-h-screen items-center justify-center overflow-hidden p-6">
        <div className="glass animate-fade-up relative z-10 w-full max-w-md rounded-3xl p-10 text-center">
          <Mascot pose="celebrate" size={160} className="mx-auto" />
          <div className="mx-auto mt-4 inline-flex h-16 w-16 animate-pop items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500">
            <CheckCircle2
              className="h-8 w-8 text-slate-950 dark:text-slate-950"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold text-primary">
            Harika!
          </h2>
          <p className="mt-2 text-secondary">
            Hesabın oluşturuldu. Profilin hazırlanıyor, bir saniye...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="page-surface kayit-page relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 -z-10 bg-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-stretch gap-10 px-4 sm:px-6 py-8 sm:py-10 pt-[max(2rem,calc(env(safe-area-inset-top)+1rem))] pb-[max(2.5rem,calc(env(safe-area-inset-bottom)+1.5rem))] lg:flex-row lg:items-center">
        <aside className="relative hidden flex-1 items-center justify-center overflow-hidden rounded-[2rem] border border-border-default p-10 text-primary shadow-2xl lg:flex bg-surface-1">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-brand-secondary/20 dark:bg-brand-secondary/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-brand-primary/20 dark:bg-brand-primary/30 blur-3xl"
          />
          <div className="relative max-w-sm text-center">
            <Mascot
              pose="study"
              size={200}
              className="mx-auto animate-float-y"
            />
            <p className="mt-6 font-display text-2xl font-bold text-primary">
              Birlikte matematiği parçalayacağız!
            </p>
            <ul className="mx-auto mt-5 space-y-2 text-left text-sm text-secondary">
              <li className="flex items-start gap-2">
                <span>✨</span> Seviyene özel içerikler
              </li>
              <li className="flex items-start gap-2">
                <span>🏆</span> Rozetler ve XP ile motivasyon
              </li>
              <li className="flex items-start gap-2">
                <span>📊</span> İlerlemen gerçek zamanlı grafiklerde
              </li>
              <li className="flex items-start gap-2">
                <span>🎮</span> Eğlenceli matematik oyunları
              </li>
            </ul>
          </div>
        </aside>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative z-10 w-full max-w-md flex-1 self-center"
        >
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Ana sayfa
          </Link>

          <div className="study-panel p-5 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-brand-glow bg-brand-primary text-slate-950 dark:text-slate-950">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-primary">
                  Hemen kayıt ol
                </h1>
                <p className="text-sm text-secondary">
                  30 saniyede hesap oluştur
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Ad ve soyad"
                autoComplete="name"
                placeholder="Örn: Ahmet Yılmaz"
                value={formData.name}
                onChange={(e) =>
                  setFormData((form) => ({ ...form, name: e.target.value }))
                }
                error={fieldErrors.name}
                hint="Büyük/küçük harf fark etmez. Giriş için aynı ad soyadı kullanacaksın."
                required
              />

              <Select
                label="Sınıf düzeyi"
                value={formData.grade}
                onChange={(e) =>
                  setFormData((form) => ({ ...form, grade: e.target.value }))
                }
                error={fieldErrors.grade}
                leadingIcon={
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                }
                required
              >
                <option value="" disabled>
                  Seçiniz
                </option>
                {[5, 6, 7, 8, 9, 10, 11, 12].map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}. Sınıf
                  </option>
                ))}
                <option value="Mezun">Mezun</option>
              </Select>

              <div className="space-y-1">
                <Input
                  label="Şifre"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="En az 6 karakter"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((form) => ({
                      ...form,
                      password: e.target.value,
                    }))
                  }
                  error={fieldErrors.password}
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
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  }
                />
                {formData.password.length > 0 ? (
                  <div className="space-y-1" aria-live="polite">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                      <div
                        className={`h-full transition-all ${STRENGTH_TO_TONE[strength.score].width} ${STRENGTH_TO_TONE[strength.score].color}`}
                      />
                    </div>
                    <p className="text-xs text-secondary">
                      Şifre gücü:{' '}
                      <span className="font-semibold">{strength.label}</span>
                    </p>
                  </div>
                ) : null}
              </div>

              <Input
                label="Şifre (tekrar)"
                type="password"
                autoComplete="new-password"
                placeholder="Şifreni tekrar yaz"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData((form) => ({
                    ...form,
                    confirmPassword: e.target.value,
                  }))
                }
                error={fieldErrors.confirmPassword}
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
                variant="action"
                size="lg"
                fullWidth
                loading={loading}
                disabled={loading}
              >
                Hesap oluştur
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-secondary">
              Zaten hesabın var mı?{' '}
              <Link
                href="/giris"
                className="font-semibold text-accent-fg hover:text-primary"
              >
                Giriş yap
              </Link>
            </p>
            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-tone-success-border bg-tone-success-bg px-4 py-3 text-xs leading-relaxed text-tone-success-fg">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              Platform öğrencilerin faydalanması için ücretsizdir. Profilin,
              mesajların, ödevlerin ve çalışma verilerin başka öğrencilerle
              paylaşılmaz.
            </p>
            <p className="mt-4 text-center text-xs leading-relaxed text-secondary">
              Devam ederek{' '}
              <Link
                href="/gizlilik"
                className="text-accent-fg underline-offset-4 hover:text-primary hover:underline"
              >
                Gizlilik Politikası
              </Link>
              ,{' '}
              <Link
                href="/kvkk"
                className="text-accent-fg underline-offset-4 hover:text-primary hover:underline"
              >
                KVKK Aydınlatma Metni
              </Link>{' '}
              ve{' '}
              <Link
                href="/cerez"
                className="text-accent-fg underline-offset-4 hover:text-primary hover:underline"
              >
                Çerez Politikası
              </Link>{' '}
              metinlerini kabul etmiş olursun.
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
