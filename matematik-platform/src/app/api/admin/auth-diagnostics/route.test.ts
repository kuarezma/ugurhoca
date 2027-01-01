// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { requireAdmin } from '@/lib/api-auth';
import { apiError } from '@/lib/api-response';
import { enforceRateLimit } from '@/lib/rate-limit';
import { GET } from './route';

vi.mock('@/lib/api-auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: vi.fn().mockResolvedValue(null),
}));

describe('GET /api/admin/auth-diagnostics', () => {
  const pendingOrder = vi.fn();
  const countsOrderStage = vi.fn();
  const from = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(enforceRateLimit).mockResolvedValue(null);
    from.mockImplementation((table: string) => {
      if (table === 'password_reset_requests') {
        return {
          select: () => ({
            is: () => ({
              order: pendingOrder,
            }),
          }),
        };
      }
      if (table === 'auth_event_counts') {
        return {
          select: () => ({
            gte: () => ({
              order: () => ({
                order: countsOrderStage,
              }),
            }),
          }),
        };
      }
      return {};
    });

    vi.mocked(requireAdmin).mockResolvedValue({
      serviceRole: { from } as never,
      user: { id: 'admin-1', email: 'admin@ugurhoca.com' } as never,
    });
  });

  it('yetkisiz istekte 403 döner', async () => {
    vi.mocked(requireAdmin).mockResolvedValueOnce({
      error: apiError('Yetkiniz yok.', 403),
    });

    const res = await GET(
      new Request('http://localhost/api/admin/auth-diagnostics'),
    );
    expect(res.status).toBe(403);
    expect(from).not.toHaveBeenCalled();
  });

  it('rate limit aşılınca 429 döner', async () => {
    vi.mocked(enforceRateLimit).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Çok fazla istek.' }), {
        status: 429,
      }) as never,
    );

    const res = await GET(
      new Request('http://localhost/api/admin/auth-diagnostics'),
    );
    expect(res.status).toBe(429);
    expect(from).not.toHaveBeenCalled();
  });

  it('bekleyen şifre sıfırlama taleplerini ve 14 günlük sayaçları döndürür', async () => {
    pendingOrder.mockResolvedValueOnce({
      data: [
        {
          id: 'req-1',
          student_id: 'stu-1',
          created_at: '2027-01-01T12:00:00.000Z',
          resolved_at: null,
          profiles: {
            id: 'stu-1',
            name: 'Deniz Kaya',
            grade: 0,
            email: 'deniz_kaya@ugurhoca.local',
          },
        },
      ],
      error: null,
    });
    countsOrderStage.mockResolvedValueOnce({
      data: [
        { day: '2027-01-01', stage: 'login_bad_password', count: 4 },
        { day: '2026-12-31', stage: 'forgot_queued', count: 2 },
      ],
      error: null,
    });

    const res = await GET(
      new Request('http://localhost/api/admin/auth-diagnostics'),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    await expect(res.json()).resolves.toEqual({
      data: {
        pendingResetRequests: [
          {
            id: 'req-1',
            student_id: 'stu-1',
            created_at: '2027-01-01T12:00:00.000Z',
            resolved_at: null,
            student: {
              id: 'stu-1',
              name: 'Deniz Kaya',
              grade: 'Mezun',
              email: 'deniz_kaya@ugurhoca.local',
            },
          },
        ],
        authEventCounts: [
          { day: '2027-01-01', stage: 'login_bad_password', count: 4 },
          { day: '2026-12-31', stage: 'forgot_queued', count: 2 },
        ],
      },
    });
  });
});
