import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  getSession: vi.fn(),
  fetch: vi.fn(),
  setSession: vi.fn(),
  writeToken: vi.fn(),
  syncSnapshot: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock('@/lib/auth-client', () => ({
  getClientSession: mocks.getSession,
  clearUserProfileCache: vi.fn(),
  writeAccessTokenCookie: mocks.writeToken,
  syncCurrentUserSnapshotCookie: mocks.syncSnapshot,
}));
vi.mock('@/lib/supabase/client', () => ({
  supabase: { auth: { setSession: mocks.setSession } },
}));
import LoginPage from './LoginPage';
describe('login redirect and errors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mocks.fetch);
    mocks.getSession.mockResolvedValue(null);
    mocks.writeToken.mockResolvedValue(true);
    mocks.setSession.mockResolvedValue({ data: { session: {} }, error: null });
    window.history.replaceState({}, '', '/giris');
  });
  it.each([
    String.raw`/\evil.com`,
    '/%5Cevil.com',
    '//evil.com',
    '/%255Cevil.com',
  ])('rejects %s for an already signed-in user', async (target) => {
    window.history.replaceState(
      {},
      '',
      `/giris?redirect=${encodeURIComponent(target)}`,
    );
    mocks.getSession.mockResolvedValue({ access_token: 'token' });
    render(<LoginPage />);
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/'));
  });
  it('gizlilik, KVKK ve çerez sayfalarına bağlantı sunar', () => {
    render(<LoginPage />);
    for (const [name, href] of [
      ['Gizlilik Politikası', '/gizlilik'],
      ['KVKK Aydınlatma Metni', '/kvkk'],
      ['Çerez Politikası', '/cerez'],
    ]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });
  it('preserves a safe local target after server-side password login', async () => {
    window.history.replaceState(
      {},
      '',
      '/giris?redirect=%2Ficerikler%3Fgrade%3D8',
    );
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ok: true,
          data: {
            session: { access_token: 'token', refresh_token: 'refresh' },
          },
        }),
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
      target: { value: 'Ada Öğrenci' },
    });
    fireEvent.change(screen.getByLabelText('Şifre'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş yap' }));
    await waitFor(() =>
      expect(mocks.push).toHaveBeenCalledWith('/icerikler?grade=8'),
    );
    expect(mocks.setSession).toHaveBeenCalledWith({
      access_token: 'token',
      refresh_token: 'refresh',
    });
  });
  it('hesap adına eklenen sınıf koduyla sunucu üzerinden giriş yapar', async () => {
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        data: { session: { access_token: 'token', refresh_token: 'refresh' } },
      }),
    });

    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
      target: { value: 'Ada Öğrenci 8-A' },
    });
    fireEvent.change(screen.getByLabelText('Şifre'), {
      target: { value: 'test-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş yap' }));

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/profil'));
    expect(mocks.fetch).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          fullName: 'Ada Öğrenci 8-A',
          password: 'test-password',
        }),
      }),
    );
  });
  it('waits for the HttpOnly session cookie before redirecting after login', async () => {
    let finishSync: (ok: boolean) => void = () => undefined;
    mocks.writeToken.mockReturnValueOnce(
      new Promise<boolean>((resolve) => {
        finishSync = resolve;
      }),
    );
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ok: true,
          data: {
            session: { access_token: 'token', refresh_token: 'refresh' },
          },
        }),
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
      target: { value: 'Ada Öğrenci' },
    });
    fireEvent.change(screen.getByLabelText('Şifre'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş yap' }));
    await waitFor(() => expect(mocks.writeToken).toHaveBeenCalledWith('token'));
    expect(mocks.push).not.toHaveBeenCalled();
    finishSync(true);
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/profil'));
  });
  it('stays on the login page with a Turkish message when the session cookie cannot be written', async () => {
    mocks.writeToken.mockResolvedValue(false);
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ok: true,
          data: {
            session: { access_token: 'token', refresh_token: 'refresh' },
          },
        }),
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
      target: { value: 'Ada Öğrenci' },
    });
    fireEvent.change(screen.getByLabelText('Şifre'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş yap' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Oturum başlatılamadı, lütfen birkaç saniye sonra tekrar deneyin.',
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Destek kodu: AUTH-SESSION',
    );
    expect(
      screen.getByRole('button', { name: 'Bağlantın yavaş, tekrar dene' }),
    ).toBeInTheDocument();
    expect(mocks.writeToken).toHaveBeenCalledTimes(2);
    expect(mocks.push).not.toHaveBeenCalled();
  });
  it('retries cookie write once automatically and continues without re-asking password', async () => {
    mocks.writeToken.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ok: true,
          data: {
            session: { access_token: 'token', refresh_token: 'refresh' },
          },
        }),
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
      target: { value: 'Ada Öğrenci' },
    });
    fireEvent.change(screen.getByLabelText('Şifre'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş yap' }));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/profil'));
    expect(mocks.writeToken).toHaveBeenCalledTimes(2);
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
  });
  it('allows manual retry of cookie write without repeating login POST and prefers latest session token', async () => {
    mocks.writeToken
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ok: true,
          data: {
            session: { access_token: 'token', refresh_token: 'refresh' },
          },
        }),
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
      target: { value: 'Ada Öğrenci' },
    });
    fireEvent.change(screen.getByLabelText('Şifre'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş yap' }));
    const retryButton = await screen.findByRole('button', {
      name: 'Bağlantın yavaş, tekrar dene',
    });
    mocks.getSession.mockResolvedValueOnce({ access_token: 'fresh-token' });
    fireEvent.click(retryButton);
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/profil'));
    expect(mocks.getSession).toHaveBeenLastCalledWith({ forceRefresh: false });
    expect(mocks.writeToken).toHaveBeenLastCalledWith('fresh-token');
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
    expect(mocks.syncSnapshot).toHaveBeenCalledTimes(1);
  });
  it('shows registered success banner and input hints for name field', () => {
    window.history.replaceState({}, '', '/giris?registered=1');
    render(<LoginPage />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Hesabın oluşturuldu. Ad soyadın ve şifrenle giriş yapabilirsin.',
    );
    const nameInput = screen.getByLabelText('Ad ve soyad');
    expect(nameInput).toHaveAttribute('autocorrect', 'off');
    expect(nameInput).toHaveAttribute('autocapitalize', 'words');
    expect(nameInput).toHaveAttribute('spellcheck', 'false');
    expect(
      screen.getByText(/Kayıtta adının sonuna sınıf eklediysen/i),
    ).toBeInTheDocument();
  });
  it('displays supportCode label from /api/auth/login error response', async () => {
    mocks.fetch.mockResolvedValue({
      ok: false,
      json: () =>
        Promise.resolve({
          error: {
            message: 'Ad soyad veya şifre hatalı.',
            supportCode: 'AUTH-CRED',
          },
        }),
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
      target: { value: 'Ada Öğrenci' },
    });
    fireEvent.change(screen.getByLabelText('Şifre'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş yap' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Ad soyad veya şifre hatalı.');
    expect(alert).toHaveTextContent('Destek kodu: AUTH-CRED');
  });
  it('does not bounce an already signed-in user when the session cookie cannot be written', async () => {
    mocks.getSession.mockResolvedValue({ access_token: 'token' });
    mocks.writeToken.mockResolvedValue(false);
    render(<LoginPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Oturum başlatılamadı, lütfen birkaç saniye sonra tekrar deneyin.',
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Destek kodu: AUTH-SESSION',
    );
    expect(
      screen.getByRole('button', { name: 'Bağlantın yavaş, tekrar dene' }),
    ).toBeInTheDocument();
    expect(mocks.writeToken).toHaveBeenCalledTimes(2);
    expect(mocks.push).not.toHaveBeenCalled();
  });
  it('hides unknown errors in Turkish', async () => {
    mocks.fetch.mockResolvedValue({
      ok: false,
      json: () =>
        Promise.resolve({
          error: { message: 'Ad soyad veya şifre hatalı.' },
        }),
    });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
      target: { value: 'Ada Öğrenci' },
    });
    fireEvent.change(screen.getByLabelText('Şifre'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş yap' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ad soyad veya şifre hatalı.',
    );
  });
});
