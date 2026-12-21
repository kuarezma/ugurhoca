import { NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { enforceRateLimit } from '@/lib/rate-limit';
import {
  isValidRoomId,
  readBearerToken,
  verifyPersistToken,
} from '@/features/live-lessons/lib/lesson-auth';

export const runtime = 'nodejs';

// Bu uç yalnızca quiz olaylarını kaydeder. `join_approved` gibi yetki doğuran
// olaylar burada kabul edilirse öğrenci kendi katılımını onaylayabilir; onay
// kaydı yalnızca /api/live-lessons/[lessonId]/approval üzerinden yazılır.
const ALLOWED_EVENTS_BY_ROLE: Record<'teacher' | 'student', readonly string[]> =
  {
    teacher: ['question', 'clear_question', 'answer'],
    student: ['answer'],
  };
const MAX_PAYLOAD_CHARS = 8_000;

type Body = {
  event: string;
  payload?: Record<string, unknown>;
  roomId: string;
};

export async function POST(request: Request) {
  const token = verifyPersistToken(
    readBearerToken(request.headers.get('authorization')),
  );
  if (!token) {
    return NextResponse.json(
      { error: 'Geçersiz kayıt tokeni.' },
      { status: 401 },
    );
  }

  // Kişi başına sınır: oda başına sınırda tek bir öğrenci bütün sınıfın
  // cevap kaydını tüketebiliyordu.
  const limited = await enforceRateLimit(
    'lesson-persist',
    `${token.roomId}:${token.identity}`,
    {
      limit: 60,
      windowSeconds: 60,
    },
  );
  if (limited) {
    return limited;
  }

  const body = (await request.json().catch(() => null)) as Body | null;
  if (
    !body ||
    !isValidRoomId(body.roomId) ||
    body.roomId !== token.roomId ||
    !body.event
  ) {
    return NextResponse.json(
      { error: 'Geçersiz olay verisi.' },
      { status: 400 },
    );
  }
  if (!ALLOWED_EVENTS_BY_ROLE[token.role].includes(body.event)) {
    return NextResponse.json(
      { error: 'Bu olay türü kaydedilemez.' },
      { status: 403 },
    );
  }
  if (JSON.stringify(body.payload ?? {}).length > MAX_PAYLOAD_CHARS) {
    return NextResponse.json(
      { error: 'Olay verisi çok büyük.' },
      { status: 413 },
    );
  }

  const supabase = createServiceRoleClient();
  const { data: lesson } = await supabase
    .from('live_lessons')
    .select('id')
    .eq('room_id', body.roomId)
    .single();

  if (!lesson) {
    return NextResponse.json({ error: 'Ders bulunamadı.' }, { status: 404 });
  }

  const { error } = await supabase.from('live_lesson_events').insert({
    event_type: body.event,
    lesson_id: lesson.id,
    payload: {
      ...body.payload,
      identity: token.identity,
      role: token.role,
    },
  });

  if (error) {
    return NextResponse.json({ error: 'Olay kaydedilemedi.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
