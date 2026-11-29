'use client';

import { Activity, useEffect, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import AdminStatistics, {
  type AdminSiteStats,
} from '@/components/AdminStatistics';

const TabLoadingFallback = () => (
  <div className="bg-surface-1 rounded-3xl p-8 text-center animate-fade-in">
    <div className="mx-auto h-8 w-8 rounded-full border-2 border-tone-info-border border-t-transparent animate-spin" />
    <p className="mt-3 text-sm text-tertiary">Sekme yükleniyor...</p>
  </div>
);

const AdminAnnouncementsTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminAnnouncementsTab'),
  { loading: TabLoadingFallback },
);
const AdminAnnualPlanTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminAnnualPlanTab'),
  { loading: TabLoadingFallback },
);
const AdminAssignmentsTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminAssignmentsTab'),
  { loading: TabLoadingFallback },
);
const AdminClassroomTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminClassroomTab'),
  { loading: TabLoadingFallback },
);
const AdminContentCoverageTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminContentCoverageTab'),
  { loading: TabLoadingFallback },
);
const AdminDocumentsTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminDocumentsTab'),
  { loading: TabLoadingFallback },
);
const AdminGradeUpdateTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminGradeUpdateTab'),
  { loading: TabLoadingFallback },
);
const AdminQuizzesTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminQuizzesTab'),
  { loading: TabLoadingFallback },
);
const AdminLiveLessonsTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminLiveLessonsTab'),
  { loading: TabLoadingFallback },
);
const AdminTrackingTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminTrackingTab'),
  { loading: TabLoadingFallback },
);
const AdminUsersTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminUsersTab'),
  { loading: TabLoadingFallback },
);
const AdminWorksheetCandidatesTab = dynamic(
  () => import('@/features/admin/components/tabs/AdminWorksheetCandidatesTab'),
  { loading: TabLoadingFallback },
);
import type {
  AdminActiveTab,
  AdminAnnouncement,
  AdminAssignment,
  AnnualPlanImportResult,
  AnnualPlanItem,
  AdminDocument,
  AdminFormState,
  GoogleDriveConnectionStatus,
  AdminQuizResultRow,
  AdminQuiz,
  AdminSharedDocument,
  AdminStudyGoalRow,
  AdminStudySessionRow,
  AdminUser,
  StudentActivityEvent,
  StudentAdminStatus,
  StudentWeeklyPlan,
  WorksheetCandidate,
  WorksheetCandidateDiscoveryResult,
  WorksheetCandidateSourceStatus,
  WorksheetCandidateStatus,
  WorksheetCandidateWeekScanResult,
} from '@/features/admin/types';
import type {
  AdminNotification,
  AdminSubmission,
} from '@/features/admin/types';
import type { LiveLessonDashboardData } from '@/features/live-lessons/types';

