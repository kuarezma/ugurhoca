import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  push: vi.fn(),
  setSession: vi.fn(),
  clearCache: vi.fn(),
  writeCookie: vi.fn(),
  syncSnapshot: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock('@/lib/auth-client', () => ({
  clearUserProfileCache: mocks.clearCache,
  writeAccessTokenCookie: mocks.writeCookie,
  syncCurrentUserSnapshotCookie: mocks.syncSnapshot,
}));
vi.mock('@/components/ConfettiBurst', () => ({ fireConfetti: vi.fn() }));
vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: { setSession: mocks.setSession },
  },
}));

import RegisterPage from './RegisterPage';

const fillRegisterForm = ({
  grade = '8',
  password = 'Password1',
  confirmPassword = password,
  consent,
}: {
  grade?: string;
  password?: string;
  confirmPassword?: string;
  consent?: 'parental_ack' | 'adult_ack';
} = {}) => {
  fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
    target: { value: 'Ada Öğrenci' },
  });
  fireEvent.change(screen.getByLabelText('Sınıf düzeyi'), {
    target: { value: grade },
  });
  fireEvent.change(screen.getByLabelText('Şifre'), {
    target: { value: password },
  });
  fireEvent.change(screen.getByLabelText('Şifre (tekrar)'), {
    target: { value: confirmPassword },
  });
  if (consent === 'parental_ack') {
    fireEvent.click(
      screen.getByRole('radio', {
        name: /18 yaşından küçüğüm; velim bilgilendirildi/i,
      }),
    );
  } else if (consent === 'adult_ack') {
    fireEvent.click(
      screen.getByRole('radio', {
        name: /18 yaşından büyüğüm; aydınlatma metnini inceledim/i,
      }),
    );
  }
  fireEvent.submit(screen.getByLabelText('Ad ve soyad').closest('form')!);
};

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mocks.fetch);
    mocks.setSession.mockResolvedValue({ data: { session: {} }, error: null });
    mocks.writeCookie.mockResolvedValue(true);
    mocks.syncSnapshot.mockResolvedValue(undefined);
  });

  it('gizlilik, KVKK ve çerez bağlantıları sunar ve örtük kabul cümlesi içermez', () => {
    render(<RegisterPage />);
    for (const [name, href] of [
      ['Gizlilik Politikası', '/gizlilik'],
      ['KVKK Aydınlatma Metni', '/kvkk'],
      ['Çerez Politikası', '/cerez'],
    ]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
    expect(screen.queryByText(/kabul etmiş olursun/i)).not.toBeInTheDocument();

    const nameInput = screen.getByLabelText('Ad ve soyad');
    expect(nameInput).toHaveAttribute('autocorrect', 'off');
    expect(nameInput).toHaveAttribute('autocapitalize', 'words');
    expect(nameInput).toHaveAttribute('spellcheck', 'false');
  });

  it('yaş/bilgilendirme seçimi olmadan gönderimi engeller', async () => {
    render(<RegisterPage />);
    fillRegisterForm();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Devam etmek için yaş ve bilgilendirme seçeneğini işaretle.',
    );
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('güçlü şifre politikasını (en az 8 karakter, harf ve rakam) zorunlu tutar', async () => {
    render(<RegisterPage />);
    fillRegisterForm({ password: 'abcdefg', consent: 'parental_ack' });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Şifre en az 8 karakter olmalı.',
    );
    expect(mocks.fetch).not.toHaveBeenCalled();

    fillRegisterForm({ password: 'abcdefgh', consent: 'parental_ack' });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Şifre en az bir rakam içermeli.',
    );
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('Mezun kaydını grade=0 ve consentType ile /api/auth/register ucuna gönderir', async () => {
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ok: true,
          data: {
            registered: true,
            requiresLogin: true,
            redirectTo: '/giris?registered=1',
          },
        }),
    });

    render(<RegisterPage />);
    fillRegisterForm({ grade: 'Mezun', consent: 'adult_ack' });

    await waitFor(() =>
      expect(mocks.fetch).toHaveBeenCalledWith(
        '/api/auth/register',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            fullName: 'Ada Öğrenci',
            grade: 0,
            password: 'Password1',
            consentType: 'adult_ack',
          }),
        }),
      ),
    );
    await waitFor(() =>
      expect(mocks.push).toHaveBeenCalledWith('/giris?registered=1'),
    );
  });

  it('oturum döndüğünde setSession ve çerez eşitlemesinden sonra başarı ekranını gösterir', async () => {
    const order: string[] = [];
    mocks.setSession.mockImplementation(async () => {
      order.push('setSession');
      return { data: { session: {} }, error: null };
    });
    mocks.writeCookie.mockImplementation(async () => {
      order.push('writeCookie');
      return true;
    });
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ok: true,
          data: {
            session: { access_token: 'acc-1', refresh_token: 'ref-1' },
          },
        }),
    });

    render(<RegisterPage />);
    fillRegisterForm({ consent: 'parental_ack' });

    await waitFor(() =>
      expect(screen.getByText('Harika!')).toBeInTheDocument(),
    );
    expect(order).toEqual(['setSession', 'writeCookie']);
    expect(mocks.clearCache).toHaveBeenCalledTimes(1);
    expect(mocks.syncSnapshot).toHaveBeenCalledTimes(1);
  });

  it('çerez yazılamazsa kullanıcıyı /giris?registered=1 sayfasına yönlendirir', async () => {
    mocks.writeCookie.mockResolvedValue(false);
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ok: true,
          data: {
            session: { access_token: 'acc-1', refresh_token: 'ref-1' },
          },
        }),
    });

    render(<RegisterPage />);
    fillRegisterForm({ consent: 'parental_ack' });

    await waitFor(() =>
      expect(mocks.push).toHaveBeenCalledWith('/giris?registered=1'),
    );
    expect(screen.queryByText('Harika!')).not.toBeInTheDocument();
  });

  it('sunucu hata mesajını Türkçe olarak gösterir', async () => {
    mocks.fetch.mockResolvedValue({
      ok: false,
      json: () =>
        Promise.resolve({
          error: { message: 'Bu ad soyad ile zaten hesap var.' },
        }),
    });

    render(<RegisterPage />);
    fillRegisterForm({ consent: 'parental_ack' });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Bu ad soyad ile zaten hesap var.',
    );
  });
});
