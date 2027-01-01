import { NextResponse } from 'next/server';
import {
  canonicalAuthSlug,
  hmacAuthKey,
  recordAuthStageEvent,
  resolveStudentAuthTarget,
} from '@/lib/auth-server';
import {
  DEFAULT_FROM_ADDRESS,
  escapeEmailHtml,
  sendEmailNotification,
} from '@/lib/email';
import { createLogger } from '@/lib/logger';
import { forgotPasswordSchema } from '@/lib/route-schemas';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import { ADMIN_EMAIL } from '@/lib/admin';
import { SITE_URL } from '@/lib/site-metadata';
import { createServiceRoleClient } from '@/lib/supabase/server';

const log = createLogger('api:auth:forgot-password');

export const runtime = 'nodejs';

const IP_RATE_LIMIT = { limit: 30, windowSeconds: 60, failClosed: true };
const IDENTIFIER_RATE_LIMIT = {
  limit: 3,
  windowSeconds: 900,
  failClosed: true,
};

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateLimited = await enforceRateLimit(
      'forgot-password',
      clientIp,
      IP_RATE_LIMIT,
    );
    if (rateLimited) {
      try {
        await recordAuthStageEvent(createServiceRoleClient(), {
          stage: 'rate_limited',
          route: '/api/auth/forgot-password',
        });
      } catch {
        // Servis yapılandırması yoksa hız sınırı yanıtını yine dön.
      }
      return rateLimited;
    }

    const body = await request.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Geçersiz istek.' },
        { status: 400 },
      );
    }

    const { identifier } = parsed.data;
    const isEmailInput = identifier.includes('@');

    let adminClient: ReturnType<typeof createServiceRoleClient>;
    try {
      adminClient = createServiceRoleClient();
    } catch (e) {
      log.error('Supabase admin client error', e);
      return NextResponse.json(
        { error: 'Sunucu yapılandırması eksik.' },
        { status: 500 },
      );
    }

    const canonicalSlug = canonicalAuthSlug(identifier);
    if (canonicalSlug) {
      const identifierLimited = await enforceRateLimit(
        'forgot-password-name',
        hmacAuthKey('forgot-name', canonicalSlug),
        IDENTIFIER_RATE_LIMIT,
      );
      if (identifierLimited) {
        await recordAuthStageEvent(adminClient, {
          stage: 'rate_limited',
          route: '/api/auth/forgot-password',
          identifierSlug: canonicalSlug,
        });
        return identifierLimited;
      }
    }

    let targetEmail = '';
    let studentName = '';
    let studentId = '';

    const genericResponse = () =>
      NextResponse.json({
        success: true,
        message:
          'Talebiniz alındı. Bu ad soyad veya e-posta ile kayıtlı bir hesap varsa, sıfırlama bilgisi kısa süre içinde iletilecek. Hesabınız yoksa veya bilgileri hatalı girdiyseniz herhangi bir işlem yapılmaz.',
      });

    if (isEmailInput) {
      targetEmail = identifier.toLowerCase().trim();
      const { data: profile } = await adminClient
        .from('profiles')
        .select('id, name, email')
        .eq('email', targetEmail)
        .maybeSingle();

      if (profile) {
        studentName = profile.name || '';
        studentId = profile.id;
      } else {
        await recordAuthStageEvent(adminClient, {
          stage: 'forgot_no_match',
          route: '/api/auth/forgot-password',
          identifierSlug: canonicalSlug || undefined,
        });
        targetEmail = '';
      }
    } else {
      const displayName = identifier.trim();
      studentName = displayName;
      const resolved = await resolveStudentAuthTarget(adminClient, displayName);

      if (resolved.status === 'error') {
        log.error('resolve_student_auth RPC error', resolved.error);
      } else if (resolved.status === 'no_match') {
        await recordAuthStageEvent(adminClient, {
          stage: 'forgot_no_match',
          route: '/api/auth/forgot-password',
          identifierSlug: canonicalSlug || undefined,
        });
      } else if (resolved.status === 'multi_match') {
        await recordAuthStageEvent(adminClient, {
          stage: 'forgot_multi_match',
          route: '/api/auth/forgot-password',
          identifierSlug: canonicalSlug || undefined,
        });
      } else {
        targetEmail = resolved.target.email;
        studentId = resolved.target.id;
        studentName = resolved.target.name || displayName;
      }
    }

    if (!targetEmail) {
      return genericResponse();
    }

    const isLocalStudentEmail = targetEmail.endsWith('@ugurhoca.local');

    if (isLocalStudentEmail) {
      // 1. Önce e-postadan tamamen bağımsız olarak veritabanı talebi oluşturulur.
      if (studentId) {
        const { error: insertError } = await adminClient
          .from('password_reset_requests')
          .insert({ student_id: studentId });
        // Açık talep zaten varsa kısmi tekil indeks (23505) idempotent kabul edilir.
        if (insertError && insertError.code !== '23505') {
          log.warn('password_reset_requests insert failed', {
            code: insertError.code,
          });
        }
      }

      await recordAuthStageEvent(adminClient, {
        stage: 'forgot_queued',
        route: '/api/auth/forgot-password',
        identifierSlug: canonicalSlug || undefined,
      });

      // 2. Ardından ortak e-posta bildirimi ile öğretmene haber verilir.
      const adminEmail = process.env.ADMIN_EMAIL || ADMIN_EMAIL;
      const mailResult = await sendEmailNotification({
        from: DEFAULT_FROM_ADDRESS,
        to: adminEmail,
        subject: `🔑 Şifre Sıfırlama Talebi: ${studentName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #4f46e5; margin-top: 0;">Şifre Sıfırlama Talebi</h2>
            <p><strong>Öğrenci:</strong> ${escapeEmailHtml(studentName)}</p>
            <p><strong>Sistem E-postası:</strong> ${escapeEmailHtml(targetEmail)}</p>
            ${studentId ? `<p><strong>Öğrenci ID:</strong> ${escapeEmailHtml(studentId)}</p>` : ''}
            <p>Öğrenciniz giriş şifresini unuttuğunu bildirdi. Admin panelinden tek tıkla öğrencinin şifresini sıfırlayabilirsiniz.</p>
            <div style="margin-top: 24px;">
              <a href="${SITE_URL}/admin" style="background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">Admin Paneline Git</a>
            </div>
          </div>
        `,
      });

      if (!mailResult.delivered) {
        log.warn('Password reset notification email not delivered', {
          skipped: Boolean(mailResult.skipped),
          error: mailResult.error,
        });
      }

      return genericResponse();
    }

    const { error: resetError } = await adminClient.auth.resetPasswordForEmail(
      targetEmail,
      {
        redirectTo: `${SITE_URL}/sifre-sifirla`,
      },
    );

    if (resetError) {
      log.error('resetPasswordForEmail error', resetError);
      return NextResponse.json(
        {
          error:
            'Şifre sıfırlama bağlantısı gönderilemedi. Lütfen daha sonra tekrar deneyin.',
        },
        { status: 500 },
      );
    }

    return genericResponse();
  } catch (error) {
    log.error('Unexpected error in forgot-password', error);
    return NextResponse.json(
      { error: 'Beklenmeyen bir hata oluştu.' },
      { status: 500 },
    );
  }
}
