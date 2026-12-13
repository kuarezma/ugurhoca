import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockGetVerifiedServerUser,
  mockGetServerAccessToken,
  mockCreateServerSupabaseClient,
} = vi.hoisted(() => ({
  mockGetVerifiedServerUser: vi.fn(),
  mockGetServerAccessToken: vi.fn(),
  mockCreateServerSupabaseClient: vi.fn(),
}));

vi.mock('@/lib/auth-verify.server', () => ({
  getVerifiedServerUser: mockGetVerifiedServerUser,
}));
vi.mock('@/lib/auth-snapshot.server', () => ({
  getServerAccessToken: mockGetServerAccessToken,
}));
vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: mockCreateServerSupabaseClient,
}));

import { GET } from './route';

type TableMockResult = {
  data?: unknown;
  count?: number | null;
  error?: unknown;
};

const createMockSupabase = (tableResults: Record<string, TableMockResult>) => {
  const calls: Array<{ table: string; method: string; args: unknown[] }> = [];

  const from = vi.fn((table: string) => {
    calls.push({ table, method: 'from', args: [table] });
    const result = tableResults[table] ?? { data: [], count: 0, error: null };
    const builder: object = new Proxy(
      {},
      {
        get(_target, prop) {
          if (prop === 'then') {
            return (resolve: (value: unknown) => void) => resolve(result);
          }
          return (...args: unknown[]) => {
            calls.push({ table, method: String(prop), args });
            return builder;
          };
        },
      },
    );
    return builder;
  });

  return { calls, client: { from } };
};

const expectNoStoreHeaders = (response: Response) => {
  expect(response.headers.get('cache-control')).toBe(
    'private, no-store, max-age=0, must-revalidate',
  );
  expect(response.headers.get('vary')).toBe('Cookie, Authorization');
};

