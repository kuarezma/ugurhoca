import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextResponse } from 'next/server';
import { GET } from './route';
import { deriveLiveKitIdentity } from '@/features/live-lessons/lib/lesson-identity';

const { getUser, from, participants, approvals, limited } = vi.hoisted(() => ({
  getUser: vi.fn(),
  from: vi.fn(),
  participants: vi.fn(),
  approvals: vi.fn(),
  limited: vi.fn(),
}));
vi.mock('@/lib/auth-verify.server', () => ({ getVerifiedServerUser: getUser }));
vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: () => ({ from }),
}));
vi.mock('@/lib/rate-limit', () => ({ enforceRateLimit: limited }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
const request = () =>
  new Request('http://localhost/api/live-lessons/lesson/participants');
const context = () => ({ params: Promise.resolve({ lessonId: 'lesson' }) });
const row = (id: string, name: string, leftAt: string | null = null) => ({
  user_id: id,
  user_name: name,
  role: 'student',
  left_at: leftAt,
});
const approval = (id: string) => ({
  payload: { target_identity: deriveLiveKitIdentity('student', id) },
});
beforeEach(() => {
  vi.clearAllMocks();
  getUser.mockResolvedValue({ id: 'teacher', email: 'admin@ugurhoca.com' });
  limited.mockResolvedValue(null);
  from.mockImplementation((table: string) =>
    table === 'live_lesson_participants'
      ? { select: () => ({ eq: () => ({ order: participants }) }) }
      : { select: () => ({ eq: () => ({ eq: approvals }) }) },
  );
  participants.mockResolvedValue({
    data: [
      row('student-a', 'Ada Gerçek'),
      { ...row('teacher', 'Uğur Öğretmen'), role: 'teacher' },
    ],
    error: null,
  });
  approvals.mockResolvedValue({ data: [], error: null });
});
describe('Öğretmene özel katılımcı adları', () => {
  it('öğrenci 403 alır; servis sorgusu çalışmaz', async () => {
    getUser.mockResolvedValue({
      id: 'student-a',
      email: 'ada@example.com',
      isAdmin: true,
    });
    const response = await GET(request(), context());
    expect(response.status).toBe(403);
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    expect(from).not.toHaveBeenCalled();
  });
  it('admin dersin kimlik-ad eşlemesini alır', async () => {
    const response = await GET(request(), context());
    expect(await response.json()).toMatchObject({
      participantNames: {
        [deriveLiveKitIdentity('student', 'student-a')]: 'Ada Gerçek',
        [deriveLiveKitIdentity('teacher', 'teacher')]: 'Uğur Öğretmen',
      },
    });
    expect(limited).toHaveBeenCalledWith(
      'live-lesson-participants',
      'teacher',
      { limit: 60, windowSeconds: 60 },
    );
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  });
  it('oturumsuz isteği reddeder', async () => {
    getUser.mockResolvedValue(null);
    expect((await GET(request(), context())).status).toBe(401);
    expect(from).not.toHaveBeenCalled();
  });
  it('oran sınırında sorgu çalışmaz', async () => {
    limited.mockResolvedValue(
      NextResponse.json({ error: 'Sınır' }, { status: 429 }),
    );
    expect((await GET(request(), context())).status).toBe(429);
    expect(from).not.toHaveBeenCalled();
  });
  it('sorgu hatasında ad döndürmez', async () => {
    participants.mockResolvedValue({
      data: null,
      error: { message: 'db detail' },
    });
    const response = await GET(request(), context());
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('db detail');
  });
});

describe('onay bekleyenler', () => {
  const pending = async () =>
    (await (await GET(request(), context())).json()).pendingIdentities;

  it('derse katılmak isteyen ama onaylanmamış öğrencileri listeler', async () => {
    participants.mockResolvedValue({
      data: [row('a', 'Ada'), row('b', 'Bora')],
      error: null,
    });
    approvals.mockResolvedValue({ data: [approval('b')], error: null });
    expect(await pending()).toEqual([deriveLiveKitIdentity('student', 'a')]);
  });
  it('vazgeçen öğrenciyi, eski katılım kaydı açık kalsa da listelemez', async () => {
    participants.mockResolvedValue({
      data: [row('a', 'Ada'), row('a', 'Ada', '2026-12-25T10:00:00Z')],
      error: null,
    });
    expect(await pending()).toEqual([]);
  });
  it('öğretmeni beklemeye almaz', async () => {
    expect(await pending()).toEqual([
      deriveLiveKitIdentity('student', 'student-a'),
    ]);
  });
  it('onay kapatılmışsa kimse beklemez', async () => {
    vi.stubEnv('NEXT_PUBLIC_REQUIRE_STUDENT_APPROVAL', 'false');
    expect(await pending()).toEqual([]);
    vi.unstubAllEnvs();
  });
  it('onaylar okunamazsa onaylı öğrencileri bekliyor göstermez', async () => {
    approvals.mockResolvedValue({ data: null, error: { message: 'x' } });
    expect((await GET(request(), context())).status).toBe(500);
  });
});
