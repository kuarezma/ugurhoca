import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from './route';

vi.mock('@/lib/admin', () => ({
  isAdminEmail: vi.fn(),
}));

vi.mock('@/lib/auth-snapshot.server', () => ({
  getServerAccessToken: vi.fn().mockResolvedValue(null),
}));

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: vi.fn().mockResolvedValue(null),
}));

vi.mock('@/lib/logger', () => ({
  createLogger: () => ({
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  }),
}));

const mockGetUser = vi.fn();
const mockUpdateUserById = vi.fn();
const mockResetReqIs = vi.fn();
const mockResetReqEq = vi.fn();
const mockResetReqUpdate = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
  createServiceRoleClient: () => ({
    auth: {
      admin: {
        updateUserById: mockUpdateUserById,
      },
    },
    from: (table: string) => {
      if (table === 'password_reset_requests') {
        return {
          update: mockResetReqUpdate.mockReturnValue({
            eq: mockResetReqEq.mockReturnValue({
              is: mockResetReqIs.mockResolvedValue({ error: null }),
            }),
          }),
        };
      }
      return {};
    },
  }),
}));

import { isAdminEmail } from '@/lib/admin';

describe('Admin Reset Password Route (/api/admin-reset-password)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('token yoksa 401 döner', async () => {
    const req = new Request('https://ugurhoca.com/api/admin-reset-password', {
      method: 'POST',
      body: JSON.stringify({
        student_id: 'stu-1',
        new_password: 'newpassword123',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('admin olmayan kullanıcıda 403 döner', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { email: 'student@ugurhoca.local', id: 'usr-1' } },
      error: null,
    });
    vi.mocked(isAdminEmail).mockReturnValue(false);

    const req = new Request('https://ugurhoca.com/api/admin-reset-password', {
      method: 'POST',
      headers: { authorization: 'Bearer valid-token' },
      body: JSON.stringify({
        student_id: 'stu-1',
        new_password: 'newpassword123',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(403);
  });

  it('admin geçerli şifre gönderdiğinde şifreyi başarıyla sıfırlar', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { email: 'admin@ugurhoca.com', id: 'admin-1' } },
      error: null,
    });
    vi.mocked(isAdminEmail).mockReturnValue(true);
    mockUpdateUserById.mockResolvedValue({
      data: { user: { id: 'a0000000-0000-4000-8000-000000000001' } },
      error: null,
    });

    const req = new Request('https://ugurhoca.com/api/admin-reset-password', {
      method: 'POST',
      headers: { authorization: 'Bearer valid-token' },
      body: JSON.stringify({
        student_id: 'a0000000-0000-4000-8000-000000000001',
        new_password: 'newpassword123',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(mockUpdateUserById).toHaveBeenCalledWith(
      'a0000000-0000-4000-8000-000000000001',
      {
        password: 'newpassword123',
      },
    );
    expect(mockResetReqUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ resolved_at: expect.any(String) }),
    );
    expect(mockResetReqEq).toHaveBeenCalledWith(
      'student_id',
      'a0000000-0000-4000-8000-000000000001',
    );
    expect(mockResetReqIs).toHaveBeenCalledWith('resolved_at', null);
  });

  it('student_id UUID değilse 400 döner', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { email: 'admin@ugurhoca.com', id: 'admin-1' } },
      error: null,
    });
    vi.mocked(isAdminEmail).mockReturnValue(true);

    const req = new Request('https://ugurhoca.com/api/admin-reset-password', {
      method: 'POST',
      headers: { authorization: 'Bearer valid-token' },
      body: JSON.stringify({
        student_id: 'invalid-id',
        new_password: 'newpassword123',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Geçerli bir öğrenci ID giriniz.');
    expect(mockUpdateUserById).not.toHaveBeenCalled();
  });

  it('şifre 8 karakterden kısa ise 400 döner', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { email: 'admin@ugurhoca.com', id: 'admin-1' } },
      error: null,
    });
    vi.mocked(isAdminEmail).mockReturnValue(true);

    const req = new Request('https://ugurhoca.com/api/admin-reset-password', {
      method: 'POST',
      headers: { authorization: 'Bearer valid-token' },
      body: JSON.stringify({
        student_id: 'a0000000-0000-4000-8000-000000000001',
        new_password: '1234abc',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Şifre en az 8 karakter olmalı.');
    expect(mockUpdateUserById).not.toHaveBeenCalled();
  });

  it('şifre rakam veya harf içermiyorsa 400 döner', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { email: 'admin@ugurhoca.com', id: 'admin-1' } },
      error: null,
    });
    vi.mocked(isAdminEmail).mockReturnValue(true);

    const req = new Request('https://ugurhoca.com/api/admin-reset-password', {
      method: 'POST',
      headers: { authorization: 'Bearer valid-token' },
      body: JSON.stringify({
        student_id: 'a0000000-0000-4000-8000-000000000001',
        new_password: 'abcdefghij',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Şifre en az bir rakam içermeli.');
    expect(mockUpdateUserById).not.toHaveBeenCalled();
  });

  it('Supabase şifre güncelleme hatası verirse ham hata mesajı sızdırılmaz ve 500 döner', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { email: 'admin@ugurhoca.com', id: 'admin-1' } },
      error: null,
    });
    vi.mocked(isAdminEmail).mockReturnValue(true);
    mockUpdateUserById.mockResolvedValue({
      data: { user: null },
      error: {
        message: 'Database connection failed: fatal socket error',
        code: 'PGRST500',
      },
    });

    const req = new Request('https://ugurhoca.com/api/admin-reset-password', {
      method: 'POST',
      headers: { authorization: 'Bearer valid-token' },
      body: JSON.stringify({
        student_id: 'a0000000-0000-4000-8000-000000000001',
        new_password: 'newpassword123',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).not.toContain('Database connection failed');
    expect(body.error).not.toContain('socket');
    expect(body.error).toBe(
      'Şifre güncellenemedi. Lütfen daha sonra tekrar deneyin.',
    );
  });
});
