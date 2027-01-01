'use client';

import { useEffect, useState } from 'react';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  type CookieConsentValue,
  dispatchCookieConsentChange,
  readCookieConsent,
  subscribeToCookieConsent,
} from './CookieBanner';

const labels = {
  accepted: 'Kabul edildi',
  rejected: 'Sadece zorunlu',
};

export function CookiePreferenceResetButton() {
  const [consent, setConsent] = useState<CookieConsentValue | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToCookieConsent((value) => {
      setConsent(value);
      setMessage('');
    });
    setConsent(readCookieConsent());
    return unsubscribe;
  }, []);

  function reset() {
    try {
      window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
      dispatchCookieConsentChange(null);
      setMessage(
        'Çerez tercihiniz sıfırlandı. Yeni tercihinizi seçebilirsiniz.',
      );
    } catch {
      setMessage('Çerez tercihiniz sıfırlanamadı.');
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-secondary">
        Mevcut tercih:{' '}
        <strong className="text-primary">
          {consent ? labels[consent] : 'Henüz seçilmedi'}
        </strong>
      </p>
      <button
        type="button"
        onClick={reset}
        className="min-h-11 rounded-xl border border-border-default bg-surface-2 px-4 py-2 text-sm font-semibold text-primary hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-accent-fg"
      >
        Çerez tercihimi değiştir
      </button>
      <p role="status" className="text-sm text-secondary empty:hidden">
        {message}
      </p>
    </div>
  );
}
