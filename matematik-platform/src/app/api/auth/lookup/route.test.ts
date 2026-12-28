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

const makeRequest = (body: unknown, origin = 'http://localhost') =>
  new Request('http://localhost/api/auth/lookup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      origin,
      'sec-fetch-site': 'same-origin',
    },
    body: JSON.stringify(body),
  });

describe('POST /api/auth/lookup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.enforceRateLimit.mockResolvedValue(null);
  });

  it('rejects legacy login email lookup action with 400', async () => {
    const res = await POST(
      makeRequest({
        action: 'login',
        nameNormalized: 'ada ogrenci',
        displayName: 'Ada Öğrenci',
      }),
    );
    expect(res.status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rejects cross-origin requests with 403', async () => {
    const res = await POST(
      makeRequest(
        {
          action: 'register',
          email: 'ada@ugurhoca.local',
          nameNormalized: 'ada ogrenci',
        },
        'https://evil.example',
      ),
    );
    expect(res.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('returns register existence via service_role RPC with failClosed rate limit', async () => {
    mocks.rpc.mockResolvedValue({ data: 'name', error: null });
    const res = await POST(
      makeRequest({
        action: 'register',
        email: 'ada@ugurhoca.local',
        nameNormalized: 'ada ogrenci',
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ data: { existsReason: 'name' } });
    expect(mocks.enforceRateLimit).toHaveBeenCalledWith(
      'auth-lookup',
      '127.0.0.1',
      expect.objectContaining({ failClosed: true }),
    );
  });

  it('rejects invalid payload with 400', async () => {
    const res = await POST(makeRequest({ action: 'unknown' }));
    expect(res.status).toBe(400);
  });
});
