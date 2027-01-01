import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AdminAuthDiagnosticsPanel } from './AdminAuthDiagnosticsPanel';

vi.mock('@/lib/auth-client', () => ({
  getClientSession: vi
    .fn()
    .mockResolvedValue({ access_token: 'admin-test-token' }),
}));

afterEach(() => vi.unstubAllGlobals());

const emptyData = { pendingResetRequests: [], authEventCounts: [] };
const data = {
  pendingResetRequests: [
    {
      id: 'request-1',
      student_id: 'student-1',
      created_at: '2026-12-28T12:30:00Z',
      student: {
        name: 'Deneme Öğrencisi',
        grade: 7,
        email: 'student@example.invalid',
      },
    },
  ],
  authEventCounts: [{ day: '2026-12-28', stage: 'login_no_match', count: 3 }],
};

const headers = { Authorization: 'Bearer admin-test-token' };

it('yetkili isteği yapar, boş durumları gösterir ve yeniler', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ data: emptyData }))
    .mockResolvedValueOnce(Response.json({ data }));
  vi.stubGlobal('fetch', fetchMock);
  render(<AdminAuthDiagnosticsPanel />);

  expect(
    await screen.findByText('Bekleyen şifre sıfırlama talebi yok'),
  ).toBeInTheDocument();
  expect(
    screen.getByText('Son 14 günde kayıtlı teşhis verisi yok.'),
  ).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/admin/auth-diagnostics',
    expect.objectContaining({ credentials: 'same-origin', headers }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Yenile' }));
  expect(await screen.findByText('Deneme Öğrencisi')).toBeInTheDocument();
  expect(screen.getByText('7. Sınıf')).toBeInTheDocument();
  expect(screen.getByText(/15:30/)).toBeInTheDocument();
  const table = screen.getByRole('table');
  expect(within(table).getByText('2026-12-28')).toBeInTheDocument();
  expect(
    within(table).getByText(/Girişte hesap bulunamadı/),
  ).toBeInTheDocument();
  expect(within(table).getByRole('cell', { name: '3' })).toBeInTheDocument();
  expect(screen.queryByText('student@example.invalid')).not.toBeInTheDocument();
});

it('şifreyi doğrular, başarısız talebi korur ve başarılı talebi düşürür', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ data }))
    .mockResolvedValueOnce(Response.json({ error: 'failed' }, { status: 500 }))
    .mockResolvedValueOnce(Response.json({ success: true }));
  vi.stubGlobal('fetch', fetchMock);
  render(<AdminAuthDiagnosticsPanel />);

  fireEvent.click(await screen.findByRole('button', { name: 'Şifre Sıfırla' }));
  const password = screen.getByLabelText('Yeni şifre');
  const submit = screen.getByRole('button', { name: 'Şifreyi Güncelle' });
  fireEvent.change(password, { target: { value: '12345678' } });
  fireEvent.click(submit);
  expect(screen.getByRole('alert')).toHaveTextContent('en az bir harf');
  expect(fetchMock).toHaveBeenCalledTimes(1);

  fireEvent.change(password, { target: { value: 'Örnek1234' } });
  fireEvent.click(submit);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Şifre güncellenemedi.',
  );
  expect(screen.getByText('Deneme Öğrencisi')).toBeInTheDocument();

  fireEvent.click(submit);
  expect(
    await screen.findByText('Öğrenci şifresi başarıyla güncellendi.'),
  ).toBeInTheDocument();
  expect(
    screen.getByText('Bekleyen şifre sıfırlama talebi yok'),
  ).toBeInTheDocument();
  expect(screen.queryByText('Deneme Öğrencisi')).not.toBeInTheDocument();
  expect(fetchMock).toHaveBeenLastCalledWith('/api/admin-reset-password', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      student_id: 'student-1',
      new_password: 'Örnek1234',
    }),
  });
});
