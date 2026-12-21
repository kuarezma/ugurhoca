import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getBearerOrCookieAccessToken } from '@/lib/api-auth';
import { enforceRateLimit, getClientIp } from '@/lib/rate-limit';
import { createLogger } from '@/lib/logger';
import { removeUserFiles } from '@/features/account/server/removeUserFiles';

const log = createLogger('api:delete-account');

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const rateLimitResponse = await enforceRateLimit(
    'user_delete_account',
    getClientIp(request),
    { limit: 3, windowSeconds: 60, failClosed: true },
  );
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  try {
    const token = await getBearerOrCookieAccessToken(request);
    if (!token) {
      return NextResponse.json(
        { error: 'Yetkilendirme başlığı (Bearer token) gerekli.' },
        { status: 401 },
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: 'Sunucu Supabase yapılandırması eksik.' },
        { status: 500 },
      );
    }

    if (!serviceRoleKey) {
      log.error(
        'SUPABASE_SERVICE_ROLE_KEY eksik: hesap silme servisi yapılandırılmamış',
      );
      return NextResponse.json(
        { error: 'Hesap silme servisi şu anda yapılandırılmamış.' },
        { status: 503 },
      );
    }

    // 1. Kullanıcı tokenını doğrula
    const userClient = createClient(supabaseUrl, supabaseAnonKey);
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser(token);

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Geçersiz veya süresi dolmuş kullanıcı oturumu.' },
        { status: 401 },
      );
    }

    const userId = user.id;
    log.info('Kullanıcı self-servis hesap silme talebi aldı', { userId });

    // 2. Service Role client ile kullanıcı verilerini temizle
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Kullanıcıya ait veri tutan tüm tablolar. Bazıları artık DB seviyesinde
    // ON DELETE CASCADE ile de korunuyor (bkz. migration
    // 20260907090000_cascade_delete_user_owned_tables.sql) — buradaki
    // açık silme, o migration henüz uygulanmamış bir ortamda da hesap
    // silmenin eksiksiz çalışmasını garanti eden bağımsız bir savunma
    // katmanıdır. Sıra: bağımlı tablolar → profil → auth hesabı. Bir adım
    // başarısız olursa sonrakiler çalışmaz; profil ve hesap yerinde kalır,
    // kullanıcı talebi tekrar edebilir (bağımlı silmeler idempotenttir).
    // Profil bağımlılarla aynı anda silinirse, bağımlı bir tablo hata
    // verdiğinde hesap profilsiz kalırdı.
    const deletions: Array<{
      table: string;
      run: () => PromiseLike<{ error: { message: string } | null }>;
    }> = [
      {
        table: 'assignment_submissions',
        run: () =>
          adminClient
            .from('assignment_submissions')
            .delete()
            .eq('student_id', userId),
      },
      {
        table: 'game_scores',
        run: () =>
          adminClient.from('game_scores').delete().eq('user_id', userId),
      },
      {
        table: 'quiz_results',
        run: () =>
          adminClient.from('quiz_results').delete().eq('user_id', userId),
      },
      {
        table: 'student_activity_events',
        run: () =>
          adminClient
            .from('student_activity_events')
            .delete()
            .eq('user_id', userId),
      },
      {
        table: 'student_group_members',
        run: () =>
          adminClient
            .from('student_group_members')
            .delete()
            .eq('user_id', userId),
      },
      {
        table: 'study_goals',
        run: () =>
          adminClient.from('study_goals').delete().eq('user_id', userId),
      },
      {
        table: 'study_sessions',
        run: () =>
          adminClient.from('study_sessions').delete().eq('user_id', userId),
      },
      {
        table: 'user_badges',
        run: () =>
          adminClient.from('user_badges').delete().eq('user_id', userId),
      },
      {
        table: 'user_mistakes',
        run: () =>
          adminClient.from('user_mistakes').delete().eq('user_id', userId),
      },
      {
        table: 'user_progress',
        run: () =>
          adminClient.from('user_progress').delete().eq('user_id', userId),
      },
      // Aşağıdakilerde hesap silinince satır kalır: ya auth.users bağı hiç
      // yoktur ya da SET NULL öğrencinin adını satırda bırakır.
      {
        table: 'notifications',
        run: () =>
          adminClient.from('notifications').delete().eq('user_id', userId),
      },
      {
        table: 'shared_documents',
        run: () =>
          adminClient
            .from('shared_documents')
            .delete()
            .eq('student_id', userId),
      },
      {
        table: 'assignments',
        run: () =>
          adminClient.from('assignments').delete().eq('student_id', userId),
      },
      {
        table: 'comments',
        run: () => adminClient.from('comments').delete().eq('user_id', userId),
      },
      {
        table: 'archived_game_scores',
        run: () =>
          adminClient
            .from('archived_game_scores')
            .delete()
            .eq('user_id', userId),
      },
      {
        table: 'live_lesson_participants',
        run: () =>
          adminClient
            .from('live_lesson_participants')
            .delete()
            .eq('user_id', userId),
      },
      {
        table: 'live_lesson_events',
        run: () =>
          adminClient.from('live_lesson_events').delete().eq('user_id', userId),
      },
      {
        table: 'live_lesson_chat_messages',
        run: () =>
          adminClient
            .from('live_lesson_chat_messages')
            .delete()
            .eq('user_id', userId),
      },
      // Öğretmenin gelen kutusundaki kopyalar (gönderen, JSON mesajın içinde).
      {
        table: 'notifications (gelen kutusu)',
        run: () =>
          adminClient
            .from('notifications')
            .delete()
            .eq('type', 'message')
            .like('message', `%"sender_id":"${userId}"%`),
      },
    ];

    try {
      // Dosya yolları teslim satırlarından okunduğu için tablolardan önce.
      await removeUserFiles(adminClient, userId);
    } catch (storageError) {
      log.error('Hesap silme: dosyalar silinemedi', storageError, { userId });
      return NextResponse.json(
        {
          error:
            'Dosyalarınız tam olarak silinemedi. Hesabınız silinmedi; lütfen tekrar deneyin veya destek ekibiyle iletişime geçin.',
        },
        { status: 500 },
      );
    }

    const results = await Promise.allSettled(deletions.map((d) => d.run()));
    const failures = results
      .map((result, index) => ({ result, table: deletions[index].table }))
      .filter(
        ({ result }) =>
          result.status === 'rejected' ||
          (result.status === 'fulfilled' && result.value.error),
      );

    if (failures.length > 0) {
      log.error(
        'Hesap verisi silinirken bazı tablolar başarısız oldu',
        undefined,
        {
          userId,
          failedTables: failures.map(({ table, result }) => ({
            table,
            error:
              result.status === 'rejected'
                ? String(result.reason)
                : result.value.error?.message,
          })),
        },
      );
      return NextResponse.json(
        {
          error:
            'Verileriniz tam olarak silinemedi. Hesabınız güvenlik amacıyla silinmedi; lütfen tekrar deneyin veya destek ekibiyle iletişime geçin.',
        },
        { status: 500 },
      );
    }

    const { error: profileDeleteError } = await adminClient
      .from('profiles')
      .delete()
      .eq('id', userId);
    if (profileDeleteError) {
      log.error('Hesap silme: profil silinemedi', profileDeleteError, {
        userId,
      });
      return NextResponse.json(
        {
          error:
            'Verileriniz tam olarak silinemedi. Hesabınız güvenlik amacıyla silinmedi; lütfen tekrar deneyin veya destek ekibiyle iletişime geçin.',
        },
        { status: 500 },
      );
    }

    // Veri temizliği tamamlandı — şimdi auth.users'dan tamamen sil.
    const { error: deleteUserError } =
      await adminClient.auth.admin.deleteUser(userId);
    if (deleteUserError) {
      log.error('auth.admin.deleteUser hatası', deleteUserError, { userId });
      return NextResponse.json(
        {
          error:
            'Verileriniz silindi ancak hesabınız kapatılamadı. Lütfen destek ekibiyle iletişime geçin.',
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Hesabınız ve tüm ilişkili verileriniz başarıyla silindi.',
    });
  } catch (error) {
    log.error('Hesap silme işleminde beklenmeyen hata', error);
    return NextResponse.json(
      { error: 'Hesap silinirken bir sunucu hatası oluştu.' },
      { status: 500 },
    );
  }
}
