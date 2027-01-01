import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  selectEqMaybeSingle: vi.fn(),
  upsert: vi.fn(),
  signInWithPassword: vi.fn(),
  enforceRateLimit: vi.fn(),
  isRateLimitExceeded: vi.fn(),
  recordFailureAndCheckThreshold: vi.fn(),
}));

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: mocks.enforceRateLimit,
  isRateLimitExceeded: mocks.isRateLimitExceeded,
  recordFailureAndCheckThreshold: mocks.recordFailureAndCheckThreshold,
  getClientIp: () => '127.0.0.1',
}));

vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: () => ({ rpc: mocks.rpc, from: mocks.from }),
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
    vi.stubEnv('AUTH_HMAC_SECRET', 'test-hmac-secret');
    mocks.enforceRateLimit.mockResolvedValue(null);
    mocks.isRateLimitExceeded.mockResolvedValue(false);
    mocks.recordFailureAndCheckThreshold.mockResolvedValue(false);
    mocks.rpc.mockImplementation(async (fn: string) => {
      if (fn === 'increment_auth_event_count') {
        return { error: null };
      }
      return { data: [], error: null };
    });
    mocks.selectEqMaybeSingle.mockResolvedValue({
      data: { id: 'stu-1' },
      error: null,
    });
    mocks.upsert.mockResolvedValue({ error: null });
    mocks.from.mockReturnValue({
      select: () => ({
        eq: () => ({
          maybeSingle: mocks.selectEqMaybeSingle,
        }),
      }),
      upsert: mocks.upsert,
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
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

  it('returns identical 401 with AUTH-CRED without leaking email when account is missing, duplicated, or password fails', async () => {
    mocks.rpc.mockImplementationOnce(async () => ({ data: [], error: null }));
    const missingRes = await POST(
      makeRequest({ fullName: 'Yok Kişi', password: 'pw' }),
    );
    const missingJson = await missingRes.json();

    mocks.rpc.mockImplementationOnce(async () => ({
      data: [
        { id: '1', email: 'a@x.local' },
        { id: '2', email: 'b@x.local' },
      ],
      error: null,
    }));
    const dupRes = await POST(
      makeRequest({ fullName: 'Aynı İsim', password: 'pw' }),
    );
    const dupJson = await dupRes.json();

    mocks.rpc.mockImplementationOnce(async () => ({
      data: [{ id: 'stu-1', email: 'ada@ugurhoca.local', name: 'Ada Öğrenci' }],
      error: null,
    }));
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
    expect(badPwJson.error.supportCode).toBe('AUTH-CRED');
    expect(JSON.stringify(badPwJson)).not.toContain('ugurhoca.local');
    expect(mocks.recordFailureAndCheckThreshold).toHaveBeenCalledTimes(3);
  });

  it('allows legacy 6-character password and K-1234 matched account login', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [
        {
          id: 'legacy-1',
          email: 'ahmet_yilmaz_k1234@ugurhoca.local',
          name: 'Ahmet Yılmaz K-1234',
          name_normalized: 'ahmet yılmaz k-1234',
          match_kind: 'legacy_code',
        },
      ],
      error: null,
    });
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: {
        user: {
          id: 'legacy-1',
          email: 'ahmet_yilmaz_k1234@ugurhoca.local',
          user_metadata: {},
        },
        session: { access_token: 'acc-legacy', refresh_token: 'ref-legacy' },
      },
      error: null,
    });

    const res = await POST(
      makeRequest({ fullName: 'Ahmet Yılmaz', password: 'abc123' }),
    );

    expect(res.status).toBe(200);
    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'ahmet_yilmaz_k1234@ugurhoca.local',
      password: 'abc123',
    });
    expect(mocks.recordFailureAndCheckThreshold).not.toHaveBeenCalled();
  });

  it('places punctuation and Turkish variants ("Şükrü!" / "Su.kru") into the exact same HMAC bucket', async () => {
    mocks.rpc.mockResolvedValue({ data: [], error: null });

    await POST(makeRequest({ fullName: 'Şükrü! Demir', password: 'pw' }));
    await POST(makeRequest({ fullName: 'Su.kru Demir', password: 'pw' }));

    const firstNameIpKey = mocks.enforceRateLimit.mock.calls[1][1];
    const secondNameIpKey = mocks.enforceRateLimit.mock.calls[3][1];
    expect(firstNameIpKey).toBe(secondNameIpKey);
    expect(firstNameIpKey).toMatch(/^[a-f0-9]{64}$/);
    expect(firstNameIpKey).not.toContain('sukru');

    const firstGlobalKey = mocks.isRateLimitExceeded.mock.calls[0][1];
    const secondGlobalKey = mocks.isRateLimitExceeded.mock.calls[1][1];
    expect(firstGlobalKey).toBe(secondGlobalKey);
  });

  it('tightens NAME_IP limit from 10 to 3 when global failure threshold is exceeded without locking out account', async () => {
    mocks.isRateLimitExceeded.mockResolvedValueOnce(true);
    mocks.rpc.mockResolvedValueOnce({
      data: [{ id: 'stu-1', email: 'ada@ugurhoca.local', name: 'Ada Öğrenci' }],
      error: null,
    });
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: {
        user: { id: 'stu-1', email: 'ada@ugurhoca.local', user_metadata: {} },
        session: { access_token: 'acc-1', refresh_token: 'ref-1' },
      },
      error: null,
    });

    const res = await POST(
      makeRequest({ fullName: 'Ada Öğrenci', password: 'correct' }),
    );

    expect(res.status).toBe(200);
    expect(mocks.enforceRateLimit).toHaveBeenNthCalledWith(
      2,
      'auth-login-name-ip',
      expect.stringMatching(/^[a-f0-9]{64}$/),
      expect.objectContaining({
        limit: 3,
        windowSeconds: 300,
        failClosed: true,
      }),
    );
  });

  it('self-heals missing profile row with idempotent upsert after successful signIn', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [
        { id: 'stu-heal', email: 'ada@ugurhoca.local', name: 'Ada Öğrenci' },
      ],
      error: null,
    });
    mocks.selectEqMaybeSingle.mockResolvedValueOnce({
      data: null,
      error: null,
    });
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: {
        user: {
          id: 'stu-heal',
          email: 'ada@ugurhoca.local',
          user_metadata: { name: 'Ada Öğrenci', grade: 8 },
        },
        session: { access_token: 'acc-heal', refresh_token: 'ref-heal' },
      },
      error: null,
    });

    const res = await POST(
      makeRequest({ fullName: 'Ada Öğrenci', password: 'correct' }),
    );

    expect(res.status).toBe(200);
    expect(mocks.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'stu-heal',
        name: 'Ada Öğrenci',
        name_normalized: 'ada öğrenci',
        email: 'ada@ugurhoca.local',
        grade: 8,
      }),
      { onConflict: 'id', ignoreDuplicates: true },
    );
  });

  it('returns 429 with AUTH-RATE when upstream auth rate limits instead of claiming wrong password', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [{ id: 'stu-1', email: 'ada@ugurhoca.local' }],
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
    const json = await res.json();
    expect(res.status).toBe(429);
    expect(json.error.supportCode).toBe('AUTH-RATE');
    expect(JSON.stringify(json)).not.toContain('hatalı');
  });

  it('returns 503 when upstream auth fails with 5xx instead of claiming wrong password', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: [{ id: 'stu-1', email: 'ada@ugurhoca.local' }],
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
      data: [{ id: 'stu-1', email: 'ada@ugurhoca.local' }],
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
      data: [{ id: 'stu-1', email: 'ada@ugurhoca.local' }],
      error: null,
    });
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: {
        user: { id: 'stu-1', email: 'ada@ugurhoca.local', user_metadata: {} },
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
      mocks.isRateLimitExceeded.mock.calls[0];
    expect(nameBucket).toBe('auth-login-name-failure');
    expect(hashedName).toMatch(/^[a-f0-9]{64}$/);
    expect(hashedName).not.toContain('ada');
    expect(nameOpts).toMatchObject({ limit: 30, failClosed: true });
  });
});
