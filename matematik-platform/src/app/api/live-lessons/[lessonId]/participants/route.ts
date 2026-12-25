import { NextResponse } from 'next/server';
import { enforceRateLimit } from '@/lib/rate-limit';
import { createServiceRoleClient } from '@/lib/supabase/server';
import {
  isLiveLessonAdmin,
  requireLiveLessonUser,
} from '@/features/live-lessons/server/liveLessons';
import {
  isStudentApprovalRequired,
  JOIN_APPROVED_EVENT,
} from '@/features/live-lessons/server/studentApproval';
import { deriveLiveKitIdentity } from '@/features/live-lessons/lib/lesson-identity';

export const runtime = 'nodejs';
type RouteContext = { params: Promise<{ lessonId: string }> };

async function getParticipantNames(context: RouteContext) {
  const auth = await requireLiveLessonUser();
  if (!auth.ok) return auth.response;
  if (!isLiveLessonAdmin(auth.user)) {
    return NextResponse.json(
      { error: 'Öğretmen yetkisi gerekiyor.' },
      { status: 403 },
    );
  }
  const limited = await enforceRateLimit(
    'live-lesson-participants',
    auth.user.id,
    {
      limit: 60,
      windowSeconds: 60,
    },
  );
  if (limited) return limited;
  const { lessonId } = await context.params;
  const supabase = createServiceRoleClient();
  const [{ data, error }, { data: approvals, error: approvalsError }] =
    await Promise.all([
      supabase
        .from('live_lesson_participants')
        .select('user_id, user_name, role, left_at')
        .eq('lesson_id', lessonId)
        .order('joined_at', { ascending: true }),
      supabase
        .from('live_lesson_events')
        .select('payload')
        .eq('lesson_id', lessonId)
        .eq('event_type', JOIN_APPROVED_EVENT),
    ]);
  if (error || approvalsError) {
    return NextResponse.json(
      { error: 'Katılımcı adları alınamadı.' },
      { status: 500 },
    );
  }
  const participantNames: Record<string, string> = {};
  const waiting = new Set<string>();
  for (const row of data || []) {
    if (!row.user_id) continue;
    const identity = deriveLiveKitIdentity(
      row.role === 'teacher' ? 'teacher' : 'student',
      row.user_id,
    );
    participantNames[identity] = row.user_name;
    // Her giriş yeni satır açar; öğrencinin durumunu son satır belirler.
    if (row.role !== 'teacher' && !row.left_at) waiting.add(identity);
    else waiting.delete(identity);
  }
  for (const event of approvals || []) {
    const payload = event.payload as Record<string, unknown> | null;
    waiting.delete(String(payload?.target_identity));
  }
  return NextResponse.json({
    participantNames,
    pendingIdentities: isStudentApprovalRequired() ? [...waiting] : [],
  });
}

export async function GET(_request: Request, context: RouteContext) {
  const response = await getParticipantNames(context);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
