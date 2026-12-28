// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/cron-auth', () => ({
  isAuthorizedCronRequest: vi.fn(),
}));

import { isAuthorizedCronRequest } from '@/lib/cron-auth';
import { GET } from './route';

describe('GET /api/cron/assignment-reminders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('cron yetkisi yoksa 401 döner', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValueOnce(false);

    const req = new Request(
      'https://ugurhoca.com/api/cron/assignment-reminders',
    );
    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'Yetkisiz istek.' });
  });

  it('ödevlendirme dondurulduğu için yetkili istekte disabled döner', async () => {
    vi.mocked(isAuthorizedCronRequest).mockReturnValueOnce(true);

    const req = new Request(
      'https://ugurhoca.com/api/cron/assignment-reminders',
      {
        headers: { authorization: 'Bearer cron-secret-key' },
      },
    );
    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      disabled: true,
      reason: 'assignments_frozen',
    });
  });
});
