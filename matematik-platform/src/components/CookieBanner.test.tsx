import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CookieBanner, {
  COOKIE_CONSENT_CHANGE_EVENT,
  dispatchCookieConsentChange,
} from './CookieBanner';

const storageKey = 'ugurhoca:cookie-consent';

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('CookieBanner', () => {
  it.each([
    ['Tümünü kabul et', 'accepted'],
    ['Sadece zorunlu', 'rejected'],
    ['Çerez bildirimini kapat', 'rejected'],
  ])(
    'persists %s and keeps the banner until its exit animation finishes',
    (button, consent) => {
      render(<CookieBanner />);
      act(() => {
        vi.advanceTimersByTime(1199);
      });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(1);
      });
      const dialog = screen.getByRole('dialog');
      const listener = vi.fn();
      window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, listener, {
        once: true,
      });
      fireEvent.click(screen.getByRole('button', { name: button }));
      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({ detail: consent }),
      );
      expect(localStorage.getItem(storageKey)).toBe(consent);
      expect(dialog).toBeInTheDocument();
      fireEvent.animationEnd(dialog.querySelector('button')!);
      expect(dialog).toBeInTheDocument();
      fireEvent.animationEnd(dialog);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    },
  );

  it('KVKK açık rıza metnini ve çerez politikası bağlantısını gösterir, iki karara da 44 px dokunma hedefi verir', () => {
    render(<CookieBanner />);
    act(() => {
      vi.advanceTimersByTime(1200);
    });

    const dialog = screen.getByRole('dialog', { name: 'Çerez tercihleri' });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(
      'Zorunlu çerezlerle oturum ve tercihlerini koruyoruz. İzin verirsen herkese açık sayfalarda anonim hız ölçümü (Vercel Speed Insights) de yapılır. Ayrıntılar için Çerez Politikası’nı inceleyebilirsin.',
    );
    expect(
      screen.getByRole('link', { name: 'Çerez Politikası' }),
    ).toHaveAttribute('href', '/cerez');
    for (const name of ['Sadece zorunlu', 'Tümünü kabul et']) {
      expect(screen.getByRole('button', { name })).toHaveClass('min-h-[44px]');
    }
  });

  it.each(['accepted', 'rejected'])(
    'does not show for stored %s consent',
    (consent) => {
      localStorage.setItem(storageKey, consent);
      render(<CookieBanner />);
      act(() => {
        vi.advanceTimersByTime(1200);
      });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    },
  );

  it('still closes when storage is disabled', () => {
    vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new Error('disabled');
    });
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('disabled');
    });
    render(<CookieBanner />);
    const dialog = screen.getByRole('dialog');
    fireEvent.click(screen.getByRole('button', { name: 'Sadece zorunlu' }));
    fireEvent.animationEnd(dialog);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('reopens immediately on reset during the exit animation', () => {
    render(<CookieBanner />);
    act(() => vi.advanceTimersByTime(1200));
    fireEvent.click(screen.getByRole('button', { name: 'Tümünü kabul et' }));
    act(() => {
      localStorage.removeItem(storageKey);
      dispatchCookieConsentChange(null);
    });
    fireEvent.animationEnd(screen.getByRole('dialog'));
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('cancels its delayed entry on unmount', () => {
    const { unmount } = render(<CookieBanner />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
