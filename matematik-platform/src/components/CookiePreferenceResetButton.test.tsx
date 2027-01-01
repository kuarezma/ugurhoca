import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import CookieBanner, {
  COOKIE_CONSENT_CHANGE_EVENT,
  COOKIE_CONSENT_STORAGE_KEY,
} from './CookieBanner';
import { CookiePreferenceResetButton } from './CookiePreferenceResetButton';

afterEach(() => localStorage.clear());

it.each([
  ['accepted', 'Kabul edildi'],
  ['rejected', 'Sadece zorunlu'],
])('shows %s and reopens the banner immediately when reset', (value, label) => {
  localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, value);
  const listener = vi.fn();
  window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, listener, {
    once: true,
  });
  render(
    <>
      <CookiePreferenceResetButton />
      <CookieBanner />
    </>,
  );

  expect(screen.getByText(label)).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  fireEvent.click(
    screen.getByRole('button', { name: 'Çerez tercihimi değiştir' }),
  );

  expect(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBeNull();
  expect(listener).toHaveBeenCalledWith(
    expect.objectContaining({ detail: null }),
  );
  expect(screen.getByText('Henüz seçilmedi')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(
    'Çerez tercihiniz sıfırlandı',
  );
  expect(screen.getByRole('dialog')).toBeInTheDocument();
});
