import { describe, expect, it } from 'vitest';
import type {
  DashboardAssignment,
  DashboardBadge,
  DashboardDocument,
  DashboardNotification,
  DashboardQuizResult,
  DashboardQuizSummary,
  DashboardSubmission,
  StudentProfile,
} from '@/types/dashboard';
import type {
  ProfileProgressRow,
  ProfileStudySessionRow,
} from '@/features/profile/types';
import type { WeeklyWorksheetSuggestion } from '@/features/profile/weekly-worksheet';
import type { StudyGoal } from '@/features/progress/types';
import {
  buildDashboardGoalSnapshot,
  buildProfileDashboardViewModel,
  normalizeDashboardBadges,
} from '@/features/profile/utils/dashboard-view-model';

const referenceDate = new Date('2026-04-15T12:00:00Z');

const baseAssignments: DashboardAssignment[] = [
  {
    created_at: '2026-04-10T08:00:00Z',
    description: 'Üslü ifadeler çalışma kağıdı',
    due_date: '2026-04-16T12:00:00Z',
    id: 'assignment-1',
    title: 'Üslü İfadeler Ödevi',
  },
  {
    created_at: '2026-04-09T08:00:00Z',
    description: 'Karekök ödevi',
    id: 'assignment-2',
    title: 'Karekök Tekrarı',
  },
];

const baseQuizList: DashboardQuizSummary[] = [
  {
    difficulty: 'Orta',
    grade: 8,
    id: 'quiz-1',
    time_limit: 25,
    title: 'Üslü İfadeler Hız Testi',
  },
];

const baseProgressRows: ProfileProgressRow[] = [
  {
    id: 'progress-1',
    mastery_level: 45,
    topic: 'Üslü İfadeler',
  },
  {
    id: 'progress-2',
    mastery_level: 82,
    topic: 'Olasılık',
  },
];

const baseStudySessions: ProfileStudySessionRow[] = [
  {
    date: '2026-04-14',
    duration: 40,
    id: 'session-1',
  },
  {
    date: '2026-04-15',
    duration: 35,
    id: 'session-2',
  },
];

const baseGoal: StudyGoal = {
  target_duration: 180,
  week_start: '2026-04-13',
};

const baseNotifications: DashboardNotification[] = [
  {
    created_at: '2026-04-15T08:00:00Z',
    id: 'notification-1',
    is_read: false,
    message: 'Bu akşam kısa tekrar yap.',
    title: 'Uğur Hoca yazdı',
    type: 'admin-message',
    user_id: 'student-1',
  },
];

const baseDocuments: DashboardDocument[] = [
  {
    created_at: '2026-04-14T10:00:00Z',
    document_title: 'Yeni PDF',
    document_type: 'pdf',
    file_url: 'https://example.com/doc.pdf',
    id: 'document-1',
    is_read: false,
  },
];

const baseSubmissions: DashboardSubmission[] = [
  {
    assignment_id: 'assignment-2',
    feedback: 'Çözüm yöntemin temiz, bir tur daha tekrar et.',
    grade: 90,
    id: 'submission-1',
    status: 'reviewed',
    student_id: 'student-1',
    submitted_at: '2026-04-13T12:00:00Z',
  },
];

const baseQuizResults: DashboardQuizResult[] = [
  {
    completed_at: '2026-04-12T12:00:00Z',
    id: 'result-1',
    score: 78,
    total_questions: 20,
  },
];

const baseUser: StudentProfile = {
  email: 'ogrenci@example.com',
  grade: 8,
  id: 'student-1',
  isAdmin: false,
  name: 'Ayşe Öğrenci',
  current_streak: 4,
};

const baseBadges: DashboardBadge[] = [
  {
    earnedAt: '2026-04-11T08:00:00Z',
    icon: 'Award',
    id: 'badge-1',
    name: 'İlk Adım',
  },
];

