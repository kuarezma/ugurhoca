import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  signInWithPassword: vi.fn(),
  enforceRateLimit: vi.fn(),
}));

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: mocks.enforceRateLimit,
  getClientIp: () => '127.0.0.1',
}));

vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: () => ({ rpc: mocks.rpc }),
  createServerSupabaseClient: () => ({
    auth: { signInWithPassword: mocks.signInWithPassword },
  }),
}));

import { POST } from './route';

const makeRequest = (
  body: unknown,
  origin = 'http://localhost',
  fetchSite = 'same-origin',
) =>
  new Request('http://localhost/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      origin,
      'sec-fetch-site': fetchSite,
    },
    body: JSON.stringify(body),
  });

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.enforceRateLimit.mockResolvedValue(null);
  });

  it('rejects cross-origin requests with 403', async () => {
    const res = await POST(
      makeRequest(
        { fullName: 'Ada Öğrenci', password: 'secret' },
        'https://evil.example',
        'cross-site',
      ),
    );
    expect(res.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('rejects invalid payload with 400', async () => {
    const res = await POST(makeRequest({ fullName: '' }));
    expect(res.status).toBe(400);
  });

  it('returns identical 401 without leaking email when account is missing, duplicated, or password fails', async () => {
    mocks.rpc.mockResolvedValueOnce({ data: [], error: null });
    const missingRes = await POST(
      makeRequest({ fullName: 'Yok Kişi', password: 'pw' }),
    );
    const missingJson = await missingRes.json();

    mocks.rpc.mockResolvedValueOnce({
      data: [{ email: 'a@x.local' }, { email: 'b@x.local' }],
      error: null,
    });
    const dupRes = await POST(
      makeRequest({ fullName: 'Aynı İsim', password: 'pw' }),
    );
    const dupJson = await dupRes.json();

    mocks.rpc.mockResolvedValueOnce({
      data: [{ email: 'ada@ugurhoca.local' }],
      error: null,
    });
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: { session: null },
      error: {
        status: 400,
        code: 'invalid_credentials',
        message: 'Invalid login credentials',
      },
    });
    const badPwRes = await POST(
      makeRequest({ fullName: 'Ada Öğrenci', password: 'wrong' }),
    );
    const badPwJson = await badPwRes.json();

    expect(missingRes.status).toBe(401);
    expect(dupRes.status).toBe(401);
    expect(badPwRes.status).toBe(401);
    expect(missingJson).toEqual(dupJson);
    expect(dupJson).toEqual(badPwJson);
    expect(JSON.stringify(badPwJson)).not.toContain('ugurhoca.local');
  });

  it('returns 429 when upstream auth rate limits instead of claiming wrong password', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [{ email: 'ada@ugurhoca.local' }],
      error: null,
    });
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: { session: null },
      error: {
        status: 429,
        code: 'over_request_rate_limit',
        message: 'Request rate limit reached',
      },
    });

    const res = await POST(
      makeRequest({ fullName: 'Ada Öğrenci', password: 'correct' }),
    );
    expect(res.status).toBe(429);
    expect(JSON.stringify(await res.json())).not.toContain('hatalı');
  });

  it('returns 503 when upstream auth fails with 5xx instead of claiming wrong password', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [{ email: 'ada@ugurhoca.local' }],
      error: null,
    });
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: { session: null },
      error: {
        status: 500,
        code: 'unexpected_failure',
        message: 'Database error',
      },
    });

    const res = await POST(
      makeRequest({ fullName: 'Ada Öğrenci', password: 'correct' }),
    );
    expect(res.status).toBe(503);
    expect(JSON.stringify(await res.json())).not.toContain('hatalı');
  });

  it('returns 503 when upstream auth throws a network error', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [{ email: 'ada@ugurhoca.local' }],
      error: null,
    });
    mocks.signInWithPassword.mockRejectedValueOnce(new Error('fetch failed'));

    const res = await POST(
      makeRequest({ fullName: 'Ada Öğrenci', password: 'correct' }),
    );
    expect(res.status).toBe(503);
  });

  it('applies classroom-safe failClosed rate limits, omits email, and leaves cookie write to /api/auth/session', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [{ email: 'ada@ugurhoca.local' }],
      error: null,
    });
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: {
        session: { access_token: 'acc-123', refresh_token: 'ref-456' },
      },
      error: null,
    });

    const res = await POST(
      makeRequest({ fullName: 'Ada Öğrenci 8-A', password: 'correct' }),
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({
      ok: true,
      data: {
        session: { access_token: 'acc-123', refresh_token: 'ref-456' },
      },
    });
    expect(JSON.stringify(json)).not.toContain('ada@ugurhoca.local');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('set-cookie')).toBeNull();

    expect(mocks.enforceRateLimit).toHaveBeenNthCalledWith(
      1,
      'auth-login-ip',
      '127.0.0.1',
      expect.objectContaining({ limit: 60, failClosed: true }),
    );
    const [nameIpBucket, hashedNameIp, nameIpOpts] =
      mocks.enforceRateLimit.mock.calls[1];
    expect(nameIpBucket).toBe('auth-login-name-ip');
    expect(hashedNameIp).toMatch(/^[a-f0-9]{64}$/);
    expect(nameIpOpts).toMatchObject({ limit: 10, failClosed: true });

    const [nameBucket, hashedName, nameOpts] =
      mocks.enforceRateLimit.mock.calls[2];
    expect(nameBucket).toBe('auth-login-name');
    expect(hashedName).toMatch(/^[a-f0-9]{64}$/);
    expect(hashedName).not.toContain('ada');
    expect(nameOpts).toMatchObject({ limit: 30, failClosed: true });
  });
});
