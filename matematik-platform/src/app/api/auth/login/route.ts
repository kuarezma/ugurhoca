import { NextResponse } from 'next/server';
import {
  canonicalAuthSlug,
  hmacAuthKey,
  isSameOriginRequest,
  recordAuthStageEvent,
  resolveStudentAuthTarget,
} from '@/lib/auth-server';
import { toStoredGrade } from '@/lib/grade';
import { createLogger } from '@/lib/logger';
import {
  enforceRateLimit,
  getClientIp,
  isRateLimitExceeded,
  recordFailureAndCheckThreshold,
} from '@/lib/rate-limit';
import { normalizeFullNameForMatch } from '@/lib/student-identity';
import {
  createServerSupabaseClient,
  createServiceRoleClient,
} from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validation/auth';

const log = createLogger('api:auth:login');

export const runtime = 'nodejs';

const INVALID_CREDENTIALS_MESSAGE = 'Ad soyad veya şifre hatalı.';
const RATE_LIMIT_MESSAGE =
  'Çok fazla giriş denemesi yapıldı. Lütfen birkaç dakika sonra tekrar deneyin.';
const LOGIN_UNAVAILABLE_MESSAGE =
  'Giriş şu anda doğrulanamıyor. Lütfen tekrar deneyin.';

const SUPPORT_CODE_CREDENTIALS = 'AUTH-CRED';
const SUPPORT_CODE_RATE_LIMIT = 'AUTH-RATE';

// Okul ağında 30 kişilik sınıf aynı NAT IP'sini paylaşabilir; oturum ucu ile uyumlu.
const IP_RATE_LIMIT = { limit: 60, windowSeconds: 60, failClosed: true };
// Aynı IP'den aynı hesaba kaba kuvvet denemesini sınırlar (normal / adaptif sıkılaştırma).
const NAME_IP_RATE_LIMIT = { limit: 10, windowSeconds: 300, failClosed: true };
const NAME_IP_TIGHTENED_RATE_LIMIT = {
  limit: 3,
  windowSeconds: 300,
  failClosed: true,
};
// Yalnız BAŞARISIZ denemeleri sayar; eşik dolduğunda hesap kilitlenmez, NAME_IP 10 → 3'e daralır.
const NAME_GLOBAL_FAILURE_LIMIT = {
  limit: 30,
  windowSeconds: 300,
  failClosed: true,
};

const noStore = { 'Cache-Control': 'no-store' };

const errorResponse = (
  message: string,
  status: number,
  code: string,
  supportCode?: string,
) =>
  NextResponse.json(
    {
      error: {
        message,
        code,
        ...(supportCode ? { supportCode } : {}),
      },
    },
    { status, headers: noStore },
  );

const invalidCredentialsResponse = () =>
  errorResponse(
    INVALID_CREDENTIALS_MESSAGE,
    401,
    'invalid_credentials',
    SUPPORT_CODE_CREDENTIALS,
  );

const rateLimitedResponse = (retryAfterHeader?: string | null) =>
  NextResponse.json(
    {
      error: {
        message: RATE_LIMIT_MESSAGE,
        code: 'rate_limited',
        supportCode: SUPPORT_CODE_RATE_LIMIT,
      },
    },
    {
      status: 429,
      headers: {
        ...noStore,
        ...(retryAfterHeader ? { 'Retry-After': retryAfterHeader } : {}),
      },
    },
  );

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