type AdminTabPanelsProps = {
  initialStatistics?: AdminSiteStats | null;
  activeTab: AdminActiveTab;
  dashboardVersion: number;
  activityEvents: StudentActivityEvent[];
  learningActivityStatus: 'idle' | 'loading' | 'ready' | 'error';
  liveLessonActivityStatus: 'idle' | 'loading' | 'ready' | 'error';
  onRetryLearningActivity: () => Promise<void>;
  onRetryLiveLessonActivity: () => Promise<void>;
  adminStatuses: StudentAdminStatus[];
  announcements: AdminAnnouncement[];
  annualPlanItems: AnnualPlanItem[];
  assignments: AdminAssignment[];
  dashboardQuizResults: AdminQuizResultRow[];
  dashboardStudyGoals: AdminStudyGoalRow[];
  dashboardStudySessions: AdminStudySessionRow[];
  dashboardSubmissions: AdminSubmission[];
  documents: AdminDocument[];
  formatDate: (dateString?: string | null) => string;
  googleDriveConnection: GoogleDriveConnectionStatus | null;
  isSubmitting: boolean;
  isGoogleDriveBusy: boolean;
  isWeekScanRunning: boolean;
  lastGradeUpdate: string | null;
  lastWeekScanResult: WorksheetCandidateWeekScanResult | null;
  liveLessons: LiveLessonDashboardData;
  notifications: AdminNotification[];
  onAddQuizQuestion: (quiz: AdminQuiz) => Promise<void> | void;
  onApproveWorksheetCandidate: (
    candidate: WorksheetCandidate,
  ) => Promise<void> | void;
  onConnectGoogleDrive: () => Promise<void> | void;
  onCreateAnnouncement: () => void;
  onCreateAssignment: () => void;
  onCreateSendDocument: () => void;
  onBulkCreateWeeklyPlan?: (users: AdminUser[]) => Promise<void> | void;
  onCreateWeeklyPlan: (user: AdminUser) => Promise<void> | void;
  onDiscoverWorksheetCandidates: (
    item: AnnualPlanItem,
  ) => Promise<WorksheetCandidateDiscoveryResult>;
  onDeleteAnnouncement: (id: string) => void;
  onDeleteAssignment: (id: string) => void;
  onDeleteDocument: (id: string) => void;
  onDeleteQuiz: (id: string) => void;
  onDeleteSharedDocument: (id: string) => void;
  onDisconnectGoogleDrive: () => Promise<void> | void;
  onDownloadStudentsPdf: () => Promise<void> | void;
  onEditAnnouncement: (
    announcement: AdminAnnouncement,
    nextFormData: AdminFormState,
  ) => void;
  onEditAssignment: (assignment: AdminAssignment) => Promise<void> | void;
  onEditDocument: (
    document: AdminDocument,
    nextFormData: AdminFormState,
  ) => void;
  onEditQuiz: (quiz: AdminQuiz) => void;
  onEditSharedDocument: (document: AdminSharedDocument) => Promise<void> | void;
  onEditUser: (user: AdminUser) => void;
  onImportAnnualPlan: (file: File) => Promise<AnnualPlanImportResult>;
  onMigrateWorksheets: () => Promise<void> | void;
  onRefreshDocumentCategories: () => Promise<void> | void;
  onRefreshWorksheetSourceStatus: () => Promise<void> | void;
  onRefreshUsers: () => Promise<void> | void;
  onScanCurrentWeekCandidates: () => Promise<void> | void;
  onSendAdminMessage: (user: AdminUser) => void;
  onShowSubmissions: (assignment: AdminAssignment) => Promise<void> | void;
  onToggleFavoriteStudent: (user: AdminUser) => Promise<void> | void;
  onUpdateStudentStatus: (
    user: AdminUser,
    status: StudentAdminStatus['status'],
    labels?: string[],
  ) => Promise<void> | void;
  onUpdateGrades: () => Promise<void> | void;
  onUpdateWorksheetCandidateStatus: (
    candidate: WorksheetCandidate,
    status: Extract<WorksheetCandidateStatus, 'pending' | 'rejected'>,
    rejectionReason?: string | null,
  ) => Promise<void> | void;
  onViewStudentProfile: (user: AdminUser) => Promise<void> | void;
  pdfStudentsLoading: boolean;
  quizzes: AdminQuiz[];
  sharedDocs: AdminSharedDocument[];
  studentUsers: AdminUser[];
  weeklyPlans: StudentWeeklyPlan[];
  worksheetSourceStatus: WorksheetCandidateSourceStatus | null;
  worksheetCandidates: WorksheetCandidate[];
};

/**
 * Tek bir admin sekmesi paneli.
 *
 * Paneller ziyaret edildikten sonra mount'ta kalir (sekme durumu korunsun diye),
 * ama AdminPage kullanici listesini 30 sn'de bir yeniliyor; bu her poll'da
 * gizli sekmelerin de yeniden render edilmesine yol aciyordu. `<Activity>` ile
 * gizli paneller dusuk oncelikte render edilir ve efektleri sokulur (gizli
 * sekmedeki zamanlayici/abonelikler durur), state ise korunur.
 *
 * `visitedTabs` kontrolu korunuyor: hic acilmamis sekme hic render edilmez.
 */
function AdminTabPanel({
  activeTab,
  children,
  tab,
  visitedTabs,
}: {
  activeTab: AdminActiveTab;
  children: ReactNode;
  tab: AdminActiveTab;
  visitedTabs: Set<AdminActiveTab>;
}) {
  const isActive = activeTab === tab;

  return (
    <div
      id={`admin-tabpanel-${tab}`}
      role="tabpanel"
      aria-labelledby={`admin-tab-${tab}`}
      className={isActive ? 'block' : 'hidden'}
    >
      {visitedTabs.has(tab) ? (
        <Activity mode={isActive ? 'visible' : 'hidden'}>{children}</Activity>
      ) : null}
    </div>
  );
}

