import { NextResponse } from 'next/server';
import {
  canonicalAuthSlug,
  isSameOriginRequest,
  recordAuthStageEvent,
} from '@/lib/auth-server';
import { LEGAL_TEXT_VERSION } from '@/lib/legal';
import { createLogger } from '@/lib/logger';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  normalizeFullNameForMatch,
  studentLoginEmail,
} from '@/lib/student-identity';
import {
  createServerSupabaseClient,
  createServiceRoleClient,
} from '@/lib/supabase/server';
import { serverRegisterSchema } from '@/lib/validation/auth';

const log = createLogger('api:auth:register');

export const runtime = 'nodejs';

const IP_RATE_LIMIT = { limit: 60, windowSeconds: 60, failClosed: true };
const ACCOUNT_EXISTS_MESSAGE =
  'Bu ad soyad ile zaten hesap var. Aynı isimde farklı bir öğrenciysen adının sonuna sınıfını ekleyerek (örn: Ahmet Yılmaz 8-A) kayıt olabilirsin. Şifreni unuttuysan öğretmenine başvurabilirsin.';

const noStore = { 'Cache-Control': 'no-store' };

const errorResponse = (message: string, status: number, code: string) =>
  NextResponse.json({ error: { message, code } }, { status, headers: noStore });

const isDuplicateAuthError = (error: {
  code?: string;
  message?: string;
}): boolean => {
  const code = (error.code ?? '').toLowerCase();
  const message = (error.message ?? '').toLowerCase();
  return (
    code === 'email_exists' ||
    code === 'user_already_exists' ||
    code === '23505' ||
    message.includes('already registered') ||
    message.includes('already exists') ||
    message.includes('duplicate key')
  );
};

async function rollbackCreatedUser(
  adminSupabase: ReturnType<typeof createServiceRoleClient>,
  userId: string,
) {
  try {
    const { error: deleteError } =
      await adminSupabase.auth.admin.deleteUser(userId);
    if (deleteError) {
      log.error('register_rollback_failed', deleteError, { userId });
    }
  } catch (err) {
    log.error('register_rollback_failed', err, { userId });
  }
}

