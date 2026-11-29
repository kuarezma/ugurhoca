import { unstable_cache } from 'next/cache';
import type { AdminSiteStats } from '@/components/AdminStatistics';
import AdminPage from '@/features/admin/containers/AdminPage';
import type { AdminInitialSummary } from '@/features/admin/types';
import { getAdminEmailAllowlist } from '@/lib/admin';
import { getVerifiedServerUser } from '@/lib/auth-verify.server';
import { getGoogleDriveOAuthConfigStatus } from '@/lib/google-drive-oauth';
import { createServiceRoleClient } from '@/lib/supabase/server';

const loadCachedAdminServerOverview = unstable_cache(
  async (adminUserId: string) => {
    const serviceRole = createServiceRoleClient();
    const [statsRes, quizzesRes, pendingCandidatesRes, unreadMessagesRes] =
      await Promise.all([
        serviceRole.rpc('admin_site_statistics', {
          p_since: null,
          p_admin_emails: getAdminEmailAllowlist(),
        }),
        serviceRole
          .from('quizzes')
          .select('id', { count: 'exact', head: true }),
        serviceRole
          .from('worksheet_candidates')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),
        serviceRole
          .from('notifications')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', adminUserId)
          .eq('type', 'message')
          .eq('is_read', false),
      ]);

    const initialStatistics =
      statsRes.data && typeof statsRes.data === 'object'
        ? (statsRes.data as AdminSiteStats)
        : null;

    return {
      initialStatistics,
      counts: {
        studentCount: initialStatistics?.totalUsers ?? 0,
        documentCount: initialStatistics?.totalDocuments ?? 0,
        quizCount: quizzesRes.count ?? 0,
        pendingCandidatesCount: pendingCandidatesRes.count ?? 0,
        unreadMessagesCount: unreadMessagesRes.count ?? 0,
      },
    };
  },
  ['admin-server-overview-v1'],
  { revalidate: 30 },
);

export default async function Page() {
  const verified = await getVerifiedServerUser();

  if (!verified?.isAdmin) {
    return <AdminPage />;
  }

  let initialStatistics: AdminSiteStats | null = null;
  let initialSummary: AdminInitialSummary | null = null;

  try {
    const serviceRole = createServiceRoleClient();
    const [overview, driveRes] = await Promise.all([
      loadCachedAdminServerOverview(verified.id),
      serviceRole
        .from('google_drive_connections')
        .select('admin_user_id, google_email, connected_at, updated_at')
        .eq('admin_user_id', verified.id)
        .maybeSingle(),
    ]);

    initialStatistics = overview.initialStatistics;
    const driveData = driveRes.data;
    initialSummary = {
      ...overview.counts,
      googleDriveConnection: {
        ...getGoogleDriveOAuthConfigStatus(),
        connected: Boolean(driveData),
        connected_at: driveData?.connected_at ?? null,
        google_email: driveData?.google_email ?? null,
        updated_at: driveData?.updated_at ?? null,
      },
    };
  } catch {
    // Sunucu ön yüklemesi başarısız olursa istemci tarafı normal şekilde yükler.
  }

  return (
    <AdminPage
      initialStatistics={initialStatistics}
      initialSummary={initialSummary}
      initialUser={{
        email: verified.email,
        grade: verified.grade,
        id: verified.id,
        isAdmin: true,
        name: verified.name || 'Uğur Hoca',
      }}
    />
  );
}