function ActivityDataBoundary({
  children,
  onRetry,
  status,
}: {
  children: ReactNode;
  onRetry: () => Promise<void>;
  status: 'idle' | 'loading' | 'ready' | 'error';
}) {
  if (status === 'ready') return children;

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface-1 p-6 text-center text-secondary">
      {status === 'error' ? (
        <div role="alert">
          <p>Veriler yüklenemedi.</p>
          <button
            className="btn-secondary mt-3"
            onClick={() => void onRetry()}
            type="button"
          >
            Yeniden dene
          </button>
        </div>
      ) : (
        <p role="status">Veriler yükleniyor...</p>
      )}
    </div>
  );
}

export default function AdminTabPanels({
  initialStatistics,
  activeTab,
  dashboardVersion,
  activityEvents,
  learningActivityStatus,
  liveLessonActivityStatus,
  onRetryLearningActivity,
  onRetryLiveLessonActivity,
  adminStatuses,
  announcements,
  annualPlanItems,
  assignments,
  dashboardQuizResults,
  dashboardStudyGoals,
  dashboardStudySessions,
  dashboardSubmissions,
  documents,
  formatDate,
  googleDriveConnection,
  isSubmitting,
  isGoogleDriveBusy,
  isWeekScanRunning,
  lastGradeUpdate,
  lastWeekScanResult,
  liveLessons,
  notifications,
  onAddQuizQuestion,
  onApproveWorksheetCandidate,
  onConnectGoogleDrive,
  onCreateAnnouncement,
  onCreateAssignment,
  onCreateSendDocument,
  onBulkCreateWeeklyPlan,
  onCreateWeeklyPlan,
  onDiscoverWorksheetCandidates,
  onDeleteAnnouncement,
  onDeleteAssignment,
  onDeleteDocument,
  onDeleteQuiz,
  onDeleteSharedDocument,
  onDisconnectGoogleDrive,
  onDownloadStudentsPdf,
  onEditAnnouncement,
  onEditAssignment,
  onEditDocument,
  onEditQuiz,
  onEditSharedDocument,
  onEditUser,
  onImportAnnualPlan,
  onMigrateWorksheets,
  onRefreshDocumentCategories,
  onRefreshWorksheetSourceStatus,
  onRefreshUsers,
  onScanCurrentWeekCandidates,
  onSendAdminMessage,
  onShowSubmissions,
  onToggleFavoriteStudent,
  onUpdateStudentStatus,
  onUpdateGrades,
  onUpdateWorksheetCandidateStatus,
  onViewStudentProfile,
  pdfStudentsLoading,
  quizzes,
  sharedDocs,
  studentUsers,
  weeklyPlans,
  worksheetSourceStatus,
  worksheetCandidates,
}: AdminTabPanelsProps) {
  const [visitedTabs, setVisitedTabs] = useState<Set<AdminActiveTab>>(
    () => new Set<AdminActiveTab>([activeTab]),
  );

  useEffect(() => {
    setVisitedTabs((prev) => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  return (
    <div className="w-full">
      <AdminTabPanel
        activeTab={activeTab}
        tab="statistics"
        visitedTabs={visitedTabs}
      >
        <AdminStatistics initialStats={initialStatistics} />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="tracking"
        visitedTabs={visitedTabs}
      >
        <ActivityDataBoundary
          status={learningActivityStatus}
          onRetry={onRetryLearningActivity}
        >
          <AdminTrackingTab
            activityEvents={activityEvents}
            adminStatuses={adminStatuses}
            assignments={assignments}
            documents={documents}
            notifications={notifications}
            onBulkCreateWeeklyPlan={onBulkCreateWeeklyPlan}
            onCreateWeeklyPlan={onCreateWeeklyPlan}
            onSendMessage={onSendAdminMessage}
            onUpdateStatus={onUpdateStudentStatus}
            onViewProfile={onViewStudentProfile}
            quizResults={dashboardQuizResults}
            studyGoals={dashboardStudyGoals}
            studySessions={dashboardStudySessions}
            students={studentUsers}
            submissions={dashboardSubmissions}
            weeklyPlans={weeklyPlans}
          />
        </ActivityDataBoundary>
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="classroom"
        visitedTabs={visitedTabs}
      >
        <ActivityDataBoundary
          status={learningActivityStatus}
          onRetry={onRetryLearningActivity}
        >
          <AdminClassroomTab
            students={studentUsers}
            assignments={assignments}
            quizResults={dashboardQuizResults}
            submissions={dashboardSubmissions}
            studySessions={dashboardStudySessions}
            onSendMessage={onSendAdminMessage}
            onViewProfile={onViewStudentProfile}
            onQuickResetPassword={onEditUser}
          />
        </ActivityDataBoundary>
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="announcements"
        visitedTabs={visitedTabs}
      >
        <AdminAnnouncementsTab
          announcements={announcements}
          formatDate={formatDate}
          onCreate={onCreateAnnouncement}
          onDelete={onDeleteAnnouncement}
          onEdit={onEditAnnouncement}
        />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="documents"
        visitedTabs={visitedTabs}
      >
        <AdminDocumentsTab
          documents={documents}
          formatDate={formatDate}
          onDelete={onDeleteDocument}
          onEdit={onEditDocument}
          onMigrateWorksheets={onMigrateWorksheets}
          onRefreshCategories={onRefreshDocumentCategories}
        />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="contentCoverage"
        visitedTabs={visitedTabs}
      >
        <AdminContentCoverageTab />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="annualPlan"
        visitedTabs={visitedTabs}
      >
        <AdminAnnualPlanTab
          items={annualPlanItems}
          onDiscoverCandidates={onDiscoverWorksheetCandidates}
          onImport={onImportAnnualPlan}
          sourceStatus={worksheetSourceStatus}
        />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="worksheetCandidates"
        visitedTabs={visitedTabs}
      >
        <AdminWorksheetCandidatesTab
          candidates={worksheetCandidates}
          driveConnection={googleDriveConnection}
          sourceStatus={worksheetSourceStatus}
          isDriveBusy={isGoogleDriveBusy}
          isWeekScanRunning={isWeekScanRunning}
          lastWeekScanResult={lastWeekScanResult}
          onApprove={onApproveWorksheetCandidate}
          onConnectDrive={onConnectGoogleDrive}
          onDisconnectDrive={onDisconnectGoogleDrive}
          onRefreshSourceStatus={onRefreshWorksheetSourceStatus}
          onScanCurrentWeek={onScanCurrentWeekCandidates}
          onUpdateStatus={onUpdateWorksheetCandidateStatus}
        />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="users"
        visitedTabs={visitedTabs}
      >
        <AdminUsersTab
          formatDate={formatDate}
          onDownloadPdf={onDownloadStudentsPdf}
          onEditUser={onEditUser}
          onRefresh={onRefreshUsers}
          onSendMessage={onSendAdminMessage}
          onToggleFavorite={onToggleFavoriteStudent}
          onViewProfile={onViewStudentProfile}
          pdfStudentsLoading={pdfStudentsLoading}
          refreshVersion={dashboardVersion}
          students={studentUsers}
        />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="gradeUpdate"
        visitedTabs={visitedTabs}
      >
        <AdminGradeUpdateTab
          isSubmitting={isSubmitting}
          lastGradeUpdate={lastGradeUpdate}
          onUpdateGrades={onUpdateGrades}
          users={studentUsers}
        />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="assignments"
        visitedTabs={visitedTabs}
      >
        <AdminAssignmentsTab
          assignments={assignments}
          onDeleteAssignment={onDeleteAssignment}
          onDeleteSharedDocument={onDeleteSharedDocument}
          onEditAssignment={onEditAssignment}
          onEditSharedDocument={onEditSharedDocument}
          onOpenAssignmentModal={onCreateAssignment}
          onOpenSendDocumentModal={onCreateSendDocument}
          onOpenSubmissions={onShowSubmissions}
          sharedDocs={sharedDocs}
        />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="quizzes"
        visitedTabs={visitedTabs}
      >
        <AdminQuizzesTab
          onAddQuestion={onAddQuizQuestion}
          onDeleteQuiz={onDeleteQuiz}
          onEditQuiz={onEditQuiz}
          quizzes={quizzes}
        />
      </AdminTabPanel>

      <AdminTabPanel
        activeTab={activeTab}
        tab="liveLessons"
        visitedTabs={visitedTabs}
      >
        <ActivityDataBoundary
          status={liveLessonActivityStatus}
          onRetry={onRetryLiveLessonActivity}
        >
          <AdminLiveLessonsTab
            data={liveLessons}
            onRefresh={onRefreshUsers}
            students={studentUsers}
          />
        </ActivityDataBoundary>
      </AdminTabPanel>
    </div>
  );
}
