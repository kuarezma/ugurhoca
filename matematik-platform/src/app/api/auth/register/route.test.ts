// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LEGAL_TEXT_VERSION } from '@/lib/legal';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  createUser: vi.fn(),
  deleteUser: vi.fn(),
  profilesInsert: vi.fn(),
  profilesDelete: vi.fn(),
  profilesDeleteEq: vi.fn(),
  consentInsert: vi.fn(),
  signInWithPassword: vi.fn(),
  enforceRateLimit: vi.fn(),
  logError: vi.fn(),
  logWarn: vi.fn(),
}));

vi.mock('@/lib/logger', () => ({
  createLogger: () => ({
    debug: vi.fn(),
    info: vi.fn(),
    warn: mocks.logWarn,
    error: mocks.logError,
  }),
}));

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: mocks.enforceRateLimit,
  getClientIp: () => '198.51.100.10',
}));

vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: () => ({
    rpc: mocks.rpc,
    auth: {
      admin: {
        createUser: mocks.createUser,
        deleteUser: mocks.deleteUser,
      },
    },
    from: (table: string) => {
      if (table === 'profiles') {
        return {
          insert: mocks.profilesInsert,
          delete: mocks.profilesDelete,
        };
      }
      if (table === 'consent_records') {
        return { insert: mocks.consentInsert };
      }
      return {};
    },
  }),
  createServerSupabaseClient: () => ({
    auth: { signInWithPassword: mocks.signInWithPassword },
  }),
}));

import { POST } from './route';

const makeRequest = (
  body: unknown,
  origin = 'https://ugurhoca.com',
  fetchSite = 'same-origin',
) =>
  new Request('https://ugurhoca.com/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      origin,
      'sec-fetch-site': fetchSite,
    },
    body: JSON.stringify(body),
  });