const tryCreateServiceRoleClient = () => {
  try {
    return createServiceRoleClient();
  } catch {
    return null;
  }
};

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
    await recordAuthStageEvent(tryCreateServiceRoleClient(), {
      stage: 'rate_limited',
      route: '/api/auth/login',
    });
    return rateLimitedResponse(ipLimited.headers.get('Retry-After'));
  }

  const body = (await request.json().catch(() => null)) as unknown;
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse('Geçersiz giriş bilgileri.', 400, 'invalid_payload');
  }

  const displayName = parsed.data.fullName.trim();
  const nameNormalized = normalizeFullNameForMatch(displayName);
  const canonicalSlug = canonicalAuthSlug(displayName);
  if (!nameNormalized || !canonicalSlug) {
    return invalidCredentialsResponse();
  }

  // Redis anahtarında ve günlüklerde öğrenci adı/IP yerine sunucu sırlı HMAC-SHA256 tutulur.
  const nameGlobalKey = hmacAuthKey('login-name', canonicalSlug);
  const nameIpKey = hmacAuthKey(
    'login-name-ip',
    `${clientIp}:${canonicalSlug}`,
  );

  // Adaptif hız sınırı: küresel başarısızlık eşiği (30/5dk) dolduysa hesap kilitlenmez;
  // IP+ad kovası 10 → 3 / 5dk seviyesine daraltılır.
  const globalFailuresExceeded = await isRateLimitExceeded(
    'auth-login-name-failure',
    nameGlobalKey,
    NAME_GLOBAL_FAILURE_LIMIT,
  );
  const effectiveNameIpLimit = globalFailuresExceeded
    ? NAME_IP_TIGHTENED_RATE_LIMIT
    : NAME_IP_RATE_LIMIT;

  const nameIpLimited = await enforceRateLimit(
    'auth-login-name-ip',
    nameIpKey,
    effectiveNameIpLimit,
  );
  if (nameIpLimited) {
    await recordAuthStageEvent(tryCreateServiceRoleClient(), {
      stage: 'rate_limited',
      route: '/api/auth/login',
      identifierSlug: canonicalSlug,
    });
    return rateLimitedResponse(nameIpLimited.headers.get('Retry-After'));
  }

  try {
    const adminSupabase = createServiceRoleClient();
    const resolved = await resolveStudentAuthTarget(adminSupabase, displayName);

    if (resolved.status === 'error') {
      log.error('resolve_student_auth RPC failed during login', undefined, {
        code: resolved.error.code,
      });
      return errorResponse(LOGIN_UNAVAILABLE_MESSAGE, 503, 'login_unavailable');
    }

    if (resolved.status === 'no_match') {
      await recordFailureAndCheckThreshold(
        'auth-login-name-failure',
        nameGlobalKey,
        NAME_GLOBAL_FAILURE_LIMIT,
      );
      await recordAuthStageEvent(adminSupabase, {
        stage: 'login_no_match',
        route: '/api/auth/login',
        identifierSlug: canonicalSlug,
      });
      return invalidCredentialsResponse();
    }

    if (resolved.status === 'multi_match') {
      await recordFailureAndCheckThreshold(
        'auth-login-name-failure',
        nameGlobalKey,
        NAME_GLOBAL_FAILURE_LIMIT,
      );
      log.warn('Multiple profile matches during server login', {
        count: resolved.count,
      });
      await recordAuthStageEvent(adminSupabase, {
        stage: 'login_multi_match',
        route: '/api/auth/login',
        identifierSlug: canonicalSlug,
      });
      return invalidCredentialsResponse();
    }

    const authClient = createServerSupabaseClient();
    const { data: signInData, error: signInError } =
      await authClient.auth.signInWithPassword({
        email: resolved.target.email,
        password: parsed.data.password,
      });

    if (signInError) {
      if (isInvalidCredentialsError(signInError)) {
        await recordFailureAndCheckThreshold(
          'auth-login-name-failure',
          nameGlobalKey,
          NAME_GLOBAL_FAILURE_LIMIT,
        );
        await recordAuthStageEvent(adminSupabase, {
          stage: 'login_bad_password',
          route: '/api/auth/login',
          identifierSlug: canonicalSlug,
        });
        return invalidCredentialsResponse();
      }
      if (isRateLimitError(signInError)) {
        await recordAuthStageEvent(adminSupabase, {
          stage: 'rate_limited',
          route: '/api/auth/login',
          identifierSlug: canonicalSlug,
        });
        return rateLimitedResponse();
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

    // Eksik profil satırını (ör. eski kesintili kayıt) oturum açıldığında idempotent onar.
    const signedInUser = signInData.user;
    if (signedInUser?.id && typeof adminSupabase.from === 'function') {
      try {
        const { data: existingProfile } = await adminSupabase
          .from('profiles')
          .select('id')
          .eq('id', signedInUser.id)
          .maybeSingle();

        if (!existingProfile) {
          const metadata = (signedInUser.user_metadata ?? {}) as {
            name?: unknown;
            grade?: unknown;
          };
          const profileName =
            typeof metadata.name === 'string' && metadata.name.trim().length > 0
              ? metadata.name.trim()
              : resolved.target.name || displayName;
          let storedGrade = 5;
          try {
            storedGrade = toStoredGrade(metadata.grade);
          } catch {
            storedGrade = 5;
          }

          await adminSupabase.from('profiles').upsert(
            {
              id: signedInUser.id,
              name: profileName,
              name_normalized: normalizeFullNameForMatch(profileName),
              email: signedInUser.email ?? resolved.target.email,
              grade: storedGrade,
              created_at: new Date().toISOString(),
            },
            { onConflict: 'id', ignoreDuplicates: true },
          );
        }
      } catch (repairError) {
        log.warn('Login profile self-heal failed', {
          errorName:
            repairError instanceof Error
              ? repairError.name
              : typeof repairError,
        });
      }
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
