// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockLogInfo, mockLogWarn } = vi.hoisted(() => ({
  mockLogInfo: vi.fn(),
  mockLogWarn: vi.fn(),
}));

vi.mock('@/lib/logger', () => ({
  createLogger: () => ({
    debug: vi.fn(),
    info: mockLogInfo,
    warn: mockLogWarn,
    error: vi.fn(),
  }),
}));

import {
  canonicalAuthSlug,
  hmacAuthKey,
  isSameOriginRequest,
  recordAuthStageEvent,
  resolveStudentAuthTarget,
} from './auth-server';

describe('auth-server', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('AUTH_HMAC_SECRET', 'test-hmac-secret-key');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('isSameOriginRequest', () => {
    it('accepts matching origin and same-origin sec-fetch-site', () => {
      const req = new Request('https://ugurhoca.com/api/auth/login', {
        method: 'POST',
        headers: {
          origin: 'https://ugurhoca.com',
          'sec-fetch-site': 'same-origin',
        },
      });
      expect(isSameOriginRequest(req)).toBe(true);
    });

    it('rejects cross-site or mismatched origin or missing origin', () => {
      expect(
        isSameOriginRequest(
          new Request('https://ugurhoca.com/api/auth/login', {
            method: 'POST',
            headers: {
              origin: 'https://evil.example',
              'sec-fetch-site': 'cross-site',
            },
          }),
        ),
      ).toBe(false);

      expect(
        isSameOriginRequest(
          new Request('https://ugurhoca.com/api/auth/login', {
            method: 'POST',
            headers: {
              origin: 'https://ugurhoca.com',
              'sec-fetch-site': 'same-site',
            },
          }),
        ),
      ).toBe(false);

      expect(
        isSameOriginRequest(
          new Request('https://ugurhoca.com/api/auth/login', {
            method: 'POST',
          }),
        ),
      ).toBe(false);
    });
  });

  describe('canonicalAuthSlug & hmacAuthKey', () => {
    it('normalizes Turkish punctuation variants to the same slug and HMAC bucket', () => {
      const slugA = canonicalAuthSlug('Şükrü!');
      const slugB = canonicalAuthSlug('Su.kru');
      const slugC = canonicalAuthSlug('şükrü');

      expect(slugA).toBe('sukru');
      expect(slugB).toBe('sukru');
      expect(slugC).toBe('sukru');

      const hashA = hmacAuthKey('login-name', slugA);
      const hashB = hmacAuthKey('login-name', slugB);
      expect(hashA).toMatch(/^[a-f0-9]{64}$/);
      expect(hashA).toBe(hashB);
      expect(hashA).not.toContain('sukru');
    });

    it('separates hashes across different purposes', () => {
      const slug = canonicalAuthSlug('Ada Yılmaz');
      expect(hmacAuthKey('login-name', slug)).not.toBe(
        hmacAuthKey('forgot-name', slug),
      );
    });
  });

  describe('resolveStudentAuthTarget', () => {
    it('returns matched for exactly one RPC row and passes fallback email', async () => {
      const rpc = vi.fn().mockResolvedValueOnce({
        data: [
          {
            id: 'stu-1',
            email: 'sukru_yilmaz@ugurhoca.local',
            name: 'Şükrü Yılmaz',
            name_normalized: 'şükrü yılmaz',
            match_kind: 'ascii_email',
          },
        ],
        error: null,
      });

      const result = await resolveStudentAuthTarget({ rpc }, 'Sukru Yilmaz');
      expect(rpc).toHaveBeenCalledWith('resolve_student_auth', {
        p_name_normalized: 'sukru yilmaz',
        p_display_name: 'Sukru Yilmaz',
        p_fallback_email: 'sukru_yilmaz@ugurhoca.local',
      });
      expect(result).toEqual({
        status: 'matched',
        target: {
          id: 'stu-1',
          email: 'sukru_yilmaz@ugurhoca.local',
          name: 'Şükrü Yılmaz',
          nameNormalized: 'şükrü yılmaz',
          matchKind: 'ascii_email',
        },
      });
    });

    it('returns no_match, multi_match, and error appropriately', async () => {
      const rpc = vi.fn();

      rpc.mockResolvedValueOnce({ data: [], error: null });
      expect(await resolveStudentAuthTarget({ rpc }, 'Kimse Yok')).toEqual({
        status: 'no_match',
      });

      rpc.mockResolvedValueOnce({
        data: [
          { id: '1', email: 'a@ugurhoca.local' },
          { id: '2', email: 'b@ugurhoca.local' },
        ],
        error: null,
      });
      expect(await resolveStudentAuthTarget({ rpc }, 'Aynı İsim')).toEqual({
        status: 'multi_match',
        count: 2,
      });

      rpc.mockResolvedValueOnce({
        data: null,
        error: { code: 'XX000', message: 'db down' },
      });
      expect(await resolveStudentAuthTarget({ rpc }, 'Hata Testi')).toEqual({
        status: 'error',
        error: { code: 'XX000', message: 'db down' },
      });
    });
  });

  describe('recordAuthStageEvent', () => {
    it('logs pseudonymous HMAC hash and calls increment_auth_event_count', async () => {
      const rpc = vi.fn().mockResolvedValueOnce({ error: null });

      await recordAuthStageEvent(
        { rpc },
        {
          stage: 'login_no_match',
          route: '/api/auth/login',
          identifierSlug: 'sukruyilmaz',
        },
      );

      expect(rpc).toHaveBeenCalledWith('increment_auth_event_count', {
        p_stage: 'login_no_match',
      });
      expect(mockLogInfo).toHaveBeenCalledWith(
        'auth_stage_event',
        expect.objectContaining({
          stage: 'login_no_match',
          route: '/api/auth/login',
          actorHash: expect.stringMatching(/^[a-f0-9]{16}$/),
        }),
      );
      expect(JSON.stringify(mockLogInfo.mock.calls)).not.toContain(
        'sukruyilmaz',
      );
    });

    it('warns and does not throw when RPC fails', async () => {
      const rpc = vi
        .fn()
        .mockResolvedValueOnce({ error: { code: 'P0001', message: 'boom' } });

      await expect(
        recordAuthStageEvent(
          { rpc },
          { stage: 'rate_limited', route: '/api/auth/login' },
        ),
      ).resolves.toBeUndefined();

      expect(mockLogWarn).toHaveBeenCalledWith(
        'increment_auth_event_count failed',
        expect.objectContaining({ stage: 'rate_limited', code: 'P0001' }),
      );
    });
  });
});
