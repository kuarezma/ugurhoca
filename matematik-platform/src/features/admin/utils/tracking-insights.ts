import { parseSupportPayload } from '@/features/messages/supportChatUtils';
import { resolveCurrentGoal } from '@/features/progress/utils';
import { toLocalDateKey } from '@/lib/localDate';
import type {
  AdminAssignment,
  AdminNotification,
  AdminQuizResultRow,
  AdminStudyGoalRow,
  AdminStudySessionRow,
  AdminSubmission,
  AdminUser,
  StudentActivityEvent,
  StudentAdminStatus,
  StudentWeeklyPlan,
} from '@/features/admin/types';

const DAY_MS = 24 * 60 * 60 * 1000;

export type TrackingInsight = {
  activityStatus: 'today' | 'week' | 'inactive';
  currentWeekPlan?: StudentWeeklyPlan;
  followUpStatus: 'overdue' | 'today' | 'upcoming' | 'none';
  inactiveDays: number;
  lastActivityAt: string | null;
  latestQuizPercent: number | null;
  overdueAssignments: AdminAssignment[];
  riskLevel: 'high' | 'medium' | 'low';
  riskReasons: string[];
  status: StudentAdminStatus | null;
  student: AdminUser;
  targetMinutes: number;
  unreadMessages: number;
  weeklyMinutes: number;
  weeklyProgress: number;
};

type BuildTrackingInsightsInput = {
  activityEvents: StudentActivityEvent[];
  adminStatuses: StudentAdminStatus[];
  assignments: AdminAssignment[];
  notifications: AdminNotification[];
  now?: Date;
  quizResults: AdminQuizResultRow[];
  studyGoals: AdminStudyGoalRow[];
  studySessions: AdminStudySessionRow[];
  students: AdminUser[];
  submissions: AdminSubmission[];
  todayStart: Date;
  weekStart: Date;
  weeklyPlans: StudentWeeklyPlan[];
};

const getDaysSince = (value: string | null, now: Date) => {
  if (!value) return Number.POSITIVE_INFINITY;
  return Math.floor((now.getTime() - new Date(value).getTime()) / DAY_MS);
};

const assignmentAppliesToStudent = (
  assignment: AdminAssignment,
  student: AdminUser,
) => {
  if (assignment.student_id) {
    return assignment.student_id === student.id;
  }

  if (assignment.grade === null || typeof assignment.grade === 'undefined') {
    return true;
  }

  return String(assignment.grade) === String(student.grade);
};

const getQuizPercent = (result?: AdminQuizResultRow | null) => {
  if (!result) return null;
  return Math.round((result.score / Math.max(result.total_questions, 1)) * 100);
};

export const getFollowUpStatus = (
  followUpAt: string | null | undefined,
  todayStart: Date,
): 'overdue' | 'today' | 'upcoming' | 'none' => {
  if (!followUpAt) return 'none';
  const date = new Date(followUpAt);
  if (Number.isNaN(date.getTime())) return 'none';
  const nextDayStart = new Date(todayStart.getTime() + DAY_MS);
  if (date.getTime() < todayStart.getTime()) return 'overdue';
  if (date.getTime() < nextDayStart.getTime()) return 'today';
  return 'upcoming';
};

