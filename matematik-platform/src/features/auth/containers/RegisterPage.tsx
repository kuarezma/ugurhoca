'use client';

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
import type { ConsentType } from '@/lib/legal';
import { toUserMessage } from '@/lib/auth-user-message';
import { createLogger } from '@/lib/logger';
import {
  fullNameSchema,
  newPasswordSchema,
  passwordStrength,
} from '@/lib/validation/auth';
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
  consentType: '' | ConsentType;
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
    consentType: '',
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
    const name = fullNameSchema.safeParse(formData.name);
    if (!name.success) errs.name = name.error.issues[0].message;
    if (!formData.grade) errs.grade = 'Sınıf seçimi gerekli.';
    const passwordCheck = newPasswordSchema.safeParse(formData.password);
    if (!passwordCheck.success) {
      errs.password = passwordCheck.error.issues[0].message;
    }
    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Şifreler eşleşmiyor.';
    }
    if (
      formData.consentType !== 'parental_ack' &&
      formData.consentType !== 'adult_ack'
    ) {
      errs.consentType =
        'Devam etmek için yaş ve bilgilendirme seçeneğini işaretle.';
    }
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
      const gradeValue =
        formData.grade === 'Mezun' ? 0 : Number(formData.grade);

      const registerRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: displayName,
          grade: gradeValue,
          password: formData.password,
          consentType: formData.consentType,
        }),
      });
      const registerJson = (await registerRes.json().catch(() => ({}))) as {
        ok?: boolean;
        data?: {
          registered?: boolean;
          requiresLogin?: boolean;
          redirectTo?: string;
          session?: { access_token?: string; refresh_token?: string };
        };
        error?: { message?: string } | string;
      };

      if (!registerRes.ok) {
        const errMsg =
          typeof registerJson.error === 'string'
            ? registerJson.error
            : registerJson.error?.message;
        setError(errMsg || 'Kayıt oluşturulamadı. Lütfen tekrar deneyin.');
        return;
      }

      const payload = registerJson.data;
      const accessToken = payload?.session?.access_token;
      const refreshToken = payload?.session?.refresh_token;

      if (payload?.requiresLogin || !accessToken || !refreshToken) {
        router.push(payload?.redirectTo || '/giris?registered=1');
        return;
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (sessionError) {
        router.push('/giris?registered=1');
        return;
      }

      clearUserProfileCache();
      const cookieSynced = await writeAccessTokenCookie(accessToken);
      if (!cookieSynced) {
        router.push('/giris?registered=1');
        return;
      }

      setSuccess(true);
      void fireConfetti({
        particleCount: 180,
        spread: 120,
        origin: { y: 0.5 },
      });
      await syncCurrentUserSnapshotCookie();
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
                autoCorrect="off"
                autoCapitalize="words"
                spellCheck={false}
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
                  placeholder="En az 8 karakter (harf ve rakam)"
                  hint="En az 8 karakter, en az 1 harf ve 1 rakam kullan."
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

              <div className="space-y-3 rounded-2xl border border-border-default bg-surface-1 p-4">
                <p className="text-xs leading-relaxed text-secondary">
                  Kayıt öncesi{' '}
                  <Link
                    href="/kvkk"
                    className="font-semibold text-accent-fg underline underline-offset-4 hover:text-primary"
                  >
                    KVKK Aydınlatma Metni
                  </Link>
                  ,{' '}
                  <Link
                    href="/gizlilik"
                    className="font-semibold text-accent-fg underline underline-offset-4 hover:text-primary"
                  >
                    Gizlilik Politikası
                  </Link>{' '}
                  ve{' '}
                  <Link
                    href="/cerez"
                    className="font-semibold text-accent-fg underline underline-offset-4 hover:text-primary"
                  >
                    Çerez Politikası
                  </Link>
                  &apos;nı inceleyebilirsin.
                </p>

                <fieldset
                  aria-invalid={fieldErrors.consentType ? true : undefined}
                  aria-describedby={
                    fieldErrors.consentType ? 'consent-type-err' : undefined
                  }
                  className="space-y-2"
                >
                  <legend className="text-xs font-semibold text-primary">
                    Yaş ve bilgilendirme beyanı
                  </legend>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-2 p-2.5 text-xs leading-relaxed text-primary transition-colors hover:bg-surface-3">
                    <input
                      type="radio"
                      name="consentType"
                      value="parental_ack"
                      checked={formData.consentType === 'parental_ack'}
                      onChange={() => {
                        setFormData((form) => ({
                          ...form,
                          consentType: 'parental_ack',
                        }));
                        setFieldErrors((errs) => ({
                          ...errs,
                          consentType: undefined,
                        }));
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--action-primary-bg)]"
                    />
                    <span>
                      18 yaşından küçüğüm; velim bilgilendirildi ve kayıt olmama
                      onay verdi
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-2 p-2.5 text-xs leading-relaxed text-primary transition-colors hover:bg-surface-3">
                    <input
                      type="radio"
                      name="consentType"
                      value="adult_ack"
                      checked={formData.consentType === 'adult_ack'}
                      onChange={() => {
                        setFormData((form) => ({
                          ...form,
                          consentType: 'adult_ack',
                        }));
                        setFieldErrors((errs) => ({
                          ...errs,
                          consentType: undefined,
                        }));
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--action-primary-bg)]"
                    />
                    <span>
                      18 yaşından büyüğüm; aydınlatma metnini inceledim
                    </span>
                  </label>
                </fieldset>

                {fieldErrors.consentType && (
                  <p
                    id="consent-type-err"
                    role="alert"
                    className="text-xs font-medium text-tone-danger-fg"
                  >
                    {fieldErrors.consentType}
                  </p>
                )}
              </div>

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
          </div>
        </motion.div>
      </div>
    </main>
  );
}
