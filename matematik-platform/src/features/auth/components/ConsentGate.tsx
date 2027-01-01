'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { getClientSession } from '@/lib/auth-client';
import { LEGAL_TEXT_VERSION, type ConsentType } from '@/lib/legal';
import { Button } from '@/components/ui/Button';

type ConsentGateProps = {
  userId: string;
};

type ConsentGateStatus = 'idle' | 'checking' | 'form' | 'error';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const storageKeyFor = (userId: string) =>
  `ugurhoca:consent-accepted:${userId}:${LEGAL_TEXT_VERSION}`;

const readSessionAck = (userId: string): boolean => {
  try {
    return window.sessionStorage.getItem(storageKeyFor(userId)) === '1';
  } catch {
    return false;
  }
};

const writeSessionAck = (userId: string) => {
  try {
    window.sessionStorage.setItem(storageKeyFor(userId), '1');
  } catch {
    // Depolama kısıtlıysa yalnızca bileşen belleğinde tutulur.
  }
};

async function buildAuthHeaders(extra?: Record<string, string>) {
  const headers: Record<string, string> = { ...extra };
  try {
    const session = await getClientSession();
    if (session?.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }
  } catch {
    // Cookie üzerinden devam edilebilir.
  }
  return headers;
}

export function ConsentGate({ userId }: ConsentGateProps) {
  const [status, setStatus] = useState<ConsentGateStatus>('idle');
  const [checkAttempt, setCheckAttempt] = useState(0);
  const [retryingCheck, setRetryingCheck] = useState(false);
  const [consentType, setConsentType] = useState<'' | ConsentType>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const headingId = useId();
  const descId = useId();
  const errId = useId();

  const open = status === 'form' || status === 'error';

  useEffect(() => {
    if (!userId || readSessionAck(userId)) {
      return;
    }

    let cancelled = false;

    const checkConsent = async () => {
      if (checkAttempt === 0) {
        setStatus('checking');
      } else {
        setRetryingCheck(true);
      }

      try {
        const headers = await buildAuthHeaders();
        const res = await fetch('/api/user/consent', {
          method: 'GET',
          credentials: 'same-origin',
          headers,
        });
        if (cancelled) return;

        if (!res.ok) {
          setStatus('error');
          return;
        }

        const json = (await res.json().catch(() => null)) as {
          data?: { hasConsent?: boolean };
        } | null;

        if (cancelled) return;

        if (json?.data?.hasConsent === true) {
          writeSessionAck(userId);
          setStatus('idle');
        } else if (json?.data?.hasConsent === false) {
          setStatus('form');
        } else {
          setStatus('error');
        }
      } catch {
        if (!cancelled) {
          setStatus('error');
        }
      } finally {
        if (!cancelled) {
          setRetryingCheck(false);
        }
      }
    };

    void checkConsent();

    return () => {
      cancelled = true;
    };
  }, [checkAttempt, userId]);

  useEffect(() => {
    if (!open) return;

    const dialogEl = dialogRef.current;
    if (!dialogEl) return;

    if (!previousFocusRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    }

    if (!dialogEl.contains(document.activeElement)) {
      const focusables = Array.from(
        dialogEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      (focusables[0] ?? dialogEl).focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusables = Array.from(
        dialogEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusables.length === 0) {
        event.preventDefault();
        dialogEl.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (
          active === first ||
          active === dialogEl ||
          !dialogEl.contains(active)
        ) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialogEl.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, status]);

  useEffect(() => {
    if (open) return;
    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    if (prev?.isConnected) {
      prev.focus();
    }
  }, [open]);

  const handleRetryCheck = useCallback(() => {
    if (retryingCheck) return;
    setCheckAttempt((prev) => prev + 1);
  }, [retryingCheck]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      setError('');

      if (consentType !== 'parental_ack' && consentType !== 'adult_ack') {
        setError('Devam etmek için yaş ve bilgilendirme seçeneğini işaretle.');
        return;
      }

      setSubmitting(true);
      try {
        const headers = await buildAuthHeaders({
          'Content-Type': 'application/json',
        });
        const res = await fetch('/api/user/consent', {
          method: 'POST',
          credentials: 'same-origin',
          headers,
          body: JSON.stringify({ consentType }),
        });

        const json = (await res.json().catch(() => null)) as {
          error?: { message?: string } | string;
        } | null;

        if (!res.ok) {
          const errMsg =
            typeof json?.error === 'string'
              ? json.error
              : json?.error?.message;
          setError(
            errMsg || 'Beyanın kaydedilemedi. Lütfen tekrar dene.',
          );
          return;
        }

        writeSessionAck(userId);
        setStatus('idle');
      } catch {
        setError(
          'Bağlantı hatası nedeniyle beyanın kaydedilemedi. Lütfen tekrar dene.',
        );
      } finally {
        setSubmitting(false);
      }
    },
    [consentType, submitting, userId],
  );

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      aria-describedby={descId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm focus:outline-none dark:bg-slate-950/75"
    >
      <div className="w-full max-w-md rounded-3xl border border-border-default bg-surface-1 p-6 text-primary shadow-2xl sm:p-7">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-bg text-accent-fg">
            {status === 'error' ? (
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <h2 id={headingId} className="font-display text-xl font-bold text-primary">
            Aydınlatma ve Yaş Beyanı
          </h2>
        </div>

        <p id={descId} className="text-sm leading-relaxed text-secondary">
          Devam etmeden önce{' '}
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

        {status === 'error' ? (
          <div className="mt-5 space-y-4">
            <p
              role="alert"
              className="rounded-xl border border-tone-warn-border bg-tone-warn-bg px-3 py-2.5 text-sm font-medium text-tone-warn-fg"
            >
              Onay durumunu doğrulayamadık. Lütfen tekrar dene.
            </p>
            <Button
              type="button"
              variant="action"
              size="md"
              fullWidth
              loading={retryingCheck}
              disabled={retryingCheck}
              onClick={handleRetryCheck}
            >
              Tekrar dene
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <fieldset
              aria-invalid={error && !consentType ? true : undefined}
              aria-describedby={error ? errId : undefined}
              className="space-y-2.5"
            >
              <legend className="sr-only">Yaş ve bilgilendirme beyanı</legend>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-2 p-3 text-sm leading-snug text-primary transition-colors hover:bg-surface-3">
                <input
                  type="radio"
                  name="consent-gate-type"
                  value="parental_ack"
                  checked={consentType === 'parental_ack'}
                  onChange={() => {
                    setConsentType('parental_ack');
                    setError('');
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--action-primary-bg)]"
                />
                <span>
                  18 yaşından küçüğüm; velim bilgilendirildi ve kayıt olmama onay
                  verdi
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-2 p-3 text-sm leading-snug text-primary transition-colors hover:bg-surface-3">
                <input
                  type="radio"
                  name="consent-gate-type"
                  value="adult_ack"
                  checked={consentType === 'adult_ack'}
                  onChange={() => {
                    setConsentType('adult_ack');
                    setError('');
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--action-primary-bg)]"
                />
                <span>18 yaşından büyüğüm; aydınlatma metnini inceledim</span>
              </label>
            </fieldset>

            {error && (
              <p
                id={errId}
                role="alert"
                className="rounded-xl border border-tone-danger-border bg-tone-danger-bg px-3 py-2 text-xs font-medium text-tone-danger-fg"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="action"
              size="md"
              fullWidth
              loading={submitting}
              disabled={submitting}
            >
              Onayla ve devam et
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ConsentGate;
