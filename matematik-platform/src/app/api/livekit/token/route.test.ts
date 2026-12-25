import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { AccessToken } from 'livekit-server-sdk';
import { POST } from './route';
import { deriveLiveKitIdentity } from '@/features/live-lessons/lib/lesson-identity';

const { getUser, from, addGrant } = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  addGrant: vi.fn(),
}));
let approvedIdentity: string | null;
vi.mock('@/lib/auth-verify.server', () => ({ getVerifiedServerUser: getUser }));
vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: () => ({ from }),
}));
vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: vi.fn().mockResolvedValue(null),
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('livekit-server-sdk', () => ({
  AccessToken: vi.fn(function () {
    return { addGrant, toJwt: async () => 'token' };
  }),
}));
const student = {
  id: 'student-a',
  name: 'Ada Gerçek',
  email: 'ada@example.com',
  accessGrade: '8',
  grade: 8,
  isAdmin: false,
};
const request = (role = 'student') =>
  new Request('http://localhost/api/livekit/token', {
    method: 'POST',
    body: JSON.stringify({
      lessonId: 'lesson',
      roomName: 'room1234',
      identity: 'client-id',
      role,
    }),
  });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('LIVEKIT_API_KEY', 'test-key');
  vi.stubEnv('LIVEKIT_API_SECRET', 'test-secret');
  vi.stubEnv('LESSON_PERSIST_SIGNING_SECRET', 'test-persist-secret-12345');
  getUser.mockResolvedValue(student);
  approvedIdentity = deriveLiveKitIdentity('student', student.id);
  from.mockImplementation((table: string) => {
    const filters: Record<string, unknown> = {};
    const query = {
      select: vi.fn(() => query),
      eq: vi.fn((column: string, value: unknown) => {
        filters[column] = value;
        return query;
      }),
      limit: async () => ({
        data:
          table === 'live_lesson_events' &&
          filters.lesson_id === 'lesson' &&
          filters.event_type === 'join_approved' &&
          filters['payload->>target_identity'] === approvedIdentity
            ? [{ id: 'approval' }]
            : [],
        error: null,
      }),
      single: async () => ({
        data:
          table === 'live_lessons'
            ? { id: 'lesson', target_grade: '8', status: 'active' }
            : null,
      }),
    };
    return query;
  });
});
afterEach(() => vi.unstubAllEnvs());

describe('LiveKit token ad gizliliği', () => {
  it('öğrencinin gerçek adını veya e-postasını token adına yazmaz', async () => {
    expect((await POST(request())).status).toBe(200);
    expect(AccessToken).toHaveBeenCalledWith('test-key', 'test-secret', {
      identity: deriveLiveKitIdentity('student', student.id),
      name: 'Öğrenci',
      ttl: '2h',
    });
  });
  it.each(['Uğur Öğretmen', ''])(
    'öğretmenin adı korunur veya güvenli yedek kullanılır (%s)',
    async (name) => {
      getUser.mockResolvedValue({
        ...student,
        email: 'admin@ugurhoca.com',
        name,
      });
      expect((await POST(request('teacher'))).status).toBe(200);
      expect(AccessToken).toHaveBeenCalledWith(
        'test-key',
        'test-secret',
        expect.objectContaining({ name: name || 'Öğretmen' }),
      );
    },
  );
  it('öğrencinin öğretmen rolü istemesini reddeder', async () => {
    expect((await POST(request('teacher'))).status).toBe(403);
    expect(AccessToken).not.toHaveBeenCalled();
  });
});

describe('öğretmen onayı', () => {
  it.each([null, 'student_baskasi'])(
    'onaylanmamış öğrenciye odaya giriş anahtarı vermez (onaylı: %s)',
    async (identity) => {
      approvedIdentity = identity;
      const response = await POST(request());
      expect(response.status).toBe(202);
      expect(await response.json()).toEqual({ pending: true });
      expect(AccessToken).not.toHaveBeenCalled();
    },
  );
  it('onaylanan öğrenci odaya girer, yayın yapabilir ve izler', async () => {
    const response = await POST(request());
    expect(await response.json()).toMatchObject({ token: 'token' });
    expect(addGrant).toHaveBeenCalledWith(
      expect.objectContaining({
        canPublish: true,
        canSubscribe: true,
        roomJoin: true,
      }),
    );
  });
  it('onay kapatılmışsa öğrenci beklemez', async () => {
    vi.stubEnv('NEXT_PUBLIC_REQUIRE_STUDENT_APPROVAL', 'false');
    approvedIdentity = null;
    expect((await POST(request())).status).toBe(200);
  });
});
