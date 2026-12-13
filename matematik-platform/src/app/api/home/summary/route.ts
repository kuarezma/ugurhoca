import { NextResponse } from 'next/server';
import { applyAssignmentScope } from '@/features/assignments/scope';
import {
  selectHomeAssignmentSummary,
  type HomeSummaryAssignmentInput,
  type HomeSummarySubmissionInput,
} from '@/features/assignments/home-summary-selector';
import { getServerAccessToken } from '@/lib/auth-snapshot.server';
import { getVerifiedServerUser } from '@/lib/auth-verify.server';
import { toStoredGrade } from '@/lib/grade';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export type HomeStudentSummaryResponse =
  | { authenticated: false }
  | {
      authenticated: true;
      userId: string;
      grade: number | null;
      role?: string | null;
      primaryAssignment: {
        id: string;
        title: string;
        description: string | null;
        unitOrTopic: string | null;
        dueAt: string | null;
        isOverdue: boolean;
        badgeLabel: string;
        href: string;
      } | null;
      activePendingCount: number;
      staleOverdueCount: number;
      returnedAssignment: {
        id: string;
        title: string;
        href: string;
      } | null;
      unreadSharedDocsCount: number;
    };

const PRIVATE_NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0, must-revalidate',
  Vary: 'Cookie, Authorization',
} as const;

const resolveVerifiedStoredGrade = (
  accessGrade: string | null,
): number | null => {
  if (!accessGrade) {
    return null;
  }

  try {
    return toStoredGrade(accessGrade);
  } catch {
    return null;
  }
};

export async function GET() {
  try {
    const [verifiedUser, accessToken] = await Promise.all([
      getVerifiedServerUser(),
      getServerAccessToken(),
    ]);

    if (!verifiedUser || !accessToken) {
      return NextResponse.json<HomeStudentSummaryResponse>(
        { authenticated: false },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
      );
    }

    const storedGrade = resolveVerifiedStoredGrade(verifiedUser.accessGrade);
    const role = verifiedUser.isAdmin ? 'admin' : 'student';

    if (verifiedUser.isAdmin) {
      return NextResponse.json<HomeStudentSummaryResponse>(
        {
          authenticated: true,
          userId: verifiedUser.id,
          grade: storedGrade,
          role,
          primaryAssignment: null,
          activePendingCount: 0,
          staleOverdueCount: 0,
          returnedAssignment: null,
          unreadSharedDocsCount: 0,
        },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
      );
    }

    const supabase = createServerSupabaseClient(accessToken);
    const assignmentsBaseQuery = supabase.from('assignments').select('*');
    const scopedAssignmentsQuery = applyAssignmentScope(
      assignmentsBaseQuery,
      verifiedUser.id,
      verifiedUser.accessGrade,
    );

    const [assignmentsRes, submissionsRes, sharedDocsRes] = await Promise.all([
      scopedAssignmentsQuery.order('created_at', { ascending: false }),
      supabase
        .from('assignment_submissions')
        .select('assignment_id, status, submitted_at')
        .eq('student_id', verifiedUser.id),
      supabase
        .from('shared_documents')
        .select('id', { count: 'exact', head: true })
        .eq('student_id', verifiedUser.id)
        .eq('is_read', false),
    ]);

    if (assignmentsRes.error || submissionsRes.error) {
      return NextResponse.json(
        { error: 'Öğrenci özeti yüklenemedi.' },
        { status: 500, headers: PRIVATE_NO_STORE_HEADERS },
      );
    }

    const assignments = (assignmentsRes.data ??
      []) as HomeSummaryAssignmentInput[];
    const submissions = (submissionsRes.data ??
      []) as HomeSummarySubmissionInput[];
    const summary = selectHomeAssignmentSummary({
      assignments,
      submissions,
    });

    const unreadSharedDocsCount = sharedDocsRes.error
      ? 0
      : typeof sharedDocsRes.count === 'number'
        ? sharedDocsRes.count
        : Array.isArray(sharedDocsRes.data)
          ? sharedDocsRes.data.length
          : 0;

    return NextResponse.json<HomeStudentSummaryResponse>(
      {
        authenticated: true,
        userId: verifiedUser.id,
        grade: storedGrade,
        role,
        primaryAssignment: summary.primaryAssignment,
        activePendingCount: summary.activePendingCount,
        staleOverdueCount: summary.staleOverdueCount,
        returnedAssignment: summary.returnedAssignment,
        unreadSharedDocsCount,
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS },
    );
  } catch (err) {
    console.error(
      '[home-summary]',
      err instanceof Error ? err.name : 'unknown',
    );
    return NextResponse.json(
      { error: 'Öğrenci özeti yüklenemedi.' },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS },
    );
  }
}
