import { NextResponse } from 'next/server';
import { z } from 'zod';
import { enforceRateLimit } from '@/lib/rate-limit';
import { createServiceRoleClient } from '@/lib/supabase/server';
import {
  isLiveLessonAdmin,
  requireLiveLessonUser,
} from '@/features/live-lessons/server/liveLessons';
import { deriveLiveKitIdentity } from '@/features/live-lessons/lib/lesson-identity';

export const runtime = 'nodejs';

const MICROPHONE_EVENT = 'microphone_permission';

type RouteContext = {
  params: Promise<{ lessonId: string }>;
};

const permissionBodySchema = z.object({
  allowed: z.boolean(),
  targetIdentity: z.string().trim().max(64).startsWith('student_'),
});

/** Öğrencinin bu dersteki son mikrofon kararını döner. */
export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireLiveLessonUser();
  if (!auth.ok) return auth.response;

  const limited = await enforceRateLimit(
    'live-lesson-microphone-get',
    auth.user.id,
    { limit: 60, windowSeconds: 60 },
  );
  if (limited) return limited;

  const { lessonId } = await context.params;
  // Kimlik istemciden alınmaz; öğrenci yalnız kendi iznini görebilir.
  const identity = deriveLiveKitIdentity('student', auth.user.id);

  const { data, error } = await createServiceRoleClient()
    .from('live_lesson_events')
    .select('created_at, payload')
    .eq('lesson_id', lessonId)
    .eq('event_type', MICROPHONE_EVENT)
    .eq('payload->>target_identity', identity)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: 'Mikrofon izni okunamadı.' },
      { status: 500 },
    );
  }

  const payload = data?.payload as Record<string, unknown> | undefined;
  return NextResponse.json({
    allowed: payload?.allowed === true,
    // Bekleyen öğrenci, reddedildiğini bu değerin değişmesinden anlar.
    decidedAt: data?.created_at ?? null,
  });
}

export async function POST(request: Request, context: RouteContext) {
  const auth = await requireLiveLessonUser();
  if (!auth.ok) return auth.response;
  if (!isLiveLessonAdmin(auth.user)) {
    return NextResponse.json(
      { error: 'Bu işlem için admin yetkisi gerekir.' },
      { status: 403 },
    );
  }

  const limited = await enforceRateLimit(
    'live-lesson-microphone-post',
    auth.user.id,
    { limit: 120, windowSeconds: 60 },
  );
  if (limited) return limited;

  const parsed = permissionBodySchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Mikrofon izni isteği geçersiz.' },
      { status: 400 },
    );
  }
  const { allowed, targetIdentity } = parsed.data;
  const { lessonId } = await context.params;

  const { error } = await createServiceRoleClient()
    .from('live_lesson_events')
    .insert({
      event_type: MICROPHONE_EVENT,
      lesson_id: lessonId,
      payload: { allowed, target_identity: targetIdentity },
      user_id: auth.user.id,
      user_name: auth.user.name,
    });

  if (error) {
    return NextResponse.json(
      { error: 'Mikrofon izni kaydedilemedi.' },
      { status: 500 },
    );
  }

  return NextResponse.json({ allowed });
}