describe('GET /api/home/summary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-13T09:00:00+03:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('anonim istekte authenticated: false ve private, no-store başlıkları döndürür', async () => {
    mockGetVerifiedServerUser.mockResolvedValue(null);
    mockGetServerAccessToken.mockResolvedValue(null);

    const response = await GET();

    expect(response.status).toBe(200);
    expectNoStoreHeaders(response);
    expect(await response.json()).toEqual({ authenticated: false });
    expect(mockCreateServerSupabaseClient).not.toHaveBeenCalled();
  });

  it('bekleyen ödevi olan yetkili öğrenci için doğru scoped sorgu ve özeti döndürür', async () => {
    mockGetVerifiedServerUser.mockResolvedValue({
      id: 'student-7a',
      name: 'Öğrenci A',
      email: 'a@example.com',
      grade: 7,
      accessGrade: '7',
      isAdmin: false,
    });
    mockGetServerAccessToken.mockResolvedValue('token-7a');

    const { calls, client } = createMockSupabase({
      assignments: {
        data: [
          {
            id: 'assign-1',
            title: 'Oran Orantı Testi',
            description: 'Sayfa 40-42',
            unit_or_topic: 'Oran Orantı',
            due_date: '2026-12-14T18:00:00+03:00',
            created_at: '2026-12-10T10:00:00+03:00',
          },
        ],
        error: null,
      },
      assignment_submissions: { data: [], error: null },
      shared_documents: { data: null, count: 3, error: null },
    });
    mockCreateServerSupabaseClient.mockReturnValue(client);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expectNoStoreHeaders(response);
    expect(calls).toContainEqual({
      table: 'assignments',
      method: 'or',
      args: ['student_id.eq.student-7a,and(student_id.is.null,grade.eq.7)'],
    });
    expect(body).toEqual({
      authenticated: true,
      userId: 'student-7a',
      grade: 7,
      role: 'student',
      primaryAssignment: {
        id: 'assign-1',
        title: 'Oran Orantı Testi',
        description: 'Sayfa 40-42',
        unitOrTopic: 'Oran Orantı',
        dueAt: '2026-12-14T18:00:00+03:00',
        isOverdue: false,
        badgeLabel: 'ÖDEV · YARIN TESLİM',
        href: '/odevler?assignmentId=assign-1',
      },
      activePendingCount: 1,
      staleOverdueCount: 0,
      returnedAssignment: null,
      unreadSharedDocsCount: 3,
    });
  });

  it('ödevsiz yetkili öğrenci için primaryAssignment null döndürür', async () => {
    mockGetVerifiedServerUser.mockResolvedValue({
      id: 'student-empty',
      name: 'Öğrenci Boş',
      email: 'bos@example.com',
      grade: 'Mezun',
      accessGrade: 'Mezun',
      isAdmin: false,
    });
    mockGetServerAccessToken.mockResolvedValue('token-empty');

    const { calls, client } = createMockSupabase({
      assignments: { data: [], error: null },
      assignment_submissions: { data: [], error: null },
      shared_documents: { data: null, count: 0, error: null },
    });
    mockCreateServerSupabaseClient.mockReturnValue(client);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expectNoStoreHeaders(response);
    expect(calls).toContainEqual({
      table: 'assignments',
      method: 'or',
      args: ['student_id.eq.student-empty,and(student_id.is.null,grade.eq.0)'],
    });
    expect(body).toEqual({
      authenticated: true,
      userId: 'student-empty',
      grade: 0,
      role: 'student',
      primaryAssignment: null,
      activePendingCount: 0,
      staleOverdueCount: 0,
      returnedAssignment: null,
      unreadSharedDocsCount: 0,
    });
  });

  it('returned ödevi yeni teslim bekleyen primaryAssignment olarak seçmez, returnedAssignment alanında döndürür', async () => {
    mockGetVerifiedServerUser.mockResolvedValue({
      id: 'student-ret',
      name: 'Öğrenci Ret',
      email: 'ret@example.com',
      grade: 8,
      accessGrade: '8',
      isAdmin: false,
    });
    mockGetServerAccessToken.mockResolvedValue('token-ret');

    const { client } = createMockSupabase({
      assignments: {
        data: [
          {
            id: 'assign-ret',
            title: 'Kareköklü İfadeler',
            due_date: '2026-12-13T18:00:00+03:00',
            created_at: '2026-12-10T10:00:00+03:00',
          },
        ],
        error: null,
      },
      assignment_submissions: {
        data: [
          {
            assignment_id: 'assign-ret',
            status: 'returned',
            submitted_at: '2026-12-12T10:00:00+03:00',
          },
        ],
        error: null,
      },
      shared_documents: { data: null, count: 1, error: null },
    });
    mockCreateServerSupabaseClient.mockReturnValue(client);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expectNoStoreHeaders(response);
    expect(body).toMatchObject({
      authenticated: true,
      primaryAssignment: null,
      activePendingCount: 0,
      returnedAssignment: {
        id: 'assign-ret',
        title: 'Kareköklü İfadeler',
        href: '/odevler?assignmentId=assign-ret',
      },
      unreadSharedDocsCount: 1,
    });
  });

  it('veritabanı hatasında iç detay sızdırmadan 500 ve no-store başlıkları döndürür', async () => {
    mockGetVerifiedServerUser.mockResolvedValue({
      id: 'student-err',
      name: 'Öğrenci Err',
      email: 'err@example.com',
      grade: 6,
      accessGrade: '6',
      isAdmin: false,
    });
    mockGetServerAccessToken.mockResolvedValue('token-err');

    const { client } = createMockSupabase({
      assignments: { data: null, error: { message: 'gizli sql detayı' } },
      assignment_submissions: { data: [], error: null },
      shared_documents: { data: null, count: 0, error: null },
    });
    mockCreateServerSupabaseClient.mockReturnValue(client);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expectNoStoreHeaders(response);
    expect(body).toEqual({ error: 'Öğrenci özeti yüklenemedi.' });
    expect(JSON.stringify(body)).not.toContain('gizli sql detayı');
  });

  it('shared_documents hatası ödev özetini düşürmez, unreadSharedDocsCount 0 döner', async () => {
    mockGetVerifiedServerUser.mockResolvedValue({
      id: 'student-docs-err',
      name: 'Öğrenci Docs',
      email: 'docs@example.com',
      grade: 7,
      accessGrade: '7',
      isAdmin: false,
    });
    mockGetServerAccessToken.mockResolvedValue('token-docs-err');

    const { client } = createMockSupabase({
      assignments: {
        data: [
          {
            id: 'assign-doc-ok',
            title: 'Denklemler',
            due_date: '2026-12-15T12:00:00+03:00',
            created_at: '2026-12-10T10:00:00+03:00',
          },
        ],
        error: null,
      },
      assignment_submissions: { data: [], error: null },
      shared_documents: {
        data: null,
        count: null,
        error: { message: 'timeout' },
      },
    });
    mockCreateServerSupabaseClient.mockReturnValue(client);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      authenticated: true,
      primaryAssignment: { id: 'assign-doc-ok' },
      unreadSharedDocsCount: 0,
    });
  });

  it('accessGrade null olduğunda yalnızca student_id eşitliği uygular ve beklenmedik hatada PIIsız log yazar', async () => {
    mockGetVerifiedServerUser.mockResolvedValue({
      id: 'student-null-grade',
      name: 'Sınıfsız',
      email: 'nograde@example.com',
      grade: 5,
      accessGrade: null,
      isAdmin: false,
    });
    mockGetServerAccessToken.mockResolvedValue('token-null');

    const { calls, client } = createMockSupabase({
      assignments: { data: [], error: null },
      assignment_submissions: { data: [], error: null },
      shared_documents: { data: null, count: 0, error: null },
    });
    mockCreateServerSupabaseClient.mockReturnValue(client);

    const response = await GET();
    expect(response.status).toBe(200);
    expect(calls).toContainEqual({
      table: 'assignments',
      method: 'eq',
      args: ['student_id', 'student-null-grade'],
    });
    expect(
      calls.some((c) => c.table === 'assignments' && c.method === 'or'),
    ).toBe(false);

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetVerifiedServerUser.mockRejectedValueOnce(
      new TypeError('hassas-email@example.com'),
    );
    const errResponse = await GET();
    expect(errResponse.status).toBe(500);
    expect(errorSpy).toHaveBeenCalledWith('[home-summary]', 'TypeError');
    errorSpy.mockRestore();
  });
});
