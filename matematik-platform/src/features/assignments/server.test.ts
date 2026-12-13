import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createRecordingSupabase,
  serializedCalls,
  VERIFIED_ATTACKER,
  VICTIM_SNAPSHOT,
} from '@/test/ssr-auth-fixtures';
import {
  AUTH_ACCESS_TOKEN_COOKIE_NAME,
  AUTH_SNAPSHOT_COOKIE_NAME,
  serializeAuthSnapshot,
} from '@/lib/auth-snapshot';

const { mockGetVerifiedServerUser, mockCreateClient, cookieJar } = vi.hoisted(
  () => ({
    mockGetVerifiedServerUser: vi.fn(),
    mockCreateClient: vi.fn(),
    cookieJar: new Map<string, string>(),
  }),
);

vi.mock('@/lib/auth-verify.server', () => ({
  getVerifiedServerUser: mockGetVerifiedServerUser,
}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined,
    getAll: () => [...cookieJar].map(([name, value]) => ({ name, value })),
  }),
}));
vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: mockCreateClient,
}));

import { loadInitialAssignmentsPageData } from '@/features/assignments/server';

describe('loadInitialAssignmentsPageData — SSR kimlik sınırı', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Saldırgan kendi geçerli token'ını taşır ama istemcide yazılabilen
    // snapshot çerezini kurbanın kimliği + admin bayrağıyla değiştirir.
    cookieJar.clear();
    cookieJar.set(
      AUTH_SNAPSHOT_COOKIE_NAME,
      serializeAuthSnapshot(VICTIM_SNAPSHOT),
    );
    cookieJar.set(AUTH_ACCESS_TOKEN_COOKIE_NAME, 'attacker-token');
  });

  it('sahte snapshot çereziyle başka kullanıcının ödev/teslim verisini sorgulamaz', async () => {
    const { calls, client } = createRecordingSupabase();
    mockCreateClient.mockReturnValue(client);
    mockGetVerifiedServerUser.mockResolvedValue({
      ...VERIFIED_ATTACKER,
      accessGrade: String(VERIFIED_ATTACKER.grade),
    });

    const result = await loadInitialAssignmentsPageData();

    const serialized = serializedCalls(calls);
    expect(serialized).not.toContain(VICTIM_SNAPSHOT.id);
    expect(serialized).toContain(VERIFIED_ATTACKER.id);
    expect(calls).toContainEqual({
      table: 'assignments',
      method: 'or',
      args: [
        `student_id.eq.${VERIFIED_ATTACKER.id},and(student_id.is.null,grade.eq.${VERIFIED_ATTACKER.grade})`,
      ],
    });
    expect(calls).toContainEqual({
      table: 'assignment_submissions',
      method: 'eq',
      args: ['student_id', VERIFIED_ATTACKER.id],
    });
    expect(result.initialUser?.id).toBe(VERIFIED_ATTACKER.id);
    expect(result.initialUser?.isAdmin).toBe(false);
    expect(result.isHydrated).toBe(true);
  });

  it('doğrulama başarısızsa veri sorgusu yapmaz; snapshot yalnız yetkisiz iskelet olur', async () => {
    const { calls, client } = createRecordingSupabase();
    mockCreateClient.mockReturnValue(client);
    mockGetVerifiedServerUser.mockResolvedValue(null);

    const result = await loadInitialAssignmentsPageData();

    expect(calls).toHaveLength(0);
    expect(result.isHydrated).toBe(false);
    expect(result.initialAssignments).toEqual([]);
    expect(result.initialSubmissions).toEqual({});
    expect(result.initialUser?.isAdmin).toBe(false);
  });

  it('accessGrade null olduğunda sınıf filtresi yerine yalnızca student_id eşitliği uygular', async () => {
    const { calls, client } = createRecordingSupabase();
    mockCreateClient.mockReturnValue(client);
    mockGetVerifiedServerUser.mockResolvedValue({
      ...VERIFIED_ATTACKER,
      accessGrade: null,
    });

    await loadInitialAssignmentsPageData();

    expect(calls).toContainEqual({
      table: 'assignments',
      method: 'eq',
      args: ['student_id', VERIFIED_ATTACKER.id],
    });
    expect(
      calls.some((c) => c.table === 'assignments' && c.method === 'or'),
    ).toBe(false);
  });
});
