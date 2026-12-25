import { AccessToken, type VideoGrant } from 'livekit-server-sdk';
import { NextResponse } from 'next/server';
import { enforceRateLimit } from '@/lib/rate-limit';
import { createServiceRoleClient } from '@/lib/supabase/server';
import {
  canUserAccessLiveLesson,
  isLiveLessonAdmin,
  requireLiveLessonUser,
} from '@/features/live-lessons/server/liveLessons';
import { isStudentApproved } from '@/features/live-lessons/server/studentApproval';
import { deriveLiveKitIdentity } from '@/features/live-lessons/lib/lesson-identity';
import type { LiveLesson } from '@/features/live-lessons/types';
import {
  isValidRoomId,
  signPersistToken,
} from '@/features/live-lessons/lib/lesson-auth';

export const runtime = 'nodejs';

type Body = {
  identity: string;
  lessonId: string;
  roomName: string;
  role: 'teacher' | 'student';
};

export async function POST(request: Request) {
  const auth = await requireLiveLessonUser();
  if (!auth.ok) return auth.response;

  const limited = await enforceRateLimit('livekit-token', auth.user.id, {
    limit: 30,
    windowSeconds: 60,
  });
  if (limited) {
    return limited;
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  if (!apiKey || !apiSecret) {
    return NextResponse.json(
      {
        error: 'Sunucuda LIVEKIT_API_KEY ve LIVEKIT_API_SECRET tanımlı değil.',
      },
      { status: 500 },
    );
  }

  const body = (await request.json().catch(() => null)) as Body | null;
  if (
    !body ||
    !isValidRoomId(body.roomName) ||
    typeof body.identity !== 'string' ||
    body.identity.length === 0 ||
    body.identity.length > 128 ||
    (body.role !== 'teacher' && body.role !== 'student')
  ) {
    return NextResponse.json(
      { error: 'Geçersiz ders bağlantısı.' },
      { status: 400 },
    );
  }

  const supabase = createServiceRoleClient();
  const { data: lesson } = await supabase
    .from('live_lessons')
    .select('*')
    .eq('id', body.lessonId)
    .eq('room_id', body.roomName)
    .single();

  if (!lesson || lesson.status === 'ended' || lesson.status === 'cancelled') {
    return NextResponse.json({ error: 'Ders aktif değil.' }, { status: 404 });
  }

  const isAdmin = isLiveLessonAdmin(auth.user);
  // Rol ve kimlik istemciden değil, sunucu tarafında doğrulanmış kullanıcıdan türetilir
  const role: 'teacher' | 'student' = isAdmin ? 'teacher' : 'student';
  const identity = deriveLiveKitIdentity(role, auth.user.id);

  if (body.role === 'teacher' && !isAdmin) {
    return NextResponse.json(
      { error: 'Öğretmen yetkisi doğrulanamadı.' },
      { status: 403 },
    );
  }
  if (
    role === 'student' &&
    !canUserAccessLiveLesson(lesson as LiveLesson, auth.user)
  ) {
    return NextResponse.json(
      { error: 'Bu ders size açık değil.' },
      { status: 403 },
    );
  }

  // Onaysız öğrenci odaya hiç alınmaz. LiveKit'in izleme izni yalnız ses ve
  // görüntüyü keser; quiz ve tahta mesajları odadaki herkese ulaşır.
  if (
    role === 'student' &&
    !(await isStudentApproved(body.lessonId, auth.user.id))
  ) {
    return NextResponse.json({ pending: true }, { status: 202 });
  }

  const token = new AccessToken(apiKey, apiSecret, {
    identity,
    name: role === 'teacher' ? auth.user.name || 'Öğretmen' : 'Öğrenci',
    ttl: role === 'teacher' ? '3h' : '2h',
  });

  const grant: VideoGrant = {
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
    room: body.roomName,
    roomJoin: true,
  };
  token.addGrant(grant);

  return NextResponse.json({
    persistToken: signPersistToken({
      identity,
      role,
      roomId: body.roomName,
    }),
    token: await token.toJwt(),
  });
}
