import type { AdminSiteStats } from '@/components/AdminStatistics';
import AdminPage from '@/features/admin/containers/AdminPage';
import { getAdminEmailAllowlist } from '@/lib/admin';
import { getVerifiedServerUser } from '@/lib/auth-verify.server';
import { createServiceRoleClient } from '@/lib/supabase/server';

export default async function Page() {
  const verified = await getVerifiedServerUser();

  if (!verified?.isAdmin) {
    return <AdminPage />;
  }

  let initialStatistics: AdminSiteStats | null = null;
  try {
    const { data } = await createServiceRoleClient().rpc(
      'admin_site_statistics',
      {
        p_since: null,
        p_admin_emails: getAdminEmailAllowlist(),
      },
    );
    if (data && typeof data === 'object') {
      initialStatistics = data as AdminSiteStats;
    }
  } catch {
    // Sunucu ön yüklemesi başarısız olursa istemci tarafı normal şekilde yükler.
  }

  return (
    <AdminPage
      initialStatistics={initialStatistics}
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
