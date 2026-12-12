import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  signUp: vi.fn(),
  upsert: vi.fn(),
  from: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/lib/auth-client', () => ({
  clearUserProfileCache: vi.fn(),
  writeAccessTokenCookie: vi.fn(),
  syncCurrentUserSnapshotCookie: vi.fn(),
}));
vi.mock('@/components/ConfettiBurst', () => ({ fireConfetti: vi.fn() }));
vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: mocks.from,
    auth: { signUp: mocks.signUp },
  },
}));
import RegisterPage from './RegisterPage';
const submitRegister = (grade = '8') => {
  fireEvent.change(screen.getByLabelText('Ad ve soyad'), {
    target: { value: 'Ada Öğrenci' },
  });
  fireEvent.change(screen.getByLabelText('Sınıf düzeyi'), {
    target: { value: grade },
  });
  fireEvent.change(screen.getByLabelText('Şifre'), {
    target: { value: 'password123' },
  });
  fireEvent.change(screen.getByLabelText('Şifre (tekrar)'), {
    target: { value: 'password123' },
  });
  fireEvent.submit(screen.getByLabelText('Ad ve soyad').closest('form')!);
};
describe('register user errors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mocks.fetch);
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: { existsReason: null } }),
    });
    mocks.from.mockReturnValue({ upsert: mocks.upsert });
    mocks.upsert.mockResolvedValue({ error: null });
  });
  it('gizlilik, KVKK ve çerez sayfalarına bağlantı sunar', () => {
    render(<RegisterPage />);
    for (const [name, href] of [
      ['Gizlilik Politikası', '/gizlilik'],
      ['KVKK Aydınlatma Metni', '/kvkk'],
      ['Çerez Politikası', '/cerez'],
    ]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });
  it('does not expose an English signup error', async () => {
    mocks.signUp.mockResolvedValue({
      error: {
        code: 'over_request_rate_limit',
        message: 'Rate limit exceeded',
      },
    });
    render(<RegisterPage />);
    submitRegister();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Çok fazla deneme yapıldı.',
    );
  });
  it('Mezun kaydında metadata ve integer profil kolonuna 0 yazar', async () => {
    mocks.signUp.mockResolvedValue({
      data: { user: { id: 'graduate' }, session: null },
      error: null,
    });
    render(<RegisterPage />);
    submitRegister('Mezun');
    await waitFor(() =>
      expect(mocks.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ grade: 0, id: 'graduate' }),
        { onConflict: 'id', ignoreDuplicates: true },
      ),
    );
    expect(mocks.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        options: { data: { name: 'Ada Öğrenci', grade: 0 } },
      }),
    );
  });
});
