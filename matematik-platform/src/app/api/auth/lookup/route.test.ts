import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  enforceRateLimit: vi.fn(),
}));

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: mocks.enforceRateLimit,
  getClientIp: () => '127.0.0.1',
}));

vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: () => ({ rpc: mocks.rpc }),
}));

import { POST } from './route';

describe('POST /api/auth/lookup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.enforceRateLimit.mockResolvedValue(null);
  });

  it('returns login matches via service_role RPC', async () => {
    mocks.rpc.mockResolvedValue({
      data: [{ email: 'ada@ugurhoca.local' }],
      error: null,
    });
    const req = new Request('http://localhost/api/auth/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'login',
        nameNormalized: 'ada ogrenci',
        displayName: 'Ada Öğrenci',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      data: { matches: [{ email: 'ada@ugurhoca.local' }] },
    });
    expect(mocks.rpc).toHaveBeenCalledWith('find_login_email', {
      p_name_normalized: 'ada ogrenci',
      p_display_name: 'Ada Öğrenci',
    });
  });

  it('returns register existence via service_role RPC', async () => {
    mocks.rpc.mockResolvedValue({ data: 'name', error: null });
    const req = new Request('http://localhost/api/auth/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'register',
        email: 'ada@ugurhoca.local',
        nameNormalized: 'ada ogrenci',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ data: { existsReason: 'name' } });
  });

  it('rejects invalid payload with 400', async () => {
    const req = new Request('http://localhost/api/auth/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'unknown' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
