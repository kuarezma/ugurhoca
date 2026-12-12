import { z } from 'zod';
import { apiError, apiOk } from '@/lib/api-response';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { createLogger } from '@/lib/logger';

const log = createLogger('auth-lookup');

const lookupSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('login'),
    nameNormalized: z.string().trim().min(1).max(160),
    displayName: z.string().trim().min(1).max(160),
  }),
  z.object({
    action: z.literal('register'),
    email: z.string().trim().email().max(254),
    nameNormalized: z.string().trim().min(1).max(160),
  }),
]);

/**
 * Giriş ve kayıt öncesi isim/e-posta kontrolünü `anon` veritabanı RPC'si
 * yerine IP başına hız sınırlı (rate-limited) sunucu ucundan gerçekleştirir.
 */
export async function POST(request: Request) {
  const limited = await enforceRateLimit(
    'auth-lookup',
    getClientIp(request),
    { limit: 20, windowSeconds: 60 },
  );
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

  if (parsed.data.action === 'login') {
    const { data, error } = await supabase.rpc('find_login_email', {
      p_name_normalized: parsed.data.nameNormalized,
      p_display_name: parsed.data.displayName,
    });
    if (error) {
      log.error('find_login_email RPC failed', { error: error.message });
      return apiError(
        'Hesap doğrulanırken bir hata oluştu. Lütfen tekrar dene.',
        500,
        'lookup_failed',
      );
    }
    return apiOk({ matches: (data ?? []) as Array<{ email: string }> });
  }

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
