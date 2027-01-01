import 'server-only';

import { createHmac } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createLogger } from '@/lib/logger';
import {
  canonicalRateLimitSlug,
  normalizeFullNameForMatch,
  studentLoginEmail,
} from '@/lib/student-identity';

const log = createLogger('auth-server');

const FALLBACK_HMAC_SECRET = 'ugurhoca-dev-auth-hmac-fallback';
let missingHmacSecretWarned = false;

export type StudentAuthTarget = {
  id: string;
  email: string;
  name: string;
  nameNormalized: string;
  matchKind: string;
};

export type ResolveStudentAuthResult =
  | { status: 'matched'; target: StudentAuthTarget }
  | { status: 'no_match' }
  | { status: 'multi_match'; count: number }
  | { status: 'error'; error: { code?: string; message?: string } };

type RpcClientLike = Pick<SupabaseClient, 'rpc'>;

type ResolveStudentAuthRow = {
  id?: string | null;
  email?: string | null;
  name?: string | null;
  name_normalized?: string | null;
  match_kind?: string | null;
};

/**
 * Login CSRF / çapraz kaynak koruması:
 * Sec-Fetch-Site varsa `same-origin` olmalı ve Origin başlığı istek kaynağıyla eşleşmeli.
 */
export function isSameOriginRequest(request: Request): boolean {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin') {
    return false;
  }

  const origin = request.headers.get('origin');
  if (!origin) {
    return false;
  }

  try {
    return origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

/** Türkçe → ASCII katlamalı kanonik kimlik anahtarı (student-identity ile ortak). */
export function canonicalAuthSlug(displayName: string): string {
  return canonicalRateLimitSlug(displayName);
}

function resolveHmacSecret(): string {
  const secret =
    process.env.AUTH_HMAC_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.CRON_SECRET;

  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === 'production' && !missingHmacSecretWarned) {
    missingHmacSecretWarned = true;
    log.warn(
      'AUTH_HMAC_SECRET / SUPABASE_SERVICE_ROLE_KEY / CRON_SECRET tanımsız; kararlı fallback anahtarı kullanılıyor.',
    );
  }

  return FALLBACK_HMAC_SECRET;
}

/**
 * Öğrenci adı veya IP gibi kişisel verileri Redis/log anahtarlarına düz metin
 * yazmadan, sunucu sırlı HMAC-SHA256 özetine (64 hex karakter) dönüştürür.
 */
export function hmacAuthKey(purpose: string, value: string): string {
  return createHmac('sha256', resolveHmacSecret())
    .update(`${purpose}:${value}`)
    .digest('hex');
}

/**
 * `resolve_student_auth` RPC üzerinden öğrenci giriş hedefini çözer
 * (exact_normalized → exact_display → ascii_email → tekil legacy K-1234).
 */
export async function resolveStudentAuthTarget(
  adminClient: RpcClientLike,
  displayName: string,
): Promise<ResolveStudentAuthResult> {
  const trimmedName = displayName.trim();
  const nameNormalized = normalizeFullNameForMatch(trimmedName);
  if (!nameNormalized) {
    return { status: 'no_match' };
  }

  let fallbackEmail: string | null = null;
  try {
    fallbackEmail = studentLoginEmail(trimmedName);
  } catch {
    fallbackEmail = null;
  }

  const { data, error } = await adminClient.rpc('resolve_student_auth', {
    p_name_normalized: nameNormalized,
    p_display_name: trimmedName,
    p_fallback_email: fallbackEmail,
  });

  if (error) {
    return {
      status: 'error',
      error: {
        code: error.code,
        message: error.message,
      },
    };
  }

  const rows = (Array.isArray(data) ? data : []) as ResolveStudentAuthRow[];
  if (rows.length === 0) {
    return { status: 'no_match' };
  }
  if (rows.length > 1) {
    return { status: 'multi_match', count: rows.length };
  }

  const row = rows[0];
  if (!row?.email) {
    return { status: 'no_match' };
  }

  return {
    status: 'matched',
    target: {
      id: typeof row.id === 'string' ? row.id : '',
      email: row.email,
      name: typeof row.name === 'string' ? row.name : '',
      nameNormalized:
        typeof row.name_normalized === 'string'
          ? row.name_normalized
          : nameNormalized,
      matchKind:
        typeof row.match_kind === 'string'
          ? row.match_kind
          : 'exact_normalized',
    },
  };
}

export type AuthStageEventInput = {
  stage: string;
  route: string;
  identifierSlug?: string;
};

/**
 * Kişisel veri sızdırmadan aşama teşhisi kaydeder:
 * - Log satırında yalnızca takma adlı 16 karakter HMAC özeti (`actorHash`) bulunur.
 * - `increment_auth_event_count` RPC'sini çağırır; hata olursa ana akışı bozmaz.
 */
export async function recordAuthStageEvent(
  adminClient: RpcClientLike | null | undefined,
  { stage, route, identifierSlug }: AuthStageEventInput,
): Promise<void> {
  const actorHash = identifierSlug
    ? hmacAuthKey('auth-log', identifierSlug).slice(0, 16)
    : undefined;

  log.info('auth_stage_event', {
    stage,
    route,
    ...(actorHash ? { actorHash } : {}),
  });

  if (!adminClient || typeof adminClient.rpc !== 'function') {
    return;
  }

  try {
    const result = await adminClient.rpc('increment_auth_event_count', {
      p_stage: stage,
    });
    if (result?.error) {
      log.warn('increment_auth_event_count failed', {
        stage,
        route,
        code: result.error.code,
      });
    }
  } catch (error) {
    log.warn('increment_auth_event_count threw', {
      stage,
      route,
      errorName: error instanceof Error ? error.name : typeof error,
    });
  }
}