const validBody = {
  fullName: 'Deniz Kaya',
  grade: 8,
  password: 'Password1',
  consentType: 'parental_ack',
};

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.enforceRateLimit.mockResolvedValue(null);
    mocks.rpc.mockImplementation(async (fn: string) => {
      if (fn === 'profile_exists_for_register') {
        return { data: null, error: null };
      }
      return { error: null };
    });
    mocks.createUser.mockResolvedValue({
      data: { user: { id: 'new-user-1' } },
      error: null,
    });
    mocks.deleteUser.mockResolvedValue({ error: null });
    mocks.profilesInsert.mockResolvedValue({ error: null });
    mocks.profilesDelete.mockImplementation(() => ({
      eq: mocks.profilesDeleteEq,
    }));
    mocks.profilesDeleteEq.mockResolvedValue({ error: null });
    mocks.consentInsert.mockResolvedValue({ error: null });
    mocks.signInWithPassword.mockResolvedValue({
      data: {
        session: { access_token: 'acc-1', refresh_token: 'ref-1' },
      },
      error: null,
    });
  });

  it('rejects cross-origin requests with 403', async () => {
    const res = await POST(
      makeRequest(validBody, 'https://evil.example', 'cross-site'),
    );
    expect(res.status).toBe(403);
    expect(mocks.createUser).not.toHaveBeenCalled();
  });

  it.each(['', null, undefined, '0', '8', false])(
    'rejects coerced or empty grade %p with 400 (never defaults to Mezun)',
    async (grade) => {
      const res = await POST(makeRequest({ ...validBody, grade }));
      expect(res.status).toBe(400);
      expect(mocks.rpc).not.toHaveBeenCalled();
      expect(mocks.createUser).not.toHaveBeenCalled();
    },
  );

  it('returns 409 when profile_exists_for_register reports an existing account', async () => {
    mocks.rpc.mockImplementationOnce(async () => ({
      data: 'name_exists',
      error: null,
    }));

    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(409);
    const json = await res.json();
    expect(json.error.code).toBe('account_exists');
    expect(mocks.createUser).not.toHaveBeenCalled();
  });

  it('rolls back auth user when profiles insert fails', async () => {
    mocks.profilesInsert.mockResolvedValueOnce({
      error: { code: 'XX000', message: 'db error' },
    });

    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(500);
    expect(mocks.deleteUser).toHaveBeenCalledWith('new-user-1');
    expect(mocks.consentInsert).not.toHaveBeenCalled();
  });

  it('deletes profile before rolling back auth user when consent_records insert fails', async () => {
    const callOrder: string[] = [];
    mocks.consentInsert.mockResolvedValueOnce({
      error: { code: 'XX000', message: 'consent error' },
    });
    mocks.profilesDeleteEq.mockImplementationOnce(async () => {
      callOrder.push('profiles.delete');
      return { error: null };
    });
    mocks.deleteUser.mockImplementationOnce(async () => {
      callOrder.push('auth.admin.deleteUser');
      return { error: null };
    });

    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(500);
    expect(mocks.profilesDelete).toHaveBeenCalledTimes(1);
    expect(mocks.profilesDeleteEq).toHaveBeenCalledWith('id', 'new-user-1');
    expect(mocks.deleteUser).toHaveBeenCalledWith('new-user-1');
    expect(callOrder).toEqual(['profiles.delete', 'auth.admin.deleteUser']);
  });

  it('logs profile rollback failure and still calls deleteUser when profiles delete fails', async () => {
    const callOrder: string[] = [];
    const profileDelErr = { code: 'XX001', message: 'profile delete failed' };
    mocks.consentInsert.mockResolvedValueOnce({
      error: { code: 'XX000', message: 'consent error' },
    });
    mocks.profilesDeleteEq.mockImplementationOnce(async () => {
      callOrder.push('profiles.delete');
      return { error: profileDelErr };
    });
    mocks.deleteUser.mockImplementationOnce(async () => {
      callOrder.push('auth.admin.deleteUser');
      return { error: null };
    });

    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(500);
    expect(mocks.logError).toHaveBeenCalledWith(
      'register_rollback_failed',
      profileDelErr,
      { userId: 'new-user-1', step: 'profile' },
    );
    expect(callOrder).toEqual(['profiles.delete', 'auth.admin.deleteUser']);
  });

  it('logs register_rollback_failed and returns 500 when deleteUser rollback fails', async () => {
    mocks.consentInsert.mockResolvedValueOnce({
      error: { code: 'XX000', message: 'consent error' },
    });
    mocks.deleteUser.mockResolvedValueOnce({
      error: { message: 'cannot delete' },
    });

    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(500);
    expect(mocks.logError).toHaveBeenCalledWith(
      'register_rollback_failed',
      expect.anything(),
      expect.objectContaining({ userId: 'new-user-1' }),
    );
  });

  it('does NOT delete user when final signInWithPassword fails and returns redirect fallback', async () => {
    mocks.signInWithPassword.mockResolvedValueOnce({
      data: { session: null },
      error: { message: 'temporary error' },
    });

    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json).toEqual({
      ok: true,
      data: {
        registered: true,
        requiresLogin: true,
        redirectTo: '/giris?registered=1',
      },
    });
    expect(mocks.deleteUser).not.toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledWith('increment_auth_event_count', {
      p_stage: 'register_signin_fallback',
    });
  });

  it('creates auth user, profile, consent record, and returns session on success', async () => {
    const res = await POST(
      makeRequest({ ...validBody, grade: 0, consentType: 'adult_ack' }),
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json).toEqual({
      ok: true,
      data: {
        session: { access_token: 'acc-1', refresh_token: 'ref-1' },
      },
    });
    expect(mocks.createUser).toHaveBeenCalledWith({
      email: 'deniz_kaya@ugurhoca.local',
      password: 'Password1',
      email_confirm: true,
      user_metadata: { name: 'Deniz Kaya', grade: 0 },
    });
    expect(mocks.consentInsert).toHaveBeenCalledWith({
      user_id: 'new-user-1',
      consent_type: 'adult_ack',
      text_version: LEGAL_TEXT_VERSION,
    });
  });
});