export const buildTrackingInsights = ({
  activityEvents,
  adminStatuses,
  assignments,
  notifications,
  now = new Date(),
  quizResults,
  studyGoals,
  studySessions,
  students,
  submissions,
  todayStart,
  weekStart,
  weeklyPlans,
}: BuildTrackingInsightsInput): TrackingInsight[] => {
  const submissionsByStudent = new Map<string, Set<string>>();
  for (const submission of submissions) {
    const set =
      submissionsByStudent.get(submission.student_id) ?? new Set<string>();
    set.add(submission.assignment_id);
    submissionsByStudent.set(submission.student_id, set);
  }

  const quizByStudent = new Map<string, AdminQuizResultRow[]>();
  for (const result of quizResults) {
    const rows = quizByStudent.get(result.user_id) ?? [];
    rows.push(result);
    quizByStudent.set(result.user_id, rows);
  }

  const sessionsByStudent = new Map<string, AdminStudySessionRow[]>();
  for (const session of studySessions) {
    const rows = sessionsByStudent.get(session.user_id) ?? [];
    rows.push(session);
    sessionsByStudent.set(session.user_id, rows);
  }

  const eventsByStudent = new Map<string, StudentActivityEvent[]>();
  for (const event of activityEvents) {
    const rows = eventsByStudent.get(event.user_id) ?? [];
    rows.push(event);
    eventsByStudent.set(event.user_id, rows);
  }

  const goalsByStudent = new Map<string, AdminStudyGoalRow[]>();
  for (const goal of studyGoals) {
    const rows = goalsByStudent.get(goal.user_id) ?? [];
    rows.push(goal);
    goalsByStudent.set(goal.user_id, rows);
  }
  const statusesByStudent = new Map(
    adminStatuses.map((status) => [status.student_id, status]),
  );
  const plansByStudent = new Map<string, StudentWeeklyPlan[]>();
  for (const plan of weeklyPlans) {
    const rows = plansByStudent.get(plan.student_id) ?? [];
    rows.push(plan);
    plansByStudent.set(plan.student_id, rows);
  }

  const unreadMessagesByStudent = new Map<string, number>();
  for (const notification of notifications) {
    if (notification.type !== 'message' || notification.is_read) continue;
    const parsed = parseSupportPayload(notification.message);
    if (!parsed?.sender_id) continue;
    unreadMessagesByStudent.set(
      parsed.sender_id,
      (unreadMessagesByStudent.get(parsed.sender_id) || 0) + 1,
    );
  }

  return students.map((student) => {
    const submittedAssignments =
      submissionsByStudent.get(student.id) ?? new Set<string>();
    const studentAssignments = assignments.filter((assignment) =>
      assignmentAppliesToStudent(assignment, student),
    );
    const overdueAssignments = studentAssignments.filter((assignment) => {
      if (!assignment.due_date || submittedAssignments.has(assignment.id)) {
        return false;
      }
      return new Date(assignment.due_date).getTime() < now.getTime();
    });

    const studentQuizResults = quizByStudent.get(student.id) ?? [];
    const latestQuiz = studentQuizResults[0] ?? null;
    const latestQuizPercent = getQuizPercent(latestQuiz);
    const studentSessions = sessionsByStudent.get(student.id) ?? [];
    const weeklyMinutes = studentSessions
      .filter((session) => new Date(session.date) >= weekStart)
      .reduce((sum, session) => sum + (session.duration || 0), 0);
    const targetMinutes =
      resolveCurrentGoal(goalsByStudent.get(student.id), now).target_duration ??
      600;
    const weeklyProgress = Math.round(
      (weeklyMinutes / Math.max(targetMinutes, 1)) * 100,
    );

    const candidateDates = [
      ...studentSessions.map((session) => session.date),
      ...studentQuizResults.map((result) => result.completed_at),
      ...submissions
        .filter((submission) => submission.student_id === student.id)
        .map((submission) => submission.submitted_at || null),
      ...(eventsByStudent.get(student.id) ?? []).map(
        (event) => event.created_at,
      ),
    ].filter(Boolean) as string[];
    const lastActivityAt =
      candidateDates.sort(
        (left, right) => new Date(right).getTime() - new Date(left).getTime(),
      )[0] ||
      student.created_at ||
      null;
    const inactiveDays = getDaysSince(lastActivityAt, now);
    const status = statusesByStudent.get(student.id) ?? null;
    const studentPlans = plansByStudent.get(student.id) ?? [];
    const currentWeekPlan = studentPlans.find(
      (plan) => plan.week_start === toLocalDateKey(weekStart),
    );

    const riskReasons: string[] = [];
    if (inactiveDays >= 7) riskReasons.push('7+ gün pasif');
    if (overdueAssignments.length > 0) riskReasons.push('Gecikmiş ödev');
    if (latestQuizPercent !== null && latestQuizPercent < 60) {
      riskReasons.push('Düşük son test');
    }
    if (weeklyProgress < 40 && now.getDay() >= 4) {
      riskReasons.push('Haftalık hedef geride');
    }
    if ((unreadMessagesByStudent.get(student.id) || 0) > 0) {
      riskReasons.push('Okunmamış mesaj');
    }

    const riskLevel: 'high' | 'medium' | 'low' =
      status?.status === 'risk' || riskReasons.length >= 2
        ? 'high'
        : status?.status === 'watch' || riskReasons.length === 1
          ? 'medium'
          : 'low';
    const activityStatus =
      lastActivityAt && new Date(lastActivityAt) >= todayStart
        ? 'today'
        : inactiveDays <= 7
          ? 'week'
          : 'inactive';

    return {
      activityStatus,
      currentWeekPlan,
      followUpStatus: getFollowUpStatus(status?.follow_up_at, todayStart),
      inactiveDays,
      lastActivityAt,
      latestQuizPercent,
      overdueAssignments,
      riskLevel,
      riskReasons,
      status,
      student,
      targetMinutes,
      unreadMessages: unreadMessagesByStudent.get(student.id) || 0,
      weeklyMinutes,
      weeklyProgress,
    };
  });
};

