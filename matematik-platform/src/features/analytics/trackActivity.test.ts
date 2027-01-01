import {
  sanitizeActivityMetadata,
  trackStudentActivityEvent,
} from '@/features/analytics/trackActivity';
import { supabase } from '@/lib/supabase/client';

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
    },
    from: vi.fn(),
  },
}));

const mockedSupabase = vi.mocked(supabase);
const getUserMock = mockedSupabase.auth.getUser as unknown as ReturnType<
  typeof vi.fn
>;

describe('trackStudentActivityEvent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stores uuid entity ids in the entity_id column and strips unknown event metadata', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    mockedSupabase.from.mockReturnValue({ insert } as never);

    await trackStudentActivityEvent({
      entityId: '11111111-1111-4111-8111-111111111111',
      entityType: 'content',
      eventType: 'content_opened',
      metadata: { source: 'test', password: 'secret', email: 'a@b.com' },
      userId: 'student-1',
    });

    expect(mockedSupabase.from).toHaveBeenCalledWith('student_activity_events');
    expect(insert).toHaveBeenCalledWith({
      entity_id: '11111111-1111-4111-8111-111111111111',
      entity_type: 'content',
      event_type: 'content_opened',
      metadata: {},
      user_id: 'student-1',
    });
  });

  it('keeps only allowlisted metadata keys and safe primitive/flat-array values for known events', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    mockedSupabase.from.mockReturnValue({ insert } as never);

    await trackStudentActivityEvent({
      entityId: '11111111-1111-4111-8111-111111111111',
      entityType: 'quiz',
      eventType: 'quiz_completed',
      metadata: {
        difficulty: 'Orta',
        grade: 8,
        question_count: 10,
        score: 90,
        time_spent: 420,
        title: 'A'.repeat(250),
        secret_note: 'should-be-dropped',
        nested: { evil: true },
      },
      userId: 'student-1',
    });

    expect(insert).toHaveBeenCalledWith({
      entity_id: '11111111-1111-4111-8111-111111111111',
      entity_type: 'quiz',
      event_type: 'quiz_completed',
      metadata: {
        difficulty: 'Orta',
        grade: 8,
        question_count: 10,
        score: 90,
        time_spent: 420,
        title: 'A'.repeat(200),
      },
      user_id: 'student-1',
    });
  });

  it('moves non-uuid entity ids into metadata and keeps only entity_id on unknown events', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    mockedSupabase.from.mockReturnValue({ insert } as never);

    await trackStudentActivityEvent({
      entityId: 'game-7',
      entityType: 'game',
      eventType: 'game_score_saved',
      metadata: { score: 120, extra: 'drop-me' },
      userId: 'student-1',
    });

    expect(insert).toHaveBeenCalledWith({
      entity_id: null,
      entity_type: 'game',
      event_type: 'game_score_saved',
      metadata: { entity_id: 'game-7', score: 120 },
      user_id: 'student-1',
    });

    expect(
      sanitizeActivityMetadata(
        'unknown_event',
        { foo: 'bar', nested: { a: 1 } },
        'tool-9',
      ),
    ).toEqual({ entity_id: 'tool-9' });
  });

  it('drops non-finite numbers and nested objects while keeping small flat arrays', () => {
    expect(
      sanitizeActivityMetadata('quiz_completed', {
        score: Number.NaN,
        title: ['ok', 1, true, null, { bad: true }],
      }),
    ).toEqual({
      title: ['ok', 1, true, null],
    });
  });

  it('resolves the current auth user and skips missing users', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    mockedSupabase.from.mockReturnValue({ insert } as never);
    getUserMock.mockResolvedValueOnce({
      data: { user: { id: 'auth-user-1' } },
    } as never);

    await trackStudentActivityEvent({
      eventType: 'dashboard_opened',
    });

    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 'auth-user-1' }),
    );

    getUserMock.mockResolvedValueOnce({
      data: { user: null },
    } as never);

    await trackStudentActivityEvent({
      eventType: 'dashboard_opened',
    });

    expect(insert).toHaveBeenCalledTimes(1);
  });
});
