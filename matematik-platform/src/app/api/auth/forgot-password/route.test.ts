import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockLogWarn = vi.hoisted(() => vi.fn());

vi.mock('@/lib/logger', () => ({
  createLogger: () => ({
    info: vi.fn(),
    error: vi.fn(),
    warn: mockLogWarn,
  }),
}));

const mockEnforceRateLimit = vi.fn().mockResolvedValue(null);

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: (...args: unknown[]) => mockEnforceRateLimit(...args),
  getClientIp: () => '203.0.113.42',
}));

const mockSendEmailNotification = vi.fn();

vi.mock('@/lib/email', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/email')>();
  return {
    ...actual,
    sendEmailNotification: (...args: unknown[]) =>
      mockSendEmailNotification(...args),
  };
});

const mockResetPasswordForEmail = vi.fn();
const mockProfilesMaybeSingle = vi.fn();
const mockResetReqInsert = vi.fn();
const mockRpc = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: () => ({
    from: (table: string) => {
      if (table === 'profiles') {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: mockProfilesMaybeSingle,
            }),
          }),
        };
      }
      if (table === 'password_reset_requests') {
        return {
          insert: mockResetReqInsert,
        };
      }
      return {};
    },
    rpc: mockRpc,
    auth: {
      resetPasswordForEmail: mockResetPasswordForEmail,
    },
  }),
}));

import { POST } from './route';
import { DEFAULT_FROM_ADDRESS } from '@/lib/email';

describe('POST /api/auth/forgot-password', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('AUTH_HMAC_SECRET', 'test-hmac-secret');
    mockEnforceRateLimit.mockResolvedValue(null);
    mockResetReqInsert.mockResolvedValue({ error: null });
    mockSendEmailNotification.mockResolvedValue({ delivered: true });
    mockRpc.mockImplementation(async (fn: string) => {
      if (fn === 'increment_auth_event_count') {
        return { error: null };
      }
      return { data: [], error: null };
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('rate limit aşıldığında rate limit yanıtı döner', async () => {
    const rateLimitResponse = new Response(
      JSON.stringify({ error: 'Çok fazla istek.' }),
      { status: 429, headers: { 'content-type': 'application/json' } },
    );
    mockEnforceRateLimit.mockResolvedValueOnce(rateLimitResponse);

    const req = new Request('http://localhost/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'test@example.com' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(429);
  });

  it('IP için 30/dk ve kanonik HMAC ad kovası için 3/15dk hız sınırı uygular', async () => {
    await POST(
      new Request('http://localhost/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ identifier: 'Şükrü! Demir' }),
      }),
    );

    expect(mockEnforceRateLimit).toHaveBeenNthCalledWith(
      1,
      'forgot-password',
      '203.0.113.42',
      expect.objectContaining({
        limit: 30,
        windowSeconds: 60,
        failClosed: true,
      }),
    );
    expect(mockEnforceRateLimit).toHaveBeenNthCalledWith(
      2,
      'forgot-password-name',
      expect.stringMatching(/^[a-f0-9]{64}$/),
      expect.objectContaining({
        limit: 3,
        windowSeconds: 900,
        failClosed: true,
      }),
    );
  });

  it('geçersiz gövde için 400 döner', async () => {
    const req = new Request('http://localhost/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier: '' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('resetPasswordForEmail hata döndüğünde iç hata mesajını sızdırmaz ve jenerik 500 döner', async () => {
    mockProfilesMaybeSingle.mockResolvedValueOnce({
      data: {
        id: 'student-uuid',
        name: 'Ali Yılmaz',
        email: 'ali@example.com',
      },
      error: null,
    });

    mockResetPasswordForEmail.mockResolvedValueOnce({
      error: { message: 'SMTP internal secret error' },
    });

    const req = new Request('http://localhost/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'ali@example.com' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(500);

    const data = await res.json();
    expect(data.error).not.toContain('SMTP internal secret error');
    expect(data.error).toBe(
      'Şifre sıfırlama bağlantısı gönderilemedi. Lütfen daha sonra tekrar deneyin.',
    );
  });

  it('başarılı e-posta sıfırlamada jenerik başarı mesajı döner', async () => {
    mockProfilesMaybeSingle.mockResolvedValueOnce({
      data: {
        id: 'student-uuid',
        name: 'Ali Yılmaz',
        email: 'ali@example.com',
      },
      error: null,
    });

    mockResetPasswordForEmail.mockResolvedValueOnce({
      error: null,
    });

    const req = new Request('http://localhost/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'ali@example.com' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.message).toContain('Talebiniz alındı');
  });

  it('K-1234 öğrencisinde e-posta teslim edilemese bile DB talebini kaydeder ve uyarı loglar', async () => {
    mockRpc.mockImplementationOnce(async () => ({
      data: [
        {
          id: 'legacy-stu-id',
          email: 'ali_kaya_k1234@ugurhoca.local',
          name: 'Ali Kaya K-1234',
          name_normalized: 'ali kaya k-1234',
          match_kind: 'legacy_code',
        },
      ],
      error: null,
    }));
    mockSendEmailNotification.mockResolvedValueOnce({
      delivered: false,
      error: 'Resend 500',
    });

    const res = await POST(
      new Request('http://localhost/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ identifier: 'Ali Kaya' }),
      }),
    );

    expect(res.status).toBe(200);
    expect(mockResetReqInsert).toHaveBeenCalledWith({
      student_id: 'legacy-stu-id',
    });
    expect(mockSendEmailNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        from: DEFAULT_FROM_ADDRESS,
      }),
    );
    expect(mockLogWarn).toHaveBeenCalledWith(
      'Password reset notification email not delivered',
      expect.objectContaining({ error: 'Resend 500' }),
    );
  });

  it('açık talep zaten varsa (23505) idempotent şekilde 200 döner', async () => {
    mockRpc.mockImplementationOnce(async () => ({
      data: [
        {
          id: 'stu-dup',
          email: 'ali_kaya@ugurhoca.local',
          name: 'Ali Kaya',
          match_kind: 'exact_normalized',
        },
      ],
      error: null,
    }));
    mockResetReqInsert.mockResolvedValueOnce({ error: { code: '23505' } });

    const res = await POST(
      new Request('http://localhost/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ identifier: 'Ali Kaya' }),
      }),
    );

    expect(res.status).toBe(200);
    expect(mockResetReqInsert).toHaveBeenCalledWith({ student_id: 'stu-dup' });
  });

  it('öğretmene giden e-postada öğrenci adını HTML olarak yorumlatmaz', async () => {
    mockRpc.mockImplementationOnce(async () => ({
      data: [
        {
          id: 'stu-xss',
          email: 'ogrenci@ugurhoca.local',
          name: 'Ali <b>Kaya</b>',
        },
      ],
      error: null,
    }));

    const res = await POST(
      new Request('http://localhost/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ identifier: 'Ali <b>Kaya</b>' }),
      }),
    );

    expect(res.status).toBe(200);
    const { html } = mockSendEmailNotification.mock.calls[0][0] as {
      html: string;
    };
    expect(html).toContain('Ali &lt;b&gt;Kaya&lt;/b&gt;');
    expect(html).not.toContain('<b>Kaya</b>');
  });
});
