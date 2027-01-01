import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  getClientSession: vi.fn(),
  fetch: vi.fn(),
}));

vi.mock('@/lib/auth-client', () => ({
  getClientSession: mocks.getClientSession,
}));

import { LEGAL_TEXT_VERSION } from '@/lib/legal';
import { ConsentGate } from './ConsentGate';

const consentKeyFor = (userId: string) =>
  `ugurhoca:consent-accepted:${userId}:${LEGAL_TEXT_VERSION}`;

describe('ConsentGate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    vi.stubGlobal('fetch', mocks.fetch);
    mocks.getClientSession.mockResolvedValue({ access_token: 'tok-1' });
  });

  it('onay varsa pencereyi açmaz ve sürümlü sessionStorage işaretini yazar', async () => {
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, data: { hasConsent: true } }),
    });

    render(<ConsentGate userId="u1" />);

    await waitFor(() =>
      expect(window.sessionStorage.getItem(consentKeyFor('u1'))).toBe('1'),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('sürümlü sessionStorage işareti varsa tekrar sorgu atmaz', () => {
    window.sessionStorage.setItem(consentKeyFor('u1'), '1');
    render(<ConsentGate userId="u1" />);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('eski sürüm veya sürümsüz anahtar varsa yeniden sorgu atar', async () => {
    window.sessionStorage.setItem('ugurhoca:consent-ack:u1', '1');
    window.sessionStorage.setItem(
      'ugurhoca:consent-accepted:u1:2025-01-01',
      '1',
    );
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true, data: { hasConsent: true } }),
    });

    render(<ConsentGate userId="u1" />);

    await waitFor(() =>
      expect(mocks.fetch).toHaveBeenCalledWith(
        '/api/user/consent',
        expect.objectContaining({ method: 'GET' }),
      ),
    );
    await waitFor(() =>
      expect(window.sessionStorage.getItem(consentKeyFor('u1'))).toBe('1'),
    );
  });

  it('GET hatasında fail-closed davranır ve Tekrar dene ile yeniden sorgular', async () => {
    mocks.fetch
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { hasConsent: true } }),
      });

    render(<ConsentGate userId="u-err" />);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Onay durumunu doğrulayamadık. Lütfen tekrar dene.',
    );
    expect(window.sessionStorage.getItem(consentKeyFor('u-err'))).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }));
    await waitFor(() => expect(mocks.fetch).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Onay durumunu doğrulayamadık. Lütfen tekrar dene.',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(mocks.fetch).toHaveBeenCalledTimes(3);
    expect(window.sessionStorage.getItem(consentKeyFor('u-err'))).toBe('1');
  });

  it('modal açıldığında odağı içine taşır ve Tab/Shift+Tab ile odağı hapseder', async () => {
    mocks.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ ok: true, data: { hasConsent: false } }),
    });

    render(
      <div>
        <button type="button">Dışarıdaki düğme</button>
        <ConsentGate userId="u-focus" />
      </div>,
    );

    const outerButton = screen.getByRole('button', {
      name: 'Dışarıdaki düğme',
    });
    outerButton.focus();

    const dialog = await screen.findByRole('dialog');
    const firstLink = screen.getByRole('link', {
      name: 'KVKK Aydınlatma Metni',
    });
    const submitButton = screen.getByRole('button', {
      name: 'Onayla ve devam et',
    });

    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    );
    expect(document.activeElement).toBe(firstLink);

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(submitButton);

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(firstLink);
  });

  it('onay yoksa modalı açar, seçim ister ve POST sonrası kapanır', async () => {
    mocks.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { hasConsent: false } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { hasConsent: true } }),
      });

    render(<ConsentGate userId="u2" />);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'KVKK Aydınlatma Metni' }),
    ).toHaveAttribute('href', '/kvkk');
    expect(
      screen.getByRole('link', { name: 'Gizlilik Politikası' }),
    ).toHaveAttribute('href', '/gizlilik');
    expect(
      screen.getByRole('link', { name: 'Çerez Politikası' }),
    ).toHaveAttribute('href', '/cerez');

    fireEvent.click(screen.getByRole('button', { name: 'Onayla ve devam et' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Devam etmek için yaş ve bilgilendirme seçeneğini işaretle.',
    );

    fireEvent.click(
      screen.getByRole('radio', {
        name: /18 yaşından küçüğüm; velim bilgilendirildi/i,
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Onayla ve devam et' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(mocks.fetch).toHaveBeenLastCalledWith(
      '/api/user/consent',
      expect.objectContaining({
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer tok-1',
        },
        body: JSON.stringify({ consentType: 'parental_ack' }),
      }),
    );
    expect(window.sessionStorage.getItem(consentKeyFor('u2'))).toBe('1');
  });

  it('POST hatasında hata mesajı gösterir ve tekrar denemeye izin verir', async () => {
    mocks.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { hasConsent: false } }),
      })
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { hasConsent: true } }),
      });

    render(<ConsentGate userId="u3" />);
    await screen.findByRole('dialog');

    fireEvent.click(
      screen.getByRole('radio', {
        name: /18 yaşından büyüğüm; aydınlatma metnini inceledim/i,
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Onayla ve devam et' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Bağlantı hatası nedeniyle beyanın kaydedilemedi. Lütfen tekrar dene.',
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Onayla ve devam et' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });
});