export const buildTrackingDashboard = (insights: TrackingInsight[]) => {
  const activeToday = insights.filter(
    (insight) => insight.activityStatus === 'today',
  ).length;
  const inactive = insights.filter(
    (insight) => insight.inactiveDays >= 7,
  ).length;
  const highRisk = insights.filter(
    (insight) => insight.riskLevel === 'high',
  ).length;
  const unreadMessages = insights.reduce(
    (sum, insight) => sum + insight.unreadMessages,
    0,
  );

  return { activeToday, highRisk, inactive, unreadMessages };
};

export type TrackingSortOption =
  | 'risk'
  | 'lastActivity'
  | 'inactiveDays'
  | 'unreadMessages'
  | 'weeklyTargetLag'
  | 'latestQuizPercent';

const RISK_ORDER = { high: 0, medium: 1, low: 2 };

// Küçük değer listede önce gelir.
const SORT_VALUES: Record<
  TrackingSortOption,
  (insight: TrackingInsight) => number
> = {
  risk: (insight) => RISK_ORDER[insight.riskLevel],
  lastActivity: (insight) =>
    insight.lastActivityAt
      ? -new Date(insight.lastActivityAt).getTime()
      : Number.POSITIVE_INFINITY,
  inactiveDays: (insight) => -insight.inactiveDays,
  unreadMessages: (insight) => -insight.unreadMessages,
  weeklyTargetLag: (insight) =>
    Math.min(insight.weeklyMinutes / Math.max(insight.targetMinutes, 1), 1),
  latestQuizPercent: (insight) =>
    insight.latestQuizPercent ?? Number.POSITIVE_INFINITY,
};

// Sonsuz değerlerin farkı NaN olduğu için çıkarma yerine karşılaştırma yapılır.
const compareNumbers = (left: number, right: number) =>
  left === right ? 0 : left < right ? -1 : 1;

export const sortTrackingInsights = (
  insights: TrackingInsight[],
  option: TrackingSortOption,
): TrackingInsight[] =>
  [...insights].sort(
    (left, right) =>
      compareNumbers(SORT_VALUES[option](left), SORT_VALUES[option](right)) ||
      compareNumbers(SORT_VALUES.risk(left), SORT_VALUES.risk(right)) ||
      Number(Boolean(right.student.is_favorite)) -
        Number(Boolean(left.student.is_favorite)) ||
      (left.student.name || '').localeCompare(
        right.student.name || '',
        'tr-TR',
      ),
  );

export type FollowUpFilter = 'all' | 'overdue' | 'today' | 'upcoming' | 'any';

export const matchesFollowUpFilter = (
  insight: TrackingInsight,
  filter: FollowUpFilter,
): boolean => {
  if (filter === 'all') return true;
  if (filter === 'any') return insight.followUpStatus !== 'none';
  return insight.followUpStatus === filter;
};

export const appendUniqueStudentLabel = (
  existingLabels: string[] | null | undefined,
  newLabel: string,
): string[] => {
  const trimmedNew = newLabel.trim();
  const result: string[] = [];
  const seen = new Set<string>();

  for (const label of existingLabels ?? []) {
    const clean = label.trim();
    if (!clean) continue;
    const key = clean.toLocaleLowerCase('tr-TR');
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }

  if (trimmedNew) {
    const newKey = trimmedNew.toLocaleLowerCase('tr-TR');
    if (!seen.has(newKey) && result.length < 12) {
      result.push(trimmedNew);
    }
  }

  return result.slice(0, 12);
};
