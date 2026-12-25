import { NextResponse } from 'next/server';
import { z } from 'zod';
import { enforceRateLimit } from '@/lib/rate-limit';
import { createServiceRoleClient } from '@/lib/supabase/server';
import {
  isLiveLessonAdmin,
  requireLiveLessonUser,
} from '@/features/live-lessons/server/liveLessons';
import { JOIN_APPROVED_EVENT } from '@/features/live-lessons/server/studentApproval';

export const runtime = 'nodejs';

type RouteContext = {
  params: Promise<{ lessonId: string }>;
};

const studentIdentityPrefix = 'student_';

const approvalBodySchema = z.object({
  targetIdentity: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .refine((value) => value.startsWith(studentIdentityPrefix), {
      message: 'Öğrenci kimliği geçersiz.',
    }),
});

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
    'live-lesson-approval-post',
    auth.user.id,
    { limit: 30, windowSeconds: 60 },
  );
  if (limited) return limited;

  const { lessonId } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = approvalBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Öğrenci kimliği geçersiz.' },
      { status: 400 },
    );
  }
  const { targetIdentity } = parsed.data;

  const supabase = createServiceRoleClient();
  const { error } = await supabase.from('live_lesson_events').insert({
    event_type: JOIN_APPROVED_EVENT,
    lesson_id: lessonId,
    payload: {
      approved_at: new Date().toISOString(),
      target_identity: targetIdentity,
    },
    user_id: auth.user.id,
    user_name: auth.user.name,
  });

  if (error) {
    return NextResponse.json(
      { error: 'Öğrenci onayı kaydedilemedi.' },
      { status: 400 },
    );
  }

  return NextResponse.json({ approved: true });
}