const createViewModel = (overrides?: {
  assignments?: DashboardAssignment[];
  availableQuizzes?: DashboardQuizSummary[];
  badges?: DashboardBadge[];
  dueMistakesCount?: number;
  goal?: StudyGoal | null;
  notifications?: DashboardNotification[];
  progressRows?: ProfileProgressRow[];
  quizResults?: DashboardQuizResult[];
  referenceDate?: Date;
  sharedDocs?: DashboardDocument[];
  studySessions?: ProfileStudySessionRow[];
  submissions?: DashboardSubmission[];
  user?: StudentProfile | null;
  weeklyWorksheet?: WeeklyWorksheetSuggestion | null;
}) =>
  buildProfileDashboardViewModel({
    assignments: overrides?.assignments ?? baseAssignments,
    availableQuizzes: overrides?.availableQuizzes ?? baseQuizList,
    badges: overrides?.badges ?? baseBadges,
    dueMistakesCount: overrides?.dueMistakesCount ?? 0,
    goal: overrides?.goal ?? baseGoal,
    notifications: overrides?.notifications ?? baseNotifications,
    progressRows: overrides?.progressRows ?? baseProgressRows,
    quizResults: overrides?.quizResults ?? baseQuizResults,
    referenceDate: overrides?.referenceDate ?? referenceDate,
    sharedDocs: overrides?.sharedDocs ?? baseDocuments,
    studySessions: overrides?.studySessions ?? baseStudySessions,
    submissions: overrides?.submissions ?? baseSubmissions,
    user: overrides?.user ?? baseUser,
    weeklyWorksheet: overrides?.weeklyWorksheet ?? null,
  });

