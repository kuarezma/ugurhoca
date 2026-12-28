import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createLogger } from '@/lib/logger';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import { normalizeFullNameForMatch } from '@/lib/student-identity';
import {
  createServerSupabaseClient,
  createServiceRoleClient,
} from '@/lib/supabase/server';

const log = createLogger('api:auth:login');

export const runtime = 'nodejs';

const INVALID_CREDENTIALS_MESSAGE = 'Ad soyad veya şifre hatalı.';
const RATE_LIMIT_MESSAGE =
  'Çok fazla giriş denemesi yapıldı. Lütfen birkaç dakika sonra tekrar deneyin.';
const LOGIN_UNAVAILABLE_MESSAGE =
  'Giriş şu anda doğrulanamıyor. Lütfen tekrar deneyin.';

// Okul ağında 30 kişilik sınıf aynı NAT IP'sini paylaşabilir; oturum ucu ile uyumlu.
const IP_RATE_LIMIT = { limit: 60, windowSeconds: 60, failClosed: true };
// Aynı IP'den aynı hesaba kaba kuvvet denemesini sınırlar.
const NAME_IP_RATE_LIMIT = { limit: 10, windowSeconds: 300, failClosed: true };
// Hedefli kilitlemeyi önlemek için yalnız ad bazında daha yüksek eşik.
const NAME_GLOBAL_RATE_LIMIT = {
  limit: 30,
  windowSeconds: 300,
  failClosed: true,
};

const loginSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  password: z.string().min(1).max(200),
});

const noStore = { 'Cache-Control': 'no-store' };

const isSameOriginRequest = (request: Request) => {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin') {
    return false;
  }

  const origin = request.headers.get('origin');
  return Boolean(origin) && origin === new URL(request.url).origin;
};

const hashIdentifier = (value: string) =>
  createHash('sha256').update(value).digest('hex');

const errorResponse = (message: string, status: number, code: string) =>
  NextResponse.json({ error: { message, code } }, { status, headers: noStore });

const invalidCredentialsResponse = () =>
  errorResponse(INVALID_CREDENTIALS_MESSAGE, 401, 'invalid_credentials');

const isInvalidCredentialsError = (error: {
  code?: string;
  status?: number;
  message?: string;
}) =>
  error.code === 'invalid_credentials' ||
  /invalid login credentials/i.test(error.message ?? '');

const isRateLimitError = (error: {
  code?: string;
  status?: number;
  message?: string;
}) =>
  error.status === 429 ||
  error.code === 'over_request_rate_limit' ||
  /rate limit|too many requests/i.test(error.message ?? '');

/**
 * Ad soyad + şifre girişini tamamen sunucuda yapar:
 * e-posta adresini tarayıcıya hiçbir zaman döndürmez ve
 * hesap yok / çoklu eşleşme / yanlış şifre durumlarında aynı 401 yanıtını verir.
 * HttpOnly oturum çerezi, istemci setSession() başarılı olduktan sonra
 * /api/auth/session üzerinden yazılır.
 */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return errorResponse('İstek kaynağı doğrulanamadı.', 403, 'forbidden');
  }

  const clientIp = getClientIp(request);
  const ipLimited = await enforceRateLimit(
    'auth-login-ip',
    clientIp,
    IP_RATE_LIMIT,
  );
  if (ipLimited) {
    return ipLimited;
  }

  const body = (await request.json().catch(() => null)) as unknown;
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse('Geçersiz giriş bilgileri.', 400, 'invalid_payload');
  }

  const displayName = parsed.data.fullName.trim();
  const nameNormalized = normalizeFullNameForMatch(displayName);
  if (!nameNormalized) {
    return invalidCredentialsResponse();
  }

  // Redis anahtarında ve hata günlüklerinde öğrenci adı yerine SHA-256 özeti tutulur.
  const hashedName = hashIdentifier(nameNormalized);
  const nameIpLimited = await enforceRateLimit(
    'auth-login-name-ip',
    hashIdentifier(`${clientIp}:${hashedName}`),
    NAME_IP_RATE_LIMIT,
  );
  if (nameIpLimited) {
    return nameIpLimited;
  }

  const nameGlobalLimited = await enforceRateLimit(
    'auth-login-name',
    hashedName,
    NAME_GLOBAL_RATE_LIMIT,
  );
  if (nameGlobalLimited) {
    return nameGlobalLimited;
  }

  try {
    const adminSupabase = createServiceRoleClient();
    const { data, error: rpcError } = await adminSupabase.rpc(
      'find_login_email',
      {
        p_name_normalized: nameNormalized,
        p_display_name: displayName,
      },
    );

    if (rpcError) {
      log.error('find_login_email RPC failed during login', undefined, {
        code: rpcError.code,
      });
      return errorResponse(LOGIN_UNAVAILABLE_MESSAGE, 503, 'login_unavailable');
    }

    const matches = (data ?? []) as Array<{ email: string }>;
    if (matches.length !== 1 || !matches[0]?.email) {
      if (matches.length > 1) {
        log.warn('Multiple profile matches during server login', {
          count: matches.length,
        });
      }
      return invalidCredentialsResponse();
    }

    const authClient = createServerSupabaseClient();
    const { data: signInData, error: signInError } =
      await authClient.auth.signInWithPassword({
        email: matches[0].email,
        password: parsed.data.password,
      });

    if (signInError) {
      if (isInvalidCredentialsError(signInError)) {
        return invalidCredentialsResponse();
      }
      if (isRateLimitError(signInError)) {
        return errorResponse(RATE_LIMIT_MESSAGE, 429, 'rate_limited');
      }
      log.error('signInWithPassword upstream failure', undefined, {
        status: signInError.status,
        code: signInError.code,
      });
      return errorResponse(LOGIN_UNAVAILABLE_MESSAGE, 503, 'login_unavailable');
    }

    if (
      !signInData?.session?.access_token ||
      !signInData?.session?.refresh_token
    ) {
      return errorResponse(LOGIN_UNAVAILABLE_MESSAGE, 503, 'login_unavailable');
    }

    return NextResponse.json(
      {
        ok: true,
        data: {
          session: {
            access_token: signInData.session.access_token,
            refresh_token: signInData.session.refresh_token,
          },
        },
      },
      { headers: noStore },
    );
  } catch (error) {
    log.error('Unexpected login error', undefined, {
      errorName: error instanceof Error ? error.name : typeof error,
    });
    return errorResponse(LOGIN_UNAVAILABLE_MESSAGE, 503, 'login_unavailable');
  }
}
