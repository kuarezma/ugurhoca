import type { SupabaseClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { escapeEmailHtml } from '@/lib/email';
import { getResendApiKey } from '@/lib/env.server';
import { isSafeStorageObjectPath } from '@/lib/storage/private-files';
import type { SupportAttachment } from '@/types';

export const validateSupportAttachmentsOwnership = (
  attachments: SupportAttachment[],
  verifiedUserId: string,
  options: { isAdmin?: boolean } = {},
): { message?: string; ok: boolean } => {
  for (const attachment of attachments) {
    if (!isSafeStorageObjectPath(attachment.path)) {
      return {
        message: 'Geçersiz ek dosya yolu.',
        ok: false,
      };
    }

    if (!options.isAdmin) {
      const folderOwner = attachment.path.split('/')[0];
      if (!verifiedUserId || folderOwner !== verifiedUserId) {
        return {
          message: 'Yalnızca kendi yüklediğiniz ekleri gönderebilirsiniz.',
          ok: false,
        };
      }
    }
  }

  return { ok: true };
};

type SupportBody = {
  attachments: SupportAttachment[];
  sender_email?: string;
  sender_id: string;
  sender_name?: string;
  text: string;
};

type ModerationAction = {
  action?: 'block' | 'mute';
  expires_at?: string;
  sender_id?: string;
};

export const getClientIp = (request: Request) => {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');

  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }

  return realIp || 'unknown';
};

export const parseModerationPayload = (value: string | null) => {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as ModerationAction;
  } catch {
    return null;
  }
};

export const findActiveModerationAction = async (
  supabase: SupabaseClient,
  adminId: string,
  senderId: string,
) => {
  const { data: moderationRows } = await supabase
    .from('notifications')
    .select('message,created_at')
    .eq('user_id', adminId)
    .eq('type', 'moderation')
    .order('created_at', { ascending: false })
    .limit(200);

  return (moderationRows || [])
    .map((row) => parseModerationPayload(row.message))
    .find((entry) => {
      if (!entry || entry.sender_id !== senderId) {
        return false;
      }

      if (entry.action === 'block') {
        return true;
      }

      if (entry.action === 'mute') {
        return Boolean(
          entry.expires_at && new Date(entry.expires_at).getTime() > Date.now(),
        );
      }

      return false;
    });
};

export const buildSupportNotificationPayload = (
  body: SupportBody,
  request: Request,
) => ({
  attachments: body.attachments,
  created_at: new Date().toISOString(),
  metadata: {
    ip: getClientIp(request),
    user_agent: request.headers.get('user-agent') || 'unknown',
  },
  sender_email: body.sender_email || '',
  sender_id: body.sender_id,
  sender_name: body.sender_name || 'Öğrenci',
  text: body.text,
});

export const notifyAdminForSupportMessage = async (
  supabase: SupabaseClient,
  adminId: string,
  payload: ReturnType<typeof buildSupportNotificationPayload>,
) => {
  const { error } = await supabase.from('notifications').insert([
    {
      message: JSON.stringify(payload),
      title: `${payload.sender_name || 'Bir öğrenci'} sana yazdı`,
      type: 'message',
      user_id: adminId,
    },
  ]);

  if (error) {
    throw error;
  }
};

export const recordSelfCopyForStudent = async (
  supabase: SupabaseClient,
  payload: ReturnType<typeof buildSupportNotificationPayload>,
) => {
  const firstImage = payload.attachments.find(
    (attachment) => attachment.kind === 'image',
  );
  const attachmentNames = payload.attachments
    .map((attachment) => attachment.name)
    .filter(Boolean)
    .join(', ');
  const messageText =
    payload.text || (attachmentNames ? `[Dosya eki: ${attachmentNames}]` : '');

  const { data, error } = await supabase
    .from('notifications')
    .insert([
      {
        is_read: true,
        message: messageText,
        metadata: {
          attachments: payload.attachments,
          image_url: firstImage?.path || firstImage?.url || null,
          sender_id: payload.sender_id,
          sender_name: payload.sender_name || 'Sen',
        },
        title: 'Uğur Hoca için mesajın',
        type: 'sent-message',
        user_id: payload.sender_id,
      },
    ])
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const sendSupportEmail = async (
  body: SupportBody,
  adminUrl = 'https://ugurhoca.com/admin',
) => {
  const resendApiKey = getResendApiKey();

  if (!resendApiKey) {
    return;
  }

  const resend = new Resend(resendApiKey);
  const emailText =
    body.text ||
    (body.attachments.length > 0
      ? `[Dosya eki: ${body.attachments.map((attachment) => attachment.name).join(', ')}]`
      : '');
  const truncatedText =
    emailText.length > 200 ? `${emailText.slice(0, 200)}...` : emailText;
  const safeName = escapeEmailHtml(body.sender_name || 'İsimsiz');
  const safeEmail = body.sender_email ? escapeEmailHtml(body.sender_email) : '';
  const safeText = escapeEmailHtml(truncatedText).replace(/\n/g, '<br/>');
  const safeAttachmentNames = escapeEmailHtml(
    body.attachments.map((attachment) => attachment.name).join(', '),
  );

  await resend.emails.send({
    from: 'Uğur Hoca Matematik <noreply@resend.dev>',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 20px;">📩 Yeni Mesaj Aldınız</h1>
        </div>
        <div style="background: #f8fafc; padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
          <p style="margin: 0 0 8px; color: #64748b; font-size: 14px;"><strong>Öğrenci:</strong> ${safeName}</p>
          ${safeEmail ? `<p style="margin: 0 0 16px; color: #64748b; font-size: 14px;"><strong>E-posta:</strong> ${safeEmail}</p>` : '<br/>'}
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
            <p style="margin: 0; color: #1e293b; font-size: 15px; line-height: 1.6;">${safeText}</p>
          </div>
          ${body.attachments.length > 0 ? `<p style="color: #64748b; font-size: 13px; margin-bottom: 16px;"><strong>Ekler:</strong> ${safeAttachmentNames}</p>` : ''}
          <a href="${adminUrl}" style="display: inline-block; background: #667eea; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">Admin Panele Git</a>
        </div>
      </div>
    `,
    subject: `📩 Yeni mesaj: ${body.sender_name || 'Bir öğrenci'}`,
    to: ['yasayanugur@gmail.com'],
  });
};
