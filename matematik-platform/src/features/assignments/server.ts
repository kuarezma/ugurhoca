import 'server-only';

import { applyAssignmentScope } from '@/features/assignments/scope';
import {
  getServerAccessToken,
  getServerAuthSkeleton,
} from '@/lib/auth-snapshot.server';
import { getVerifiedServerUser } from '@/lib/auth-verify.server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { AppUser, Assignment, Submission } from '@/types';

type InitialAssignmentsPageData = {
  initialAssignments: Assignment[];
  initialSubmissions: Record<string, Submission>;
  initialUser: AppUser | null;
  isHydrated: boolean;
};

export const loadInitialAssignmentsPageData =
  async (): Promise<InitialAssignmentsPageData> => {
    // Sorgu kimliği yalnızca doğrulanmış kullanıcıdan gelir; imzasız snapshot
    // çerezi doğrulama başarısızsa yalnız yükleme iskeleti için kullanılır.
    const [verifiedUser, skeleton, accessToken] = await Promise.all([
      getVerifiedServerUser(),
      getServerAuthSkeleton(),
      getServerAccessToken(),
    ]);

    if (!verifiedUser || !accessToken) {
      return {
        initialAssignments: [],
        initialSubmissions: {},
        initialUser: skeleton,
        isHydrated: false,
      };
    }

    const initialUser: AppUser = {
      ...verifiedUser,
    };

    const supabase = createServerSupabaseClient(accessToken);
    const scopedAssignmentsQuery = applyAssignmentScope(
      supabase.from('assignments').select('*'),
      verifiedUser.id,
      verifiedUser.accessGrade,
    ).order('created_at', { ascending: false });

    const [assignmentsRes, submissionsRes] = await Promise.all([
      scopedAssignmentsQuery,
      supabase
        .from('assignment_submissions')
        .select('*')
        .eq('student_id', verifiedUser.id),
    ]);

    const initialSubmissions = (
      (submissionsRes.data || []) as Submission[]
    ).reduce<Record<string, Submission>>((acc, submission) => {
      acc[submission.assignment_id] = submission;
      return acc;
    }, {});

    return {
      initialAssignments: (assignmentsRes.data || []) as Assignment[],
      initialSubmissions,
      initialUser,
      isHydrated: true,
    };
  };
