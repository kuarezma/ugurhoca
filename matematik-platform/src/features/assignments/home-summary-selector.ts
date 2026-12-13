import { formatIstanbulDate, ISTANBUL_TIME_ZONE } from '@/lib/date-format';

const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_OVERDUE_DAYS = 14;
export const STALE_OVERDUE_MS = STALE_OVERDUE_DAYS * DAY_MS;

export type HomeSummaryAssignmentInput = {
  id: string;
  title: string;
  description?: string | null;
  unit_or_topic?: string | null;
  subject?: string | null;
  due_date?: string | null;
  created_at?: string | null;
};

export type HomeSummarySubmissionInput = {
  assignment_id: string;
  status?: string | null;
  submitted_at?: string | null;
  created_at?: string | null;
};

export type HomePrimaryAssignment = {
  id: string;
  title: string;
  description: string | null;
  unitOrTopic: string | null;
  dueAt: string | null;
  isOverdue: boolean;
  badgeLabel: string;
  href: string;
};

export type HomeReturnedAssignment = {
  id: string;
  title: string;
  href: string;
};

export type HomeAssignmentSummaryResult = {
  primaryAssignment: HomePrimaryAssignment | null;
  activePendingCount: number;
  staleOverdueCount: number;
  totalUnsubmittedCount: number;
  returnedAssignment: HomeReturnedAssignment | null;
};

const parseValidDate = (value?: string | null): Date | null => {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getTimestampOrZero = (value?: string | null): number => {
  const parsed = parseValidDate(value);
  return parsed ? parsed.getTime() : 0;
};

export const getIstanbulDayNumber = (date: Date): number => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ISTANBUL_TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);

  const year = Number(parts.find((part) => part.type === 'year')?.value ?? 0);
  const month = Number(parts.find((part) => part.type === 'month')?.value ?? 1);
  const day = Number(parts.find((part) => part.type === 'day')?.value ?? 1);

  return Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
};

/**
 * Ödev son teslim tarihini İstanbul saat dilimine göre ana sayfa rozet metnine dönüştürür.
 */
export const formatAssignmentDueBadge = (
  dueDate?: string | null,
  now: Date = new Date(),
): string => {
  const parsedDue = parseValidDate(dueDate);
  if (!parsedDue) {
    return 'ÖDEV';
  }

  const dayDiff = getIstanbulDayNumber(parsedDue) - getIstanbulDayNumber(now);
  const isOverdue = parsedDue.getTime() < now.getTime();

  if (dayDiff < 0 || (dayDiff === 0 && isOverdue)) {
    return 'ÖDEV · GECİKTİ';
  }

  if (dayDiff === 0) {
    return 'ÖDEV · BUGÜN TESLİM';
  }

  if (dayDiff === 1) {
    return 'ÖDEV · YARIN TESLİM';
  }

  const formattedDayMonth = formatIstanbulDate(parsedDue, {
    day: 'numeric',
    month: 'long',
  }).toLocaleUpperCase('tr-TR');

  return `ÖDEV · ${formattedDayMonth} TESLİM`;
};

const compareUnsubmittedAssignments = (
  left: HomeSummaryAssignmentInput,
  right: HomeSummaryAssignmentInput,
): number => {
  const leftDue = parseValidDate(left.due_date);
  const rightDue = parseValidDate(right.due_date);

  if (leftDue && !rightDue) {
    return -1;
  }

  if (!leftDue && rightDue) {
    return 1;
  }

  if (leftDue && rightDue) {
    const dueDiff = leftDue.getTime() - rightDue.getTime();
    if (dueDiff !== 0) {
      return dueDiff;
    }
  }

  return (
    getTimestampOrZero(right.created_at) - getTimestampOrZero(left.created_at)
  );
};

