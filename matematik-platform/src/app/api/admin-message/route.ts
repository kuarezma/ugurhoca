import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/api-auth';
import { createLogger } from '@/lib/logger';
import { adminMessageSchema } from '@/lib/route-schemas';
import { isSafeStorageObjectPath } from '@/lib/storage/private-files';
import {
  ADMIN_MESSAGE_BROADCAST_EVENT,
  getStudentMessagesChannelName,
} from '@/lib/realtime/studentMessagesChannel';
import { enforceRateLimit } from '@/lib/rate-limit';

const log = createLogger('admin-message');

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) {
      return auth.error;
    }

    const { user, serviceRole: adminClient } = auth;

    const limited = await enforceRateLimit('admin-message', user.id, {
      limit: 20,
      windowSeconds: 60,
    });
    if (limited) {
      return limited;
    }

    const body = await request.json().catch(() => null);
    const parsed = adminMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'Geçersiz mesaj isteği.',
        },
        { status: 400 },
      );
    }
    const {
      attachments,
      student_id,
      student_name,
      title,
      message,
      sender_id,
      sender_name,
      image_url,
    } = parsed.data;

    for (const attachment of attachments) {
      if (attachment.path.split('/')[0] !== student_id) {
        return NextResponse.json(
          { error: 'Ek dosyalar ilgili öğrencinin klasöründe olmalıdır.' },
          { status: 400 },
        );
      }
    }

    const trimmedImageUrl = image_url?.trim() || '';
    if (
      trimmedImageUrl &&
      isSafeStorageObjectPath(trimmedImageUrl) &&
      trimmedImageUrl.split('/')[0] !== student_id
    ) {
      return NextResponse.json(
        { error: 'Görsel yolu ilgili öğrencinin klasöründe olmalıdır.' },
        { status: 400 },
      );
    }

    const firstImageAttachment = attachments.find(
      (attachment) => attachment.kind === 'image',
    );
    const resolvedImageRef =
      trimmedImageUrl || firstImageAttachment?.path || null;

    const notification = {
      user_id: student_id,
      title: title?.trim() || "Uğur Hoca'dan Mesaj",
      message: message?.trim(),
      type: 'admin-message',
      is_read: false,
      metadata: {
        ...(attachments.length > 0 ? { attachments } : {}),
        sender_id: sender_id || 'admin',
        sender_name: sender_name || 'Uğur Hoca',
        student_name,
        sent_at: new Date().toISOString(),
        image_url: resolvedImageRef,
      },
    };

    const { data: inserted, error } = await adminClient
      .from('notifications')
      .insert(notification)
      .select('*')
      .single();

    if (error) {
      log.error('Admin message insert error', error);
      return NextResponse.json(
        { error: 'Mesaj gönderilemedi.' },
        { status: 500 },
      );
    }

    try {
      const broadcastChannel = adminClient.channel(
        getStudentMessagesChannelName(student_id),
      );
      try {
        const sendResult = await broadcastChannel.httpSend(
          ADMIN_MESSAGE_BROADCAST_EVENT,
          inserted,
        );
        if (!sendResult?.success) {
          log.warn('Admin mesajı realtime broadcast tamamlanamadı', {
            status: sendResult?.status,
            error: sendResult?.error,
          });
        }
      } finally {
        if (typeof adminClient.removeChannel === 'function') {
          await adminClient
            .removeChannel(broadcastChannel)
            .catch(() => undefined);
        }
      }
    } catch (broadcastError) {
      log.warn('Admin mesajı realtime broadcast hatası', {
        error: String(broadcastError),
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    log.error('Admin message route error', err);
    return NextResponse.json({ error: 'Sunucu hatası.' }, { status: 500 });
  }
}
