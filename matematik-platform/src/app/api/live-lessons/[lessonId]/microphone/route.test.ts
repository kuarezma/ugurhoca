import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextResponse } from 'next/server';

vi.mock('server-only', () => ({}));

type EventRow = {
  created_at: number;
  event_type: string;
  lesson_id: string;
  payload: Record<string, unknown>;
};

const mocks = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(),
  failInsert: false,
  failSelect: false,
  isAdmin: vi.fn(),
  requireUser: vi.fn(),
  rows: [] as EventRow[],
}));

vi.mock('@/features/live-lessons/server/liveLessons', () => ({
  isLiveLessonAdmin: mocks.isAdmin,
  requireLiveLessonUser: mocks.requireUser,
}));
vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: mocks.enforceRateLimit,
}));

// Rotanın süzgeçlerini gerçekten uygulayan küçük bir bellek tablosu: süzgeç
// yanlış yazılırsa testler başka öğrencinin iznini görüp kırılır.
vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: () => ({
    from: () => {
      let result: EventRow[] = [...mocks.rows];
      const query = {
        eq(column: string, value: string) {
          result = result.filter((row) =>
            column === 'payload->>target_identity'
              ? row.payload.target_identity === value
              : row[column as keyof EventRow] === value,
          );
          return query;
        },
        async insert(row: Omit<EventRow, 'created_at'>) {
          if (mocks.failInsert) return { error: new Error('db') };
          mocks.rows.push({ ...row, created_at: mocks.rows.length });
          return { error: null };
        },
        limit(count: number) {
          result = result.slice(0, count);
          return query;
        },
        async maybeSingle() {
          return mocks.failSelect
            ? { data: null, error: new Error('db') }
            : { data: result[0] ?? null, error: null };
        },
        order() {
          result.sort((a, b) => b.created_at - a.created_at);
          return query;
        },
        select: () => query,
      };
      return query;
    },
  }),
}));

import { GET, POST } from './route';

const url = 'https://ugurhoca.com/api/live-lessons/lesson-1/microphone';
const context = (lessonId = 'lesson-1') => ({
  params: Promise.resolve({ lessonId }),
});
const asStudent = (id: string) => {
  mocks.requireUser.mockResolvedValue({ ok: true, user: { id, name: 'Test' } });
  mocks.isAdmin.mockReturnValue(false);
};
const asTeacher = () => {
  mocks.requireUser.mockResolvedValue({
    ok: true,
    user: { id: 'teacher-1', name: 'Öğretmen' },
  });
  mocks.isAdmin.mockReturnValue(true);
};
const save = (body: unknown, lessonId?: string) =>
  POST(
    new Request(url, { body: JSON.stringify(body), method: 'POST' }),
    context(lessonId),
  );
const read = async (lessonId?: string) =>
  (await GET(new Request(url), context(lessonId))).json();
const readAllowed = async (lessonId?: string) => {
  const { allowed } = await read(lessonId);
  return { allowed };
};

describe('/api/live-lessons/[lessonId]/microphone', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.rows.length = 0;
    mocks.failInsert = false;
    mocks.failSelect = false;
    mocks.enforceRateLimit.mockResolvedValue(null);
  });

  it('hiç izin verilmemiş öğrenciye allowed: false döner', async () => {
    asStudent('a');
    expect(await readAllowed()).toEqual({ allowed: false });
  });

  it('öğretmenin verdiği izni yalnız o öğrenciye ve o derste gösterir', async () => {
    asTeacher();
    const response = await save({ allowed: true, targetIdentity: 'student_a' });
    expect(response.status).toBe(200);

    asStudent('a');
    expect(await readAllowed()).toEqual({ allowed: true });
    expect(await readAllowed('lesson-2')).toEqual({ allowed: false });
    asStudent('b');
    expect(await readAllowed()).toEqual({ allowed: false });
  });

  it('izin geri alınınca son kararı döner', async () => {
    asTeacher();
    await save({ allowed: true, targetIdentity: 'student_a' });
    await save({ allowed: false, targetIdentity: 'student_a' });
    asStudent('a');
    expect(await readAllowed()).toEqual({ allowed: false });
  });

  it('her yeni kararda decidedAt değişir', async () => {
    asStudent('a');
    expect(await read()).toEqual({ allowed: false, decidedAt: null });
    asTeacher();
    await save({ allowed: false, targetIdentity: 'student_a' });
    asStudent('a');
    const first = await read();
    asTeacher();
    await save({ allowed: false, targetIdentity: 'student_a' });
    asStudent('a');
    expect((await read()).decidedAt).not.toEqual(first.decidedAt);
  });

  it('öğrencinin kendine izin yazmasını reddeder', async () => {
    asStudent('a');
    const response = await save({ allowed: true, targetIdentity: 'student_a' });
    expect(response.status).toBe(403);
    expect(mocks.rows).toHaveLength(0);
  });

  it.each([
    { allowed: true, targetIdentity: 'teacher_1' },
    { allowed: 'true', targetIdentity: 'student_a' },
    { targetIdentity: 'student_a' },
    null,
  ])('geçersiz gövdeyi reddeder: %j', async (body) => {
    asTeacher();
    expect((await save(body)).status).toBe(400);
    expect(mocks.rows).toHaveLength(0);
  });

  it('kayıt yazılamazsa hata döner', async () => {
    asTeacher();
    mocks.failInsert = true;
    const response = await save({ allowed: true, targetIdentity: 'student_a' });
    expect(response.status).toBe(500);
  });

  it('kayıt okunamazsa izni yokmuş gibi göstermeyip hata döner', async () => {
    asStudent('a');
    mocks.failSelect = true;
    const response = await GET(new Request(url), context());
    expect(response.status).toBe(500);
  });

  it('oturumsuz isteği ve sınırı aşan isteği geçirmez', async () => {
    mocks.requireUser.mockResolvedValue({
      ok: false,
      response: NextResponse.json({}, { status: 401 }),
    });
    expect((await GET(new Request(url), context())).status).toBe(401);
    expect((await save({})).status).toBe(401);

    asStudent('a');
    mocks.enforceRateLimit.mockResolvedValue(
      NextResponse.json({}, { status: 429 }),
    );
    expect((await GET(new Request(url), context())).status).toBe(429);
    asTeacher();
    expect((await save({})).status).toBe(429);
  });
});
