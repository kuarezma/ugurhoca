import { z } from 'zod';
import { apiError, apiOk } from '@/lib/api-response';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { createLogger } from '@/lib/logger';

const log = createLogger('auth-lookup');

const lookupSchema = z.object({
  action: z.literal('register'),
  email: z.string().trim().email().max(254),
  nameNormalized: z.string().trim().min(1).max(160),
});

const isSameOriginRequest = (request: Request) => {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin') {
    return false;
  }

  const origin = request.headers.get('origin');
  return Boolean(origin) && origin === new URL(request.url).origin;
};

/**
 * Kayıt öncesi isim/e-posta varlık kontrolünü (e-posta döndürmeden)
 * IP başına hız sınırlı sunucu ucundan gerçekleştirir.
 * Giriş araması /api/auth/login ucuna taşındı.
 */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return apiError('İstek kaynağı doğrulanamadı.', 403, 'forbidden');
  }

  const limited = await enforceRateLimit('auth-lookup', getClientIp(request), {
    limit: 20,
    windowSeconds: 60,
    failClosed: true,
  });
  if (limited) {
    return limited;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Geçersiz istek gövdesi.', 400, 'invalid_json');
  }

  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return apiError('Geçersiz arama parametreleri.', 400, 'invalid_payload');
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.rpc('profile_exists_for_register', {
    p_email: parsed.data.email,
    p_name_normalized: parsed.data.nameNormalized,
  });
  if (error) {
    log.error('profile_exists_for_register RPC failed', {
      error: error.message,
    });
    return apiError(
      'Kayıt kontrolü yapılamadı. Lütfen tekrar dene.',
      500,
      'lookup_failed',
    );
  }
  return apiOk({ existsReason: data ?? null });
}
