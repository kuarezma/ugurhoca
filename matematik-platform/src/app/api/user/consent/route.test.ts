// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LEGAL_TEXT_VERSION } from '@/lib/legal';

const mocks = vi.hoisted(() => ({
  getBearerOrCookieAccessToken: vi.fn(),
  getUser: vi.fn(),
  enforceRateLimit: vi.fn(),
  maybeSingle: vi.fn(),
  insert: vi.fn(),
}));

vi.mock('@/lib/api-auth', () => ({
  getBearerOrCookieAccessToken: mocks.getBearerOrCookieAccessToken,
}));

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: mocks.enforceRateLimit,
  getClientIp: () => '198.51.100.5',
}));

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: () => ({
    auth: { getUser: mocks.getUser },
  }),
  createServiceRoleClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            is: () => ({
              order: () => ({
                limit: () => ({
                  maybeSingle: mocks.maybeSingle,
                }),
              }),
            }),
          }),
        }),
      }),
      insert: mocks.insert,
    }),
  }),
}));

import { GET, POST } from './route';

const postReq = (
  body: unknown,
  origin = 'https://ugurhoca.com',
  fetchSite = 'same-origin',
) =>
  new Request('https://ugurhoca.com/api/user/consent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      origin,
      'sec-fetch-site': fetchSite,
    },
    body: JSON.stringify(body),
  });

describe('/api/user/consent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.enforceRateLimit.mockResolvedValue(null);
    mocks.getBearerOrCookieAccessToken.mockResolvedValue('valid-token');
    mocks.getUser.mockResolvedValue({
      data: { user: { id: 'user-1' } },
      error: null,
    });
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    mocks.insert.mockResolvedValue({ error: null });
  });

  it('GET returns 401 when unauthenticated', async () => {
    mocks.getBearerOrCookieAccessToken.mockResolvedValueOnce('');
    const res = await GET(new Request('https://ugurhoca.com/api/user/consent'));
    expect(res.status).toBe(401);
  });

  it('GET returns hasConsent: false when no active record exists', async () => {
    const res = await GET(new Request('https://ugurhoca.com/api/user/consent'));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      ok: true,
      data: {
        hasConsent: false,
        textVersion: LEGAL_TEXT_VERSION,
        consentType: null,
        acceptedAt: null,
      },
    });
  });

  it('GET returns active consent record details', async () => {
    mocks.maybeSingle.mockResolvedValueOnce({
      data: {
        consent_type: 'parental_ack',
        accepted_at: '2027-01-01T10:00:00.000Z',
        text_version: LEGAL_TEXT_VERSION,
      },
      error: null,
    });
    const res = await GET(new Request('https://ugurhoca.com/api/user/consent'));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      ok: true,
      data: {
        hasConsent: true,
        textVersion: LEGAL_TEXT_VERSION,
        consentType: 'parental_ack',
        acceptedAt: '2027-01-01T10:00:00.000Z',
      },
    });
  });

  it('POST rejects cross-origin requests with 403', async () => {
    const res = await POST(
      postReq(
        { consentType: 'adult_ack' },
        'https://evil.example',
        'cross-site',
      ),
    );
    expect(res.status).toBe(403);
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it('POST rejects invalid consentType with 400', async () => {
    const res = await POST(postReq({ consentType: 'unknown' }));
    expect(res.status).toBe(400);
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it('POST is idempotent when consent already exists for current legal version', async () => {
    mocks.maybeSingle.mockResolvedValueOnce({
      data: {
        consent_type: 'parental_ack',
        accepted_at: '2027-01-01T10:00:00.000Z',
      },
      error: null,
    });

    const res = await POST(postReq({ consentType: 'adult_ack' }));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      ok: true,
      data: {
        hasConsent: true,
        textVersion: LEGAL_TEXT_VERSION,
        consentType: 'parental_ack',
      },
    });
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it('POST inserts new consent record when absent', async () => {
    const res = await POST(postReq({ consentType: 'adult_ack' }));
    expect(res.status).toBe(200);
    expect(mocks.insert).toHaveBeenCalledWith({
      user_id: 'user-1',
      consent_type: 'adult_ack',
      text_version: LEGAL_TEXT_VERSION,
    });
  });
});
