import 'server-only';

import { createServiceRoleClient } from '@/lib/supabase/server';
import { deriveLiveKitIdentity } from '@/features/live-lessons/lib/lesson-identity';

export const JOIN_APPROVED_EVENT = 'join_approved';

export function isStudentApprovalRequired(): boolean {
  return process.env.NEXT_PUBLIC_REQUIRE_STUDENT_APPROVAL !== 'false';
}

/**
 * Öğrenci bu derse alınmış mı? Kayıt okunamazsa onaysız sayılır; bekleyen
 * istemci birkaç saniyede bir yeniden sorduğu için geçici hata kalıcı olmaz.
 */
export async function isStudentApproved(
  lessonId: string,
  userId: string,
): Promise<boolean> {
  if (!isStudentApprovalRequired()) return true;
  const { data } = await createServiceRoleClient()
    .from('live_lesson_events')
    .select('id')
    .eq('lesson_id', lessonId)
    .eq('event_type', JOIN_APPROVED_EVENT)
    .eq('payload->>target_identity', deriveLiveKitIdentity('student', userId))
    .limit(1);
  return (data ?? []).length > 0;
}
