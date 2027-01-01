'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import styles from './CookieBanner.module.css';

export const COOKIE_CONSENT_STORAGE_KEY = 'ugurhoca:cookie-consent';
export const COOKIE_CONSENT_CHANGE_EVENT = 'ugurhoca:cookie-consent-change';
// onAnimationEnd hiç gelmezse (arka plan sekmesi, reduced-motion) banner yine de kapanır.
const EXIT_FALLBACK_MS = 500;

export type CookieConsentValue = 'accepted' | 'rejected';

function readStoredConsent(): CookieConsentValue | null {
  const stored = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
  return stored === 'accepted' || stored === 'rejected' ? stored : null;
}

export function readCookieConsent(): CookieConsentValue | null {
  if (typeof window === 'undefined') return null;
  try {
    return readStoredConsent();
  } catch {
    return null;
  }
}

export function dispatchCookieConsentChange(value: CookieConsentValue | null) {
  window.dispatchEvent(
    new CustomEvent(COOKIE_CONSENT_CHANGE_EVENT, { detail: value }),
  );
}

export function subscribeToCookieConsent(
  onChange: (value: CookieConsentValue | null) => void,
) {
  const onLocalChange = (event: Event) => {
    onChange((event as CustomEvent<CookieConsentValue | null>).detail);
  };
  const onStorage = (event: StorageEvent) => {
    if (event.storageArea !== null && event.storageArea !== window.localStorage)
      return;
    if (event.key === COOKIE_CONSENT_STORAGE_KEY || event.key === null) {
      onChange(readCookieConsent());
    }
  };

  window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, onLocalChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, onLocalChange);
    window.removeEventListener('storage', onStorage);
  };
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    try {
      if (readStoredConsent() === null) {
        timer = window.setTimeout(() => setVisible(true), 1200);
      }
    } catch {
      setVisible(true);
    }

    const unsubscribe = subscribeToCookieConsent((value) => {
      window.clearTimeout(timer);
      if (value === null) {
        setExiting(false);
        setVisible(true);
      } else if (
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ) {
        setVisible(false);
      } else {
        setExiting(true);
      }
    });

    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!exiting) return;
    const t = window.setTimeout(() => {
      setVisible(false);
      setExiting(false);
    }, EXIT_FALLBACK_MS);
    return () => window.clearTimeout(t);
  }, [exiting]);

  const persist = (value: CookieConsentValue) => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, value);
      dispatchCookieConsentChange(value);
      return;
    } catch {
      // storage may be disabled
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setVisible(false);
      return;
    }
    setExiting(true);
  };

  return (
    <>
      {visible ? (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Çerez tercihleri"
          onAnimationEnd={(event) => {
            if (exiting && event.target === event.currentTarget) {
              setVisible(false);
              setExiting(false);
            }
          }}
          className={`${exiting ? styles.exit : styles.enter} fixed inset-x-3 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-[1000] md:inset-x-auto md:right-24 md:bottom-4 md:max-w-md`}
        >
          <div className="relative max-h-[60dvh] overflow-y-auto rounded-2xl border border-border-default bg-surface-1 p-3 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold leading-none text-primary">
                Çerez tercihleri
              </h2>
              <button
                type="button"
                onClick={() => persist('rejected')}
                aria-label="Çerez bildirimini kapat"
                className="-my-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-secondary transition hover:bg-surface-2 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1 text-sm leading-[1.25] text-secondary">
              Zorunlu çerezlerle oturum ve tercihlerini koruyoruz. İzin verirsen
              herkese açık sayfalarda anonim hız ölçümü (Vercel Speed Insights)
              de yapılır. Ayrıntılar için{' '}
              <Link
                href="/cerez"
                className="text-accent-fg underline underline-offset-2 hover:text-primary"
              >
                Çerez Politikası
              </Link>
              ’nı inceleyebilirsin.
            </p>

            <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,9em),1fr))] gap-2 text-sm">
              <button
                type="button"
                onClick={() => persist('rejected')}
                className="min-h-[44px] rounded-xl border border-border-default bg-surface-2 px-2 py-1.5 font-semibold text-primary transition hover:bg-surface-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg"
              >
                Sadece zorunlu
              </button>
              <button
                type="button"
                onClick={() => persist('accepted')}
                className="min-h-[44px] rounded-xl border border-action-primary-bg bg-action-primary-bg px-2 py-1.5 font-semibold text-action-primary-fg transition hover:bg-action-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg"
              >
                Tümünü kabul et
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
