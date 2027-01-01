import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GET } from './route';

const rpcMock = vi.hoisted(() => vi.fn());
const submissionsRangeMock = vi.hoisted(() => vi.fn());
const submissionsQuery = vi.hoisted(() => ({
  select: vi.fn(),
  lt: vi.fn(),
  order: vi.fn(),
}));
const storageRemoveMock = vi.hoisted(() => vi.fn());
const storageFromMock = vi.hoisted(() => vi.fn());

vi.mock('@/lib/cron-auth', () => ({
  isAuthorizedCronRequest: vi.fn(),
}));

vi.mock('@/features/assignments/server/assignmentReminders', () => ({
  sendDueAssignmentReminders: vi.fn(),
}));

vi.mock('@/features/live-lessons/server/liveLessons', () => ({
  sendDueLiveLessonReminders: vi.fn(),
}));

vi.mock('@/features/profile/server/streakReminders', () => ({
  sendDueStreakReminders: vi
    .fn()
    .mockResolvedValue({ remindedCount: 3, studentIds: ['s-1'] }),
}));

vi.mock('@/features/support/server/notificationRetention', () => ({
  cleanupExpiredNotifications: vi.fn(),
}));

vi.mock('@/lib/worksheet-candidate-scan', () => ({
  scanCurrentWeekWorksheetCandidates: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: vi.fn().mockReturnValue({
    from: vi.fn((table: string) =>
      table === 'assignment_submissions'
        ? submissionsQuery
        : { select: vi.fn().mockResolvedValue({ count: 42, error: null }) },
    ),
    rpc: rpcMock,
    storage: { from: storageFromMock },
  }),
}));

vi.mock('@/lib/logger', () => ({
  createLogger: () => ({
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  }),
}));

import { isAuthorizedCronRequest } from '@/lib/cron-auth';
import { sendDueAssignmentReminders } from '@/features/assignments/server/assignmentReminders';
import { sendDueLiveLessonReminders } from '@/features/live-lessons/server/liveLessons';
import { scanCurrentWeekWorksheetCandidates } from '@/lib/worksheet-candidate-scan';
import { cleanupExpiredNotifications } from '@/features/support/server/notificationRetention';

