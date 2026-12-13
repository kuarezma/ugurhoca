import { trackStudentActivityEvent } from '@/features/analytics/trackActivity';
import {
  completeWeeklyPlanItem,
  loadClientProfileDashboardCollections,
} from '@/features/profile/queries';
import { supabase } from '@/lib/supabase/client';
import type { PostgrestError } from '@supabase/supabase-js';

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: vi.fn(),
    rpc: vi.fn(),
  },
}));

vi.mock('@/features/analytics/trackActivity', () => ({
  trackStudentActivityEvent: vi.fn(),
}));

const successResponse = (data: unknown) => ({
  count: null,
  data,
  error: null,
  status: 200,
  statusText: 'OK',
  success: true as const,
});

const postgrestError = (message: string): PostgrestError =>
  ({
    code: 'P0001',
    details: '',
    hint: '',
    message,
    name: 'PostgrestError',
  }) as PostgrestError;

describe('profile weekly plan queries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('completes a weekly plan item through the scoped RPC', async () => {
    const item = {
      completed_at: '2026-04-30T10:00:00Z',
      id: 'item-1',
      plan_id: 'plan-1',
      title: 'Problemler testi',
    };
    vi.mocked(supabase.rpc).mockResolvedValue(successResponse(item));

    await expect(completeWeeklyPlanItem('item-1', true)).resolves.toEqual(item);

    expect(supabase.rpc).toHaveBeenCalledWith('complete_weekly_plan_item', {
      p_completed: true,
      p_item_id: 'item-1',
    });
    expect(trackStudentActivityEvent).toHaveBeenCalledWith({
      entityId: 'item-1',
      entityType: 'weekly_plan_item',
      eventType: 'weekly_plan_item_completed',
    });
  });

  it('tracks reopened weekly plan items distinctly', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue(
      successResponse({
        completed_at: null,
        id: 'item-1',
        plan_id: 'plan-1',
        title: 'Problemler testi',
      }),
    );

    await completeWeeklyPlanItem('item-1', false);

    expect(trackStudentActivityEvent).toHaveBeenCalledWith({
      entityId: 'item-1',
      entityType: 'weekly_plan_item',
      eventType: 'weekly_plan_item_reopened',
    });
  });

  it('surfaces RPC errors without writing activity events', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      count: null,
      data: null,
      error: postgrestError('Plan maddesi bulunamadı.'),
      status: 400,
      statusText: 'Bad Request',
      success: false,
    });

    await expect(completeWeeklyPlanItem('item-404', true)).rejects.toThrow(
      'Plan maddesi bulunamadı.',
    );
    expect(trackStudentActivityEvent).not.toHaveBeenCalled();
  });

  it('sınıfı null olan kullanıcı için ödev sorgusunda görüntüleme varsayılanı (5) yerine student_id kullanır', async () => {
    const calls: Array<{ table: string; method: string; args: unknown[] }> = [];
    vi.mocked(supabase.from).mockImplementation((table: string) => {
      calls.push({ table, method: 'from', args: [table] });
      const builder: object = new Proxy(
        {},
        {
          get(_target, prop) {
            if (prop === 'then') {
              return (resolve: (value: unknown) => void) =>
                resolve({ data: [], error: null });
            }
            return (...args: unknown[]) => {
              calls.push({ table, method: String(prop), args });
              return builder;
            };
          },
        },
      );
      return builder as never;
    });

    await loadClientProfileDashboardCollections({
      id: 'student-no-grade',
      name: 'Öğrenci',
      email: 'nograde@example.com',
      grade: null as unknown as number,
      isAdmin: false,
    });

    expect(calls).toContainEqual({
      table: 'assignments',
      method: 'eq',
      args: ['student_id', 'student-no-grade'],
    });
    expect(
      calls.some((c) => c.table === 'assignments' && c.method === 'or'),
    ).toBe(false);
  });
});