describe('dashboard view model', () => {
  it('prioritizes due mistakes review when due mistakes exist', () => {
    const viewModel = createViewModel({ dueMistakesCount: 5 });

    expect(viewModel.tasks.map((task) => task.id)).toEqual([
      'assignment:assignment-1',
      'mistake:due-review',
      'topic:Üslü İfadeler',
    ]);
    expect(viewModel.tasks[1]).toMatchObject({
      action: { type: 'start-mistake-review' },
      actionLabel: 'Tekrarı Başlat',
      badge: 'Tekrar',
    });
  });
  it('builds today plan tasks in the configured priority order', () => {
    const viewModel = createViewModel();

    expect(viewModel.tasks.map((task) => task.id)).toEqual([
      'assignment:assignment-1',
      'topic:Üslü İfadeler',
      'quiz:quiz-1',
    ]);
    expect(viewModel.primaryTask?.title).toBe('Yaklaşan ödevini tamamla');
  });

  it('places returned assignments behind pending ones with Teslimi İncele deep link', () => {
    const viewModel = createViewModel({
      submissions: [
        {
          assignment_id: 'assignment-2',
          feedback: '2. sorudaki işlem adımını tekrar gözden geçir.',
          id: 'submission-returned',
          status: 'returned',
          student_id: 'student-1',
          submitted_at: '2026-04-14T12:00:00Z',
        },
      ],
    });

    expect(viewModel.pendingAssignments.map((item) => item.id)).toEqual([
      'assignment-1',
    ]);
    expect(viewModel.tasks.map((task) => task.id)).toEqual([
      'assignment:assignment-1',
      'returned-assignment:assignment-2',
      'topic:Üslü İfadeler',
    ]);
    expect(viewModel.tasks[1]).toMatchObject({
      action: {
        type: 'open-document',
        url: '/odevler?assignmentId=assignment-2',
      },
      actionLabel: 'Teslimi İncele',
      badge: 'Geri Bildirim',
    });

    const onlyReturnedViewModel = createViewModel({
      assignments: [baseAssignments[1]!],
      submissions: [
        {
          assignment_id: 'assignment-2',
          feedback: 'İnceleme notu',
          id: 'submission-returned',
          status: 'returned',
          student_id: 'student-1',
          submitted_at: '2026-04-14T12:00:00Z',
        },
      ],
    });

    expect(onlyReturnedViewModel.pendingAssignments).toEqual([]);
    expect(onlyReturnedViewModel.primaryTask).toMatchObject({
      action: {
        type: 'open-document',
        url: '/odevler?assignmentId=assignment-2',
      },
      actionLabel: 'Teslimi İncele',
      id: 'returned-assignment:assignment-2',
    });
  });

  it('14 günden eski (20 gün gecikmiş) ödevi nearestAssignment olarak seçmez ve İstanbul gün sınırını korur', () => {
    const viewModel = createViewModel({
      assignments: [
        {
          created_at: '2026-03-20T08:00:00Z',
          description: 'Çok eski ödev',
          due_date: '2026-03-26T12:00:00+03:00',
          id: 'stale-20d',
          title: '20 Gün Gecikmiş Ödev',
        },
        {
          created_at: '2026-04-14T08:00:00Z',
          description: 'Yakın ödev',
          due_date: '2026-04-16T18:00:00+03:00',
          id: 'upcoming-same-tr-day',
          title: 'Bugünkü Ödev',
        },
      ],
      // UTC 2026-04-15T22:00:00Z = İstanbul 2026-04-16T01:00:00+03:00
      referenceDate: new Date('2026-04-15T22:00:00Z'),
      submissions: [],
    });

    expect(viewModel.tasks[0]).toMatchObject({
      id: 'assignment:upcoming-same-tr-day',
      meta: 'Bugün teslim',
    });
    expect(
      viewModel.tasks.some((task) => task.id === 'assignment:stale-20d'),
    ).toBe(false);
  });

  it('en güncel teslimi reviewed olan ödevi eski returned kaydına bakarak geri gönderildi göstermez', () => {
    const viewModel = createViewModel({
      assignments: [baseAssignments[1]!],
      submissions: [
        {
          assignment_id: 'assignment-2',
          feedback: 'İlk iade',
          id: 'sub-old-returned',
          status: 'returned',
          student_id: 'student-1',
          submitted_at: '2026-04-12T12:00:00Z',
        },
        {
          assignment_id: 'assignment-2',
          feedback: 'Sonra incelendi',
          id: 'sub-new-reviewed',
          status: 'reviewed',
          student_id: 'student-1',
          submitted_at: '2026-04-14T12:00:00Z',
        },
      ],
    });

    expect(
      viewModel.tasks.some((task) =>
        task.id.startsWith('returned-assignment:'),
      ),
    ).toBe(false);
  });

  it('adds the current weekly worksheet after assignment and focus tasks', () => {
    const viewModel = createViewModel({
      weeklyWorksheet: {
        description: 'Pisagor konusu için yayınlanan yaprak testi hazır.',
        documentId: 'worksheet-1',
        fileUrl: 'https://example.com/worksheet.pdf',
        grade: 8,
        href: '/icerikler?type=yaprak-test&grade=8&outcome=Pisagor',
        learningOutcome: 'M.8.3.1.5. Pisagor bağıntısını oluşturur.',
        subject: 'Pisagor',
        title: 'Bu haftanın yaprak testini çöz',
        weekEnd: '2026-04-19',
        weekStart: '2026-04-13',
      },
    });

    expect(viewModel.tasks.map((task) => task.id)).toEqual([
      'assignment:assignment-1',
      'topic:Üslü İfadeler',
      'weekly-worksheet:worksheet-1',
    ]);
    expect(viewModel.tasks[2]).toMatchObject({
      action: {
        type: 'open-document',
        url: '/icerikler?type=yaprak-test&grade=8&outcome=Pisagor',
      },
      actionLabel: 'Yaprak Teste Git',
    });
  });

  it('uses a 600-minute fallback when there is no current study goal', () => {
    const snapshot = buildDashboardGoalSnapshot({
      goal: null,
      referenceDate,
      studySessions: baseStudySessions,
    });

    expect(snapshot.targetMinutes).toBe(600);
    expect(snapshot.completedMinutes).toBe(75);
    expect(snapshot.activeDays).toBe(2);
  });

  it('builds the quick updates list from message, feedback and document sources', () => {
    const viewModel = createViewModel();

    expect(viewModel.updates.map((update) => update.type)).toEqual([
      'message',
      'document',
      'feedback',
    ]);
    expect(viewModel.updates[0]).toMatchObject({
      title: 'Uğur Hoca yazdı',
      type: 'message',
    });
  });

  it('shows only the available quick update type when one source exists', () => {
    const viewModel = createViewModel({
      notifications: [],
      sharedDocs: [],
    });

    expect(viewModel.updates).toHaveLength(1);
    expect(viewModel.updates[0]?.type).toBe('feedback');
  });

  it('returns no quick updates when there is no source data', () => {
    const viewModel = createViewModel({
      notifications: [],
      sharedDocs: [],
      submissions: [],
    });

    expect(viewModel.updates).toEqual([]);
  });

  describe('normalizeDashboardBadges', () => {
    it('returns empty array when badges input is null or undefined', () => {
      expect(normalizeDashboardBadges(null)).toEqual([]);
      expect(normalizeDashboardBadges(undefined)).toEqual([]);
    });

    it('normalizes badge row fields and sorts them by earnedAt descending', () => {
      const normalized = normalizeDashboardBadges([
        {
          badge_name: 'Eski Rozet',
          earned_at: '2026-04-01T10:00:00Z',
          icon_name: 'Trophy',
          id: 'b1',
        },
        {
          earned_at: '2026-04-10T10:00:00Z',
          icon: 'Star',
          id: 'b2',
          name: 'Yeni Rozet',
        },
        {
          id: 'b3',
        },
      ]);

      expect(normalized).toHaveLength(3);
      expect(normalized[0]?.id).toBe('b2');
      expect(normalized[0]?.name).toBe('Yeni Rozet');
      expect(normalized[0]?.icon).toBe('Star');

      expect(normalized[1]?.id).toBe('b1');
      expect(normalized[1]?.name).toBe('Eski Rozet');
      expect(normalized[1]?.icon).toBe('Trophy');

      expect(normalized[2]?.id).toBe('b3');
      expect(normalized[2]?.name).toBe('Rozet');
      expect(normalized[2]?.icon).toBe('Award');
    });
  });

  describe('motivation message rules', () => {
    it('shows momentum message when streak is 7+ and goal progress is 70%+', () => {
      const viewModel = createViewModel({
        goal: { target_duration: 60, week_start: '2026-04-13' },
        progressRows: [{ id: 'p1', mastery_level: 90, topic: 'Geometri' }],
        studySessions: [{ date: '2026-04-14', duration: 50, id: 's1' }],
        user: { ...baseUser, current_streak: 8 },
      });

      expect(viewModel.motivationMessage).toContain('Ritmin güçlü');
    });

    it('shows quiz encouragement when score is 80+ without streak bonus', () => {
      const viewModel = createViewModel({
        goal: { target_duration: 300, week_start: '2026-04-13' },
        progressRows: [{ id: 'p1', mastery_level: 90, topic: 'Geometri' }],
        quizResults: [
          {
            completed_at: '2026-04-14T10:00:00Z',
            id: 'q1',
            score: 85,
            total_questions: 100,
          },
        ],
        studySessions: [],
        user: { ...baseUser, current_streak: 2 },
      });

      expect(viewModel.motivationMessage).toContain(
        'Son test sonucunda güçlü görünüyorsun',
      );
    });

    it('shows remaining minutes message when no focus topic exists', () => {
      const viewModel = createViewModel({
        goal: { target_duration: 100, week_start: '2026-04-13' },
        progressRows: [], // No focus topic
        quizResults: [],
        studySessions: [{ date: '2026-04-14', duration: 40, id: 's1' }],
        user: { ...baseUser, current_streak: 2 },
      });

      expect(viewModel.motivationMessage).toContain(
        'Haftalık hedef için 60 dakika daha ayırman yeterli',
      );
    });

    it('shows baseline message when all goals met and no focus topic', () => {
      const viewModel = createViewModel({
        goal: { target_duration: 40, week_start: '2026-04-13' },
        progressRows: [], // No focus topic
        quizResults: [],
        studySessions: [{ date: '2026-04-14', duration: 40, id: 's1' }],
        user: { ...baseUser, current_streak: 2 },
      });

      expect(viewModel.motivationMessage).toContain(
        'Bugün için temel çizgiyi korudun',
      );
    });
  });
});
