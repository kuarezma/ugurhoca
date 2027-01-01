import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getBearerOrCookieAccessToken } from '@/lib/api-auth';
import { isSameOriginRequest } from '@/lib/auth-server';
import { LEGAL_TEXT_VERSION } from '@/lib/legal';
import { createLogger } from '@/lib/logger';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  createServerSupabaseClient,
  createServiceRoleClient,
} from '@/lib/supabase/server';
import { consentTypeSchema } from '@/lib/validation/auth';

const log = createLogger('api:user:consent');

export const runtime = 'nodejs';

const noStore = { 'Cache-Control': 'no-store' };

const consentPostSchema = z.object({
  consentType: consentTypeSchema,
});

const RATE_LIMIT = { limit: 20, windowSeconds: 60, failClosed: true };

async function authenticateUser(request: Request) {
  const accessToken = await getBearerOrCookieAccessToken(request);
  if (!accessToken) {
    return {
      error: NextResponse.json(
        {
          error: { message: 'Oturum açmanız gerekiyor.', code: 'unauthorized' },
        },
        { status: 401, headers: noStore },
      ),
    } as const;
  }

  const supabase = createServerSupabaseClient(accessToken);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(accessToken);

  if (error || !user?.id) {
    return {
      error: NextResponse.json(
        {
          error: { message: 'Oturum doğrulanamadı.', code: 'invalid_session' },
        },
        { status: 401, headers: noStore },
      ),
    } as const;
  }

  return { user } as const;
}

export async function GET(request: Request) {
  const auth = await authenticateUser(request);
  if ('error' in auth && auth.error) {
    return auth.error;
  }

  try {
    const adminClient = createServiceRoleClient();
    const { data, error } = await adminClient
      .from('consent_records')
      .select('consent_type, accepted_at, text_version')
      .eq('user_id', auth.user.id)
      .eq('text_version', LEGAL_TEXT_VERSION)
      .is('revoked_at', null)
      .order('accepted_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      log.error('consent_records lookup failed', error);
      return NextResponse.json(
        {
          error: {
            message: 'Onay durumu alınamadı.',
            code: 'consent_read_failed',
          },
        },
        { status: 500, headers: noStore },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        data: {
          hasConsent: Boolean(data),
          textVersion: LEGAL_TEXT_VERSION,
          consentType: data?.consent_type ?? null,
          acceptedAt: data?.accepted_at ?? null,
        },
      },
      { headers: noStore },
    );
  } catch (error) {
    log.error('Unexpected GET /api/user/consent error', error);
    return NextResponse.json(
      { error: { message: 'Onay durumu alınamadı.', code: 'consent_error' } },
      { status: 500, headers: noStore },
    );
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: { message: 'İstek kaynağı doğrulanamadı.', code: 'forbidden' } },
      { status: 403, headers: noStore },
    );
  }

  const rateLimited = await enforceRateLimit(
    'user-consent',
    getClientIp(request),
    RATE_LIMIT,
  );
  if (rateLimited) {
    return rateLimited;
  }

  const auth = await authenticateUser(request);
  if ('error' in auth && auth.error) {
    return auth.error;
  }

  const body = (await request.json().catch(() => null)) as unknown;
  const parsed = consentPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          message: parsed.error.issues[0]?.message || 'Geçersiz onay türü.',
          code: 'invalid_payload',
        },
      },
      { status: 400, headers: noStore },
    );
  }

  const { consentType } = parsed.data;

  try {
    const adminClient = createServiceRoleClient();
    const { data: existing, error: selectError } = await adminClient
      .from('consent_records')
      .select('consent_type, accepted_at')
      .eq('user_id', auth.user.id)
      .eq('text_version', LEGAL_TEXT_VERSION)
      .is('revoked_at', null)
      .order('accepted_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (selectError) {
      log.error('consent_records existing check failed', selectError);
      return NextResponse.json(
        {
          error: {
            message: 'Onay kaydı kontrol edilemedi.',
            code: 'consent_check_failed',
          },
        },
        { status: 500, headers: noStore },
      );
    }

    if (existing) {
      return NextResponse.json(
        {
          ok: true,
          data: {
            hasConsent: true,
            textVersion: LEGAL_TEXT_VERSION,
            consentType: existing.consent_type,
          },
        },
        { headers: noStore },
      );
    }

    const { error: insertError } = await adminClient
      .from('consent_records')
      .insert({
        user_id: auth.user.id,
        consent_type: consentType,
        text_version: LEGAL_TEXT_VERSION,
      });

    if (insertError) {
      log.error('consent_records insert failed', insertError);
      return NextResponse.json(
        {
          error: {
            message: 'Onay kaydedilemedi.',
            code: 'consent_write_failed',
          },
        },
        { status: 500, headers: noStore },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        data: {
          hasConsent: true,
          textVersion: LEGAL_TEXT_VERSION,
          consentType,
        },
      },
      { headers: noStore },
    );
  } catch (error) {
    log.error('Unexpected POST /api/user/consent error', error);
    return NextResponse.json(
      { error: { message: 'Onay kaydedilemedi.', code: 'consent_error' } },
      { status: 500, headers: noStore },
    );
  }
}
