import type { Metadata } from 'next';
import AssignmentsPage from '@/features/assignments/containers/AssignmentsPage';
import { loadInitialAssignmentsPageData } from '@/features/assignments/server';
import { createPageMetadata } from '@/lib/site-metadata';

export const metadata: Metadata = {
  ...createPageMetadata({
    title: 'Ödevler',
    description: 'Atanan ödevleri görüntüle, teslim et ve geri bildirim al.',
    path: '/odevler',
  }),
  robots: { index: false, follow: false },
};

export default async function OdevlerPage({
  searchParams,
}: {
  searchParams?: Promise<{ assignmentId?: string | string[] }>;
}) {
  const [initialData, resolvedSearchParams] = await Promise.all([
    loadInitialAssignmentsPageData(),
    searchParams ?? Promise.resolve(undefined),
  ]);

  const rawAssignmentId = resolvedSearchParams?.assignmentId;
  const initialSelectedAssignmentId = Array.isArray(rawAssignmentId)
    ? (rawAssignmentId[0] ?? null)
    : (rawAssignmentId ?? null);

  return (
    <AssignmentsPage
      initialAssignments={initialData.initialAssignments}
      initialSelectedAssignmentId={initialSelectedAssignmentId}
      initialSubmissions={initialData.initialSubmissions}
      initialUser={initialData.initialUser}
      isHydrated={initialData.isHydrated}
    />
  );
}
