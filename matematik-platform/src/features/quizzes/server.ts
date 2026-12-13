import 'server-only';

import {
  getServerAccessToken,
  getServerAuthSkeleton,
} from '@/lib/auth-snapshot.server';
import { getVerifiedServerUser } from '@/lib/auth-verify.server';
import { toStoredGrade } from '@/lib/grade';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { AppUser } from '@/types';
import type { Quiz } from '@/types/quiz';

type InitialTestsPageData = {
  initialQuizzes: Quiz[];
  initialUser: AppUser | null;
  isHydrated: boolean;
  initialSiteActiveQuizCount: number | null;
};

export const loadInitialTestsPageData =
  async (): Promise<InitialTestsPageData> => {
    // Sınıf filtresi ve admin bayrağı yalnızca doğrulanmış kullanıcıdan gelir;
    // imzasız snapshot çerezi doğrulama başarısızsa yalnız yükleme iskeleti.
    const [verifiedUser, skeleton, accessToken] = await Promise.all([
      getVerifiedServerUser(),
      getServerAuthSkeleton(),
      getServerAccessToken(),
    ]);

    if (!verifiedUser || !accessToken) {
      return {
        initialQuizzes: [],
        initialUser: skeleton,
        isHydrated: false,
        initialSiteActiveQuizCount: null,
      };
    }

    const initialUser: AppUser = {
      ...verifiedUser,
    };

    const supabase = createServerSupabaseClient(accessToken);
    let query = supabase
      .from('quizzes')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(2000);

    if (!verifiedUser.isAdmin) {
      query = query.eq('grade', toStoredGrade(verifiedUser.grade));
    }

    const [quizzesResult, siteCountResult] = await Promise.all([
      query,
      verifiedUser.isAdmin
        ? Promise.resolve(null)
        : supabase.from('quizzes').select('id').eq('is_active', true).limit(1),
    ]);

    if (quizzesResult.error) {
      return {
        initialQuizzes: [],
        initialUser,
        isHydrated: false,
        initialSiteActiveQuizCount: null,
      };
    }

    const initialQuizzes = (quizzesResult.data || []) as Quiz[];
    let initialSiteActiveQuizCount: number | null = null;
    if (verifiedUser.isAdmin) {
      initialSiteActiveQuizCount = initialQuizzes.length;
    } else if (initialQuizzes.length > 0) {
      initialSiteActiveQuizCount = initialQuizzes.length;
    } else if (
      siteCountResult &&
      !siteCountResult.error &&
      Array.isArray(siteCountResult.data)
    ) {
      initialSiteActiveQuizCount = siteCountResult.data.length;
    }

    return {
      initialQuizzes,
      initialUser,
      isHydrated: true,
      initialSiteActiveQuizCount,
    };
  };