describe('Cron Dispatch Route (/api/cron/dispatch)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rpcMock.mockImplementation((_name: string, args: { dry_run: boolean }) =>
      Promise.resolve({ data: purgeReport(args.dry_run), error: null }),
    );
    submissionsQuery.select.mockReturnValue(submissionsQuery);
    submissionsQuery.lt.mockReturnValue(submissionsQuery);
    submissionsQuery.order.mockReturnValue({ range: submissionsRangeMock });
    submissionsRangeMock.mockResolvedValue({ data: [], error: null });
    storageRemoveMock.mockImplementation((paths: string[]) =>
      Promise.resolve({ data: paths.map((name) => ({ name })), error: null }),
    );
    storageFromMock.mockReturnValue({ remove: storageRemoveMock });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('unauthorized isteklerde 401 döner', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValue(false);

    const req = new Request('https://ugurhoca.com/api/cron/dispatch');
    const res = await GET(req);

    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error).toBe('Yetkisiz istek.');
  });

  it('yetkili günlük istekte canlı ders hatırlatıcılarını ve bildirim temizliğini çalıştırır', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);
    vi.mocked(sendDueLiveLessonReminders).mockResolvedValue({
      sent: 1,
    });

    const req = new Request('https://ugurhoca.com/api/cron/dispatch?job=daily');
    const res = await GET(req);

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(sendDueAssignmentReminders).not.toHaveBeenCalled();
    expect(sendDueLiveLessonReminders).toHaveBeenCalledTimes(1);
    expect(cleanupExpiredNotifications).toHaveBeenCalledTimes(1);
    expect(rpcMock).toHaveBeenCalledWith('purge_expired_personal_data', {
      dry_run: expect.any(Boolean),
    });
    expect(scanCurrentWeekWorksheetCandidates).not.toHaveBeenCalled();
    expect(data.results.assignmentReminders).toBeUndefined();
  });

  it('job=weekly parametresinde haftalık çalışma kâğıdı aday taramasını çalıştırır', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);
    vi.mocked(scanCurrentWeekWorksheetCandidates).mockResolvedValue({
      candidatesCreated: 5,
      weekNumber: 12,
    } as never);

    const req = new Request(
      'https://ugurhoca.com/api/cron/dispatch?job=weekly',
    );
    const res = await GET(req);

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(scanCurrentWeekWorksheetCandidates).toHaveBeenCalledTimes(1);
    expect(sendDueAssignmentReminders).not.toHaveBeenCalled();
    expect(sendDueLiveLessonReminders).not.toHaveBeenCalled();
    expect(data.results.worksheetCandidates).toEqual({
      candidatesCreated: 5,
      weekNumber: 12,
    });
  });

  it('job=supabase-keepalive parametresinde veritabanı uyandırma sorgusunu çalıştırır', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);

    const req = new Request(
      'https://ugurhoca.com/api/cron/dispatch?job=supabase-keepalive',
    );
    const res = await GET(req);

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.results.supabaseKeepalive).toEqual({
      ok: true,
      count: 42,
    });
  });

  it('job=streak-reminders parametresinde seri hatırlatıcılarını çalıştırır', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);

    const req = new Request(
      'https://ugurhoca.com/api/cron/dispatch?job=streak-reminders',
    );
    const res = await GET(req);

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.results.streakReminders).toEqual({
      remindedCount: 3,
      studentIds: ['s-1'],
    });
  });

  it('job=notification-retention yalnız eski bildirim temizliğini çalıştırır', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);

    const response = await GET(
      new Request(
        'https://ugurhoca.com/api/cron/dispatch?job=notification-retention',
      ),
    );

    expect(response.status).toBe(200);
    expect(cleanupExpiredNotifications).toHaveBeenCalledTimes(1);
    expect(sendDueAssignmentReminders).not.toHaveBeenCalled();
    expect(sendDueLiveLessonReminders).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      results: { notificationRetention: { ok: true } },
    });
  });

  it('bildirim temizliği başarısızsa cron hatasını görünür kılar', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);
    vi.mocked(cleanupExpiredNotifications).mockRejectedValueOnce(
      new Error('Veritabanı hatası'),
    );

    const response = await GET(
      new Request(
        'https://ugurhoca.com/api/cron/dispatch?job=notification-retention',
      ),
    );

    expect(response.status).toBe(207);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      errors: { notificationRetention: 'Veritabanı hatası' },
    });
  });

  it('bildirim temizliği sonucunu rapora yazar', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);
    vi.mocked(cleanupExpiredNotifications).mockResolvedValueOnce({
      deletedNotifications: 4,
      deletedStorageObjects: 2,
      retentionDays: 365,
    });

    const response = await GET(
      new Request(
        'https://ugurhoca.com/api/cron/dispatch?job=notification-retention',
      ),
    );

    expect(rpcMock).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      results: {
        notificationRetention: {
          ok: true,
          deletedNotifications: 4,
          deletedStorageObjects: 2,
          retentionDays: 365,
        },
      },
    });
  });

  describe('job=personal-data-retention', () => {
    const request = (query = '') =>
      new Request(
        `https://ugurhoca.com/api/cron/dispatch?job=personal-data-retention${query}`,
      );

    const enableRealPurge = (iso = '2027-01-15T00:00:00.000Z') => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(iso));
      vi.stubEnv('PERSONAL_DATA_PURGE_DRY_RUN', 'false');
      vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);
    };

    it('varsayılan olarak (env yokken) 15 Ocak 2027 sonrası da yalnız dry-run sayar', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2027-03-01T00:00:00.000Z'));
      vi.stubEnv('PERSONAL_DATA_PURGE_DRY_RUN', '');
      vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);

      const response = await GET(request());

      expect(response.status).toBe(200);
      expect(rpcMock).toHaveBeenCalledTimes(1);
      expect(rpcMock).toHaveBeenCalledWith('purge_expired_personal_data', {
        dry_run: true,
      });
      expect(submissionsQuery.select).not.toHaveBeenCalled();
      expect(storageRemoveMock).not.toHaveBeenCalled();
      expect(cleanupExpiredNotifications).not.toHaveBeenCalled();
      expect(sendDueLiveLessonReminders).not.toHaveBeenCalled();
      const body = await response.json();
      expect(body).toMatchObject({
        ok: true,
        results: {
          personalDataRetention: { dryRun: true, ...purgeReport(true) },
        },
      });
      expect(
        body.results.personalDataRetention.deletedSubmissionFiles,
      ).toBeUndefined();
    });

    it('PERSONAL_DATA_PURGE_DRY_RUN=false olsa bile 15 Ocak 2027 öncesi dry-run kalır', async () => {
      enableRealPurge('2027-01-14T23:59:59.000Z');

      await GET(request());

      expect(rpcMock).toHaveBeenCalledTimes(1);
      expect(rpcMock).toHaveBeenCalledWith('purge_expired_personal_data', {
        dry_run: true,
      });
      expect(storageRemoveMock).not.toHaveBeenCalled();
    });

    it('PERSONAL_DATA_PURGE_DRY_RUN=true ortam değişkeni dry-run zorlar', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2027-03-01T00:00:00.000Z'));
      vi.stubEnv('PERSONAL_DATA_PURGE_DRY_RUN', 'true');
      vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);

      await GET(request());

      expect(rpcMock).toHaveBeenCalledTimes(1);
      expect(rpcMock).toHaveBeenCalledWith('purge_expired_personal_data', {
        dry_run: true,
      });
    });

    it('env=false iken dry_run=true sorgu parametresi dry-run zorlar', async () => {
      enableRealPurge('2027-03-01T00:00:00.000Z');

      await GET(request('&dry_run=true'));

      expect(rpcMock).toHaveBeenCalledTimes(1);
      expect(rpcMock).toHaveBeenCalledWith('purge_expired_personal_data', {
        dry_run: true,
      });
      expect(storageRemoveMock).not.toHaveBeenCalled();
    });

    it('açıkça etkinleştirilince önce süresi dolan teslim dosyalarını güvenli yollarla siler, sonra satırları siler', async () => {
      enableRealPurge();
      const student = '62000000-0000-4000-8000-00000000000a';
      const other = '62000000-0000-4000-8000-00000000000b';
      const submissionId = '62000000-0000-4000-8000-000000000511';
      submissionsRangeMock.mockResolvedValueOnce({
        data: [
          {
            id: submissionId,
            student_id: student,
            file_url: `${student}/odev.jpg`,
            annotated_feedback_url: `https://abcdefgh.supabase.co/storage/v1/object/sign/submissions/annotations/${submissionId}_1.png?token=x`,
          },
          {
            id: '62000000-0000-4000-8000-000000000512',
            student_id: student,
            file_url: `${other}/baskasinin.jpg`,
            annotated_feedback_url: `annotations/${submissionId}_1.png`,
          },
          {
            id: '62000000-0000-4000-8000-000000000513',
            student_id: student,
            file_url: `${student}/../${other}/x.jpg`,
            annotated_feedback_url: 'https://evil.example/annotations/x.png',
          },
        ],
        error: null,
      });

      const response = await GET(request());

      expect(rpcMock).toHaveBeenNthCalledWith(
        1,
        'purge_expired_personal_data',
        { dry_run: true },
      );
      expect(rpcMock).toHaveBeenNthCalledWith(
        2,
        'purge_expired_personal_data',
        { dry_run: false },
      );
      expect(submissionsQuery.select).toHaveBeenCalledWith(
        'id, student_id, file_url, annotated_feedback_url',
      );
      expect(submissionsQuery.lt).toHaveBeenCalledWith(
        'submitted_at',
        purgeReport(true).cutoffs.academic_records,
      );
      expect(storageFromMock).toHaveBeenCalledWith('submissions');
      expect(storageRemoveMock).toHaveBeenCalledTimes(1);
      expect(storageRemoveMock).toHaveBeenCalledWith([
        `${student}/odev.jpg`,
        `annotations/${submissionId}_1.png`,
      ]);
      expect(storageRemoveMock.mock.invocationCallOrder[0]).toBeLessThan(
        rpcMock.mock.invocationCallOrder[1],
      );
      await expect(response.json()).resolves.toMatchObject({
        ok: true,
        results: {
          personalDataRetention: {
            dryRun: false,
            ...purgeReport(false),
            deletedSubmissionFiles: 2,
          },
        },
      });
    });

    it('teslim dosyası silinemezse satır silme RPC’sini çağırmaz ve hatayı raporlar', async () => {
      enableRealPurge();
      submissionsRangeMock.mockResolvedValueOnce({
        data: [
          {
            id: '62000000-0000-4000-8000-000000000511',
            student_id: '62000000-0000-4000-8000-00000000000a',
            file_url: '62000000-0000-4000-8000-00000000000a/odev.jpg',
            annotated_feedback_url: null,
          },
        ],
        error: null,
      });
      storageRemoveMock.mockResolvedValueOnce({
        data: null,
        error: { message: 'storage down' },
      });

      const response = await GET(request());

      expect(rpcMock).not.toHaveBeenCalledWith('purge_expired_personal_data', {
        dry_run: false,
      });
      expect(response.status).toBe(207);
      await expect(response.json()).resolves.toMatchObject({
        ok: false,
        errors: {
          personalDataRetention: expect.stringMatching(/storage down/),
        },
      });
    });

    it('RPC hatasını 207 ile görünür kılar', async () => {
      vi.mocked(isAuthorizedCronRequest).mockReturnValue(true);
      rpcMock.mockResolvedValueOnce({
        data: null,
        error: {
          message: 'permission denied for function purge_expired_personal_data',
        },
      });

      const response = await GET(request());

      expect(response.status).toBe(207);
      await expect(response.json()).resolves.toMatchObject({
        ok: false,
        errors: {
          personalDataRetention:
            'permission denied for function purge_expired_personal_data',
        },
      });
    });
  });
});

function purgeReport(dryRun: boolean) {
  return {
    dry_run: dryRun,
    cutoffs: {
      password_reset_requests: '2026-10-03T00:00:00+00:00',
      student_activity_events: '2026-01-01T00:00:00+00:00',
      academic_records: '2024-08-31T21:00:00+00:00',
    },
    counts: {
      password_reset_requests: 1,
      student_activity_events: 2,
      quiz_results: 3,
      assignment_submissions: 4,
    },
  };
}
