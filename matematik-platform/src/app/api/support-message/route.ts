import { isAdminEmail } from '@/lib/admin';
import { apiError, apiOk } from '@/lib/api-response';
import { createLogger } from '@/lib/logger';
import { enforceRateLimit } from '@/lib/rate-limit';
import { supportMessageSchema } from '@/lib/route-schemas';

const log = createLogger('support-message');
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
  buildSupportNotificationPayload,
  findActiveModerationAction,
  notifyAdminForSupportMessage,
  recordSelfCopyForStudent,
  sendSupportEmail,
  validateSupportAttachmentsOwnership,
} from '@/features/support/server/supportMessages';

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization');
  const accessToken = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';

  if (!accessToken) {
    return apiError('Oturum açmanız gerekiyor.', 401, 'missing_access_token');
  }

  const supabase = createServerSupabaseClient(accessToken);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser(accessToken);

  if (userError || !user?.id) {
    return apiError('Oturum açmanız gerekiyor.', 401, 'invalid_session');
  }

  const limited = await enforceRateLimit('support-message', user.id, {
    limit: 5,
    windowSeconds: 60,
  });
  if (limited) {
    return limited;
  }

  const body = await request.json().catch(() => null);
  const parsed = supportMessageSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      parsed.error.issues[0]?.message || 'Mesaj içeriği eksik.',
      400,
      'invalid_support_message',
    );
  }

  if (parsed.data.sender_id !== user.id) {
    return apiError('Geçersiz istek.', 403, 'sender_mismatch');
  }

  const ownership = validateSupportAttachmentsOwnership(
    parsed.data.attachments,
    user.id,
    { isAdmin: isAdminEmail(user.email) },
  );
  if (!ownership.ok) {
    return apiError(
      ownership.message || 'Geçersiz ek dosya yolu.',
      403,
      'forbidden_attachment_path',
    );
  }

  const { data: adminIdFromRpc } = await supabase.rpc('get_admin_profile_id');
  const adminId = (adminIdFromRpc as string | null) || 'admin-1';

  const activeAction = await findActiveModerationAction(
    supabase,
    adminId,
    parsed.data.sender_id,
  );

  if (activeAction?.action === 'block') {
    return apiError(
      'Mesaj gönderim hakkınız kaldırıldı.',
      403,
      'support_blocked',
    );
  }

  if (activeAction?.action === 'mute') {
    return apiError(
      'Geçici olarak mesaj gönderemezsiniz.',
      403,
      'support_muted',
    );
  }

  try {
    const payload = buildSupportNotificationPayload(parsed.data, request);

    await notifyAdminForSupportMessage(supabase, adminId, payload);

    let selfCopy: unknown = null;
    try {
      selfCopy = await recordSelfCopyForStudent(supabase, payload);
    } catch (selfCopyError) {
      log.warn('Öğrencinin kendi mesaj kopyası yazılamadı', {
        error: String(selfCopyError),
      });
    }

    try {
      await sendSupportEmail(parsed.data);
    } catch (emailError) {
      log.warn('Destek e-postası gönderilemedi', { error: String(emailError) });
    }

    return apiOk({ ok: true, message: selfCopy });
  } catch (error) {
    log.error('Destek mesajı kaydedilemedi', error);
    return apiError('Mesaj gönderilemedi.', 500, 'support_message_failed');
  }
}
