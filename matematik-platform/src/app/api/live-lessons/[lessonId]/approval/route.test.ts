import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('server-only', () => ({}));

const {
  mockRequireLiveLessonUser,
  mockIsLiveLessonAdmin,
  mockEnforceRateLimit,
  mockSupabaseFrom,
} = vi.hoisted(() => ({
  mockRequireLiveLessonUser: vi.fn(),
  mockIsLiveLessonAdmin: vi.fn(),
  mockEnforceRateLimit: vi.fn(),
  mockSupabaseFrom: vi.fn(),
}));

vi.mock('@/features/live-lessons/server/liveLessons', () => ({
  requireLiveLessonUser: mockRequireLiveLessonUser,
  isLiveLessonAdmin: mockIsLiveLessonAdmin,
}));

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: mockEnforceRateLimit,
}));

vi.mock('@/lib/supabase/server', () => ({
  createServiceRoleClient: vi.fn(() => ({
    from: mockSupabaseFrom,
  })),
}));

import { POST } from './route';

describe('/api/live-lessons/[lessonId]/approval', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEnforceRateLimit.mockResolvedValue(null);
  });

  describe('POST', () => {
    it('öğrenci erişmeye çalıştığında 403 hatası döner', async () => {
      mockRequireLiveLessonUser.mockResolvedValue({
        ok: true,
        user: { id: 'stu-1', name: 'Ahmet', email: 'stu@example.com' },
      });
      mockIsLiveLessonAdmin.mockReturnValue(false);

      const context = { params: Promise.resolve({ lessonId: 'lesson-123' }) };
      const req = new Request(
        'https://ugurhoca.com/api/live-lessons/lesson-123/approval',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetIdentity: 'student_123' }),
        },
      );

      const response = await POST(req, context);

      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toBe('Bu işlem için admin yetkisi gerekir.');
    });

    it('geçersiz veya student_ ile başlamayan hedef kimlik gönderilirse 400 döner', async () => {
      mockRequireLiveLessonUser.mockResolvedValue({
        ok: true,
        user: {
          id: 'teacher-1',
          name: 'Uğur Hoca',
          email: 'admin@ugurhoca.com',
        },
      });
      mockIsLiveLessonAdmin.mockReturnValue(true);

      const context = { params: Promise.resolve({ lessonId: 'lesson-123' }) };
      const req = new Request(
        'https://ugurhoca.com/api/live-lessons/lesson-123/approval',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetIdentity: 'invalid_identity' }),
        },
      );

      const response = await POST(req, context);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toBe('Öğrenci kimliği geçersiz.');
    });

    it('veritabanı olay kaydı hata verirse 400 döner', async () => {
      mockRequireLiveLessonUser.mockResolvedValue({
        ok: true,
        user: {
          id: 'teacher-1',
          name: 'Uğur Hoca',
          email: 'admin@ugurhoca.com',
        },
      });
      mockIsLiveLessonAdmin.mockReturnValue(true);

      mockSupabaseFrom.mockImplementation((table: string) => {
        if (table === 'live_lessons') {
          return {
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: { room_id: 'room-123' },
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === 'live_lesson_events') {
          return {
            insert: vi
              .fn()
              .mockResolvedValue({ error: new Error('DB insert failed') }),
          };
        }
        return {};
      });

      const context = { params: Promise.resolve({ lessonId: 'lesson-123' }) };
      const req = new Request(
        'https://ugurhoca.com/api/live-lessons/lesson-123/approval',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetIdentity: 'student_stu-99' }),
        },
      );

      const response = await POST(req, context);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toBe('Öğrenci onayı kaydedilemedi.');
    });

    it('öğretmen geçerli öğrenciyi onayladığında olayı kaydeder ve 200 döner', async () => {
      mockRequireLiveLessonUser.mockResolvedValue({
        ok: true,
        user: {
          id: 'teacher-1',
          name: 'Uğur Hoca',
          email: 'admin@ugurhoca.com',
        },
      });
      mockIsLiveLessonAdmin.mockReturnValue(true);

      const insertMock = vi.fn().mockResolvedValue({ error: null });

      mockSupabaseFrom.mockImplementation((table: string) => {
        if (table === 'live_lessons') {
          return {
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: { room_id: 'room-123' },
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === 'live_lesson_events') {
          return {
            insert: insertMock,
          };
        }
        return {};
      });

      const context = { params: Promise.resolve({ lessonId: 'lesson-123' }) };
      const req = new Request(
        'https://ugurhoca.com/api/live-lessons/lesson-123/approval',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetIdentity: 'student_stu-99' }),
        },
      );

      const response = await POST(req, context);

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toEqual({ approved: true });

      expect(insertMock).toHaveBeenCalledWith(
        expect.objectContaining({
          event_type: 'join_approved',
          lesson_id: 'lesson-123',
          payload: expect.objectContaining({
            target_identity: 'student_stu-99',
          }),
        }),
      );
    });
  });
});