const resolveUnitOrTopic = (
  assignment: HomeSummaryAssignmentInput,
): string | null => {
  if (
    typeof assignment.unit_or_topic === 'string' &&
    assignment.unit_or_topic.trim().length > 0
  ) {
    return assignment.unit_or_topic.trim();
  }

  if (
    typeof assignment.subject === 'string' &&
    assignment.subject.trim().length > 0
  ) {
    return assignment.subject.trim();
  }

  return null;
};

/**
 * Öğrencinin ana sayfasında gösterilecek birincil ödevi, gecikmiş kesim sayılarını
 * ve geri gönderilen (returned) ödev özetini saf olarak seçer.
 */
export const selectHomeAssignmentSummary = ({
  assignments,
  submissions,
  now = new Date(),
}: {
  assignments: HomeSummaryAssignmentInput[];
  submissions: HomeSummarySubmissionInput[];
  now?: Date;
}): HomeAssignmentSummaryResult => {
  // Aynı ödev için birden fazla teslim kaydı varsa en güncel olanı esas al.
  const latestSubmissionByAssignmentId = new Map<
    string,
    HomeSummarySubmissionInput
  >();
  const sortedSubmissions = [...submissions].sort(
    (left, right) =>
      getTimestampOrZero(right.submitted_at ?? right.created_at) -
      getTimestampOrZero(left.submitted_at ?? left.created_at),
  );

  for (const submission of sortedSubmissions) {
    if (!latestSubmissionByAssignmentId.has(submission.assignment_id)) {
      latestSubmissionByAssignmentId.set(submission.assignment_id, submission);
    }
  }

  const unsubmittedAssignments = assignments
    .filter((assignment) => !latestSubmissionByAssignmentId.has(assignment.id))
    .sort(compareUnsubmittedAssignments);

  const activeOrRecentAssignments: HomeSummaryAssignmentInput[] = [];
  const staleOverdueAssignments: HomeSummaryAssignmentInput[] = [];
  const nowMs = now.getTime();

  for (const assignment of unsubmittedAssignments) {
    const parsedDue = parseValidDate(assignment.due_date);
    if (parsedDue && nowMs - parsedDue.getTime() > STALE_OVERDUE_MS) {
      staleOverdueAssignments.push(assignment);
    } else {
      activeOrRecentAssignments.push(assignment);
    }
  }

  const primary = activeOrRecentAssignments[0] ?? null;
  const primaryAssignment: HomePrimaryAssignment | null = primary
    ? (() => {
        const parsedDue = parseValidDate(primary.due_date);
        const isOverdue = parsedDue ? parsedDue.getTime() < nowMs : false;

        return {
          id: primary.id,
          title: primary.title,
          description: primary.description ?? null,
          unitOrTopic: resolveUnitOrTopic(primary),
          dueAt: primary.due_date ?? null,
          isOverdue,
          badgeLabel: formatAssignmentDueBadge(primary.due_date, now),
          href: `/odevler?assignmentId=${primary.id}`,
        };
      })()
    : null;

  // returned ödevler ikinci yükleme açılamadığı için primaryAssignment yerine ayrı özetlenir.
  const assignmentById = new Map(
    assignments.map((assignment) => [assignment.id, assignment]),
  );
  const latestReturnedSubmission = [
    ...latestSubmissionByAssignmentId.values(),
  ].find(
    (submission) =>
      submission.status === 'returned' &&
      assignmentById.has(submission.assignment_id),
  );
  const returnedTarget = latestReturnedSubmission
    ? (assignmentById.get(latestReturnedSubmission.assignment_id) ?? null)
    : null;

  const returnedAssignment: HomeReturnedAssignment | null = returnedTarget
    ? {
        id: returnedTarget.id,
        title: returnedTarget.title,
        href: `/odevler?assignmentId=${returnedTarget.id}`,
      }
    : null;

  return {
    primaryAssignment,
    activePendingCount: activeOrRecentAssignments.length,
    staleOverdueCount: staleOverdueAssignments.length,
    totalUnsubmittedCount: unsubmittedAssignments.length,
    returnedAssignment,
  };
};