/**
 * Tek atomik sunucu kayıt ucu:
 * 1. Varlık kontrolü (profile_exists_for_register RPC)
 * 2. auth.admin.createUser (email_confirm: true)
 * 3. profiles insert
 * 4. consent_records insert (hata olursa auth kullanıcısını geri alır)
 * 5. signInWithPassword (yalnız bu son adım aksarsa hesap SİLİNMEZ; /giris?registered=1 yedeği döner)
 */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return errorResponse('İstek kaynağı doğrulanamadı.', 403, 'forbidden');
  }

  const clientIp = getClientIp(request);
  const ipLimited = await enforceRateLimit(
    'auth-register-ip',
    clientIp,
    IP_RATE_LIMIT,
  );
  if (ipLimited) {
    return ipLimited;
  }

  const body = (await request.json().catch(() => null)) as unknown;
  const parsed = serverRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message || 'Geçersiz kayıt bilgileri.',
      400,
      'invalid_payload',
    );
  }

  const displayName = parsed.data.fullName.trim();
  const nameNormalized = normalizeFullNameForMatch(displayName);
  const canonicalSlug = canonicalAuthSlug(displayName);
  const { grade, password, consentType } = parsed.data;

  let fakeEmail: string;
  try {
    fakeEmail = studentLoginEmail(displayName);
  } catch {
    return errorResponse('Ad soyadı geçerli değil.', 400, 'invalid_name');
  }

  try {
    const adminSupabase = createServiceRoleClient();

    const { data: existsReason, error: existsError } = await adminSupabase.rpc(
      'profile_exists_for_register',
      {
        p_email: fakeEmail,
        p_name_normalized: nameNormalized,
      },
    );

    if (existsError) {
      log.error('profile_exists_for_register RPC failed', existsError);
      return errorResponse(
        'Kayıt kontrolü yapılamadı. Lütfen tekrar deneyin.',
        500,
        'register_check_failed',
      );
    }

    if (existsReason) {
      await recordAuthStageEvent(adminSupabase, {
        stage: 'register_exists',
        route: '/api/auth/register',
        identifierSlug: canonicalSlug,
      });
      return errorResponse(ACCOUNT_EXISTS_MESSAGE, 409, 'account_exists');
    }

    const { data: created, error: createError } =
      await adminSupabase.auth.admin.createUser({
        email: fakeEmail,
        password,
        email_confirm: true,
        user_metadata: {
          name: displayName,
          grade,
        },
      });

    if (createError || !created?.user?.id) {
      if (createError && isDuplicateAuthError(createError)) {
        await recordAuthStageEvent(adminSupabase, {
          stage: 'register_exists',
          route: '/api/auth/register',
          identifierSlug: canonicalSlug,
        });
        return errorResponse(ACCOUNT_EXISTS_MESSAGE, 409, 'account_exists');
      }
      log.error('auth.admin.createUser failed', createError);
      return errorResponse(
        'Kayıt oluşturulamadı. Lütfen tekrar deneyin.',
        500,
        'register_failed',
      );
    }

    const userId = created.user.id;
    const now = new Date().toISOString();

    const { error: profileError } = await adminSupabase
      .from('profiles')
      .insert({
        id: userId,
        name: displayName,
        name_normalized: nameNormalized,
        email: fakeEmail,
        grade,
        created_at: now,
      });

    if (profileError) {
      log.error('profiles insert failed during register', profileError, {
        userId,
      });
      await rollbackCreatedUser(adminSupabase, userId);
      if (isDuplicateAuthError(profileError)) {
        await recordAuthStageEvent(adminSupabase, {
          stage: 'register_exists',
          route: '/api/auth/register',
          identifierSlug: canonicalSlug,
        });
        return errorResponse(ACCOUNT_EXISTS_MESSAGE, 409, 'account_exists');
      }
      return errorResponse(
        'Profil oluşturulamadı. Lütfen tekrar deneyin.',
        500,
        'profile_insert_failed',
      );
    }

    const { error: consentError } = await adminSupabase
      .from('consent_records')
      .insert({
        user_id: userId,
        consent_type: consentType,
        text_version: LEGAL_TEXT_VERSION,
      });

    if (consentError) {
      log.error('consent_records insert failed during register', consentError, {
        userId,
      });
      const { error: profileDelErr } = await adminSupabase
        .from('profiles')
        .delete()
        .eq('id', userId);
      if (profileDelErr) {
        log.error('register_rollback_failed', profileDelErr, {
          userId,
          step: 'profile',
        });
      }
      await rollbackCreatedUser(adminSupabase, userId);
      return errorResponse(
        'Aydınlatma onayı kaydedilemedi. Lütfen tekrar deneyin.',
        500,
        'consent_insert_failed',
      );
    }

    // Son adım: otomatik oturum aç. Yalnız bu adım aksarsa hesap SİLİNMEZ!
    try {
      const authClient = createServerSupabaseClient();
      const { data: signInData, error: signInError } =
        await authClient.auth.signInWithPassword({
          email: fakeEmail,
          password,
        });

      if (
        !signInError &&
        signInData?.session?.access_token &&
        signInData?.session?.refresh_token
      ) {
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
          { status: 201, headers: noStore },
        );
      }
    } catch (signInErr) {
      log.warn('register signInWithPassword fallback triggered', {
        errorName:
          signInErr instanceof Error ? signInErr.name : typeof signInErr,
      });
    }

    await recordAuthStageEvent(adminSupabase, {
      stage: 'register_signin_fallback',
      route: '/api/auth/register',
      identifierSlug: canonicalSlug,
    });

    return NextResponse.json(
      {
        ok: true,
        data: {
          registered: true,
          requiresLogin: true,
          redirectTo: '/giris?registered=1',
        },
      },
      { status: 201, headers: noStore },
    );
  } catch (error) {
    log.error('Unexpected error during register', error);
    return errorResponse(
      'Kayıt sırasında beklenmeyen bir hata oluştu.',
      500,
      'register_unexpected_error',
    );
  }
}
