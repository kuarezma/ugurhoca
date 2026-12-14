import { createClient } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  loadInitialContentDocuments,
  loadInitialWorksheetDocuments,
} from './server';

const { mockFrom, mockHasEnv } = vi.hoisted(() => ({
  mockFrom: vi.fn(),
  mockHasEnv: vi.fn(() => true),
}));

vi.mock('@/lib/env.server', () => ({ hasSupabasePublicEnv: mockHasEnv }));
vi.mock('@/lib/auth-snapshot.server', () => ({
  getServerAuthSnapshot: vi.fn(),
}));
vi.mock('@/lib/supabase/server', () => ({
  createCachedPublicSupabaseClient: () => ({ from: mockFrom }),
}));

describe('initial content hydration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHasEnv.mockReturnValue(true);
  });

  it('başarılı boş sonucu istemci için geçerli seed olarak işaretler', async () => {
    const query = {
      select: vi.fn(),
      order: vi.fn(),
      range: vi.fn(),
    };
    query.select.mockReturnValue(query);
    query.order.mockReturnValue(query);
    query.range.mockResolvedValueOnce({ count: 0, data: [], error: null });
    mockFrom.mockReturnValueOnce(query);
    await expect(
      loadInitialContentDocuments(1, 5, 'all', 'all'),
    ).resolves.toEqual({
      count: 0,
      documents: [],
      isHydrated: true,
    });
    expect(mockFrom).toHaveBeenCalledTimes(1);
    expect(query.select).toHaveBeenCalledWith('*', { count: 'exact' });
    expect(query.range).toHaveBeenCalledWith(0, 4);
  });

  it.each([{ code: '57014' }, null])(
    'toplam gelmezse başarılı boş sonuç saymaz (%j)',
    async (error) => {
      const query = {
        select: vi.fn(),
        order: vi.fn(),
        range: vi.fn(),
      };
      query.select.mockReturnValue(query);
      query.order.mockReturnValue(query);
      query.range.mockResolvedValueOnce({
        count: null,
        data: null,
        error,
      });
      mockFrom.mockReturnValueOnce(query);
      const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        await expect(
          loadInitialContentDocuments(1, 5, 'all', 'all'),
        ).resolves.toEqual({
          count: 0,
          documents: [],
          isHydrated: false,
        });
      } finally {
        warning.mockRestore();
      }
    },
  );

  it('gerçek PostgREST mock fetch üzerinden sayfa boyutundan büyük toplamı tek istekte döner', async () => {
    const requests: Array<{
      headers: Headers;
      method: string;
      url: URL;
    }> = [];
    const documents = [
      {
        created_at: '2026-01-02T00:00:00.000Z',
        grade: [7],
        id: 'doc-1',
        title: 'Doğru Orantı 1',
        type: 'yaprak-test',
      },
      {
        created_at: '2026-01-01T00:00:00.000Z',
        grade: [7],
        id: 'doc-2',
        title: 'Doğru Orantı 2',
        type: 'yaprak-test',
      },
    ];
    const client = createClient('https://example.test', 'test-key', {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: async (input, init) => {
          requests.push({
            headers: new Headers(init?.headers),
            method: init?.method || 'GET',
            url: new URL(String(input)),
          });
          return new Response(JSON.stringify(documents), {
            headers: {
              'content-type': 'application/json',
              'content-range': '0-1/7',
            },
            status: 206,
          });
        },
      },
    });
    mockFrom.mockImplementation((table: string) => client.from(table) as never);

    const result = await loadInitialContentDocuments(1, 2, 'all', 'all');

    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe('GET');
    expect(requests[0].headers.get('prefer')).toContain('count=exact');
    expect(result).toEqual({
      count: 7,
      documents,
      isHydrated: true,
    });
  });

  it('sunucuda bağlantı ayarı yoksa isteği istemcide tekrar denemeye bırakır', async () => {
    mockHasEnv.mockReturnValue(false);
    await expect(
      loadInitialContentDocuments(1, 5, 'all', 'all'),
    ).resolves.toEqual({
      count: 0,
      documents: [],
      isHydrated: false,
    });
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it.each([
    [5, 5],
    ['Mezun', 12],
  ] as const)(
    'yaprak test sınıfının bütün sayfalarını getirir (%s)',
    async (grade, databaseGrade) => {
      const page = Array.from({ length: 250 }, (_, i) => ({
        id: String(i),
        title: `Test ${i}`,
        type: 'yaprak-test',
        grade: [databaseGrade],
      }));
      const range = vi
        .fn()
        .mockResolvedValueOnce({ data: page, error: null })
        .mockResolvedValueOnce({
          data: [{ ...page[0], id: 'last' }],
          error: null,
        });
      const query = {
        select: vi.fn(),
        abortSignal: vi.fn(),
        contains: vi.fn(),
        in: vi.fn(),
        order: vi.fn(),
        range,
      };
      for (const key of [
        'select',
        'abortSignal',
        'contains',
        'in',
        'order',
      ] as const)
        query[key].mockReturnValue(query);
      mockFrom.mockReturnValue(query);
      const result = await loadInitialWorksheetDocuments(grade);
      expect(result.isHydrated).toBe(true);
      expect(result.documents).toHaveLength(251);
      expect(range.mock.calls).toEqual([
        [0, 249],
        [250, 499],
      ]);
      expect(query.abortSignal).toHaveBeenCalledWith(expect.any(AbortSignal));
      expect(query.contains).toHaveBeenCalledWith('grade', [databaseGrade]);
      expect(query.order).toHaveBeenCalledWith('id', { ascending: true });
    },
  );

  it('yaprak test sınıfındaki başarılı boş seed ile sorgu hatasını ayırır', async () => {
    const range = vi
      .fn()
      .mockResolvedValueOnce({ data: [], error: null })
      .mockResolvedValueOnce({ data: null, error: new Error('offline') });
    const query = {
      select: vi.fn(),
      abortSignal: vi.fn(),
      contains: vi.fn(),
      in: vi.fn(),
      order: vi.fn(),
      range,
    };
    for (const key of [
      'select',
      'abortSignal',
      'contains',
      'in',
      'order',
    ] as const)
      query[key].mockReturnValue(query);
    mockFrom.mockReturnValue(query);
    expect((await loadInitialWorksheetDocuments(5)).isHydrated).toBe(true);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect((await loadInitialWorksheetDocuments(5)).isHydrated).toBe(false);
    } finally {
      warning.mockRestore();
    }
  });
});
