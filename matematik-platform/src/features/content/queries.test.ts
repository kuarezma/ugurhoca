import {
  clearContentDocumentCache,
  loadContentDocuments,
  prefetchContentDocuments,
} from '@/features/content/queries';
import { CONTENT_PAGE_SIZE } from '@/features/content/constants';
import { supabase } from '@/lib/supabase/client';
import { createClient } from '@supabase/supabase-js';

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('content queries', () => {
  beforeEach(() => {
    clearContentDocumentCache();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    [
      'a,b',
      '(title.ilike."%a,b%",description.ilike."%a,b%",learning_outcome.ilike."%a,b%")',
    ],
    [
      'Kesirler (1, 2)',
      '(title.ilike."%Kesirler (1, 2)%",description.ilike."%Kesirler (1, 2)%",learning_outcome.ilike."%Kesirler (1, 2)%")',
    ],
    [
      '"kesir" \\ oran',
      '(title.ilike."%\\"kesir\\" \\\\ oran%",description.ilike."%\\"kesir\\" \\\\ oran%",learning_outcome.ilike."%\\"kesir\\" \\\\ oran%")',
    ],
  ])(
    'özel karakterli aramayı tek filtre değeri olarak gönderir: %s',
    async (searchTerm, expectedFilter) => {
      const requests: Array<{
        headers: Headers;
        method: string;
        url: URL;
      }> = [];
      const client = createClient('https://example.test', 'test-key', {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          fetch: async (input, init) => {
            requests.push({
              headers: new Headers(init?.headers),
              method: init?.method || 'GET',
              url: new URL(String(input)),
            });
            return new Response('[]', {
              headers: {
                'content-type': 'application/json',
                'content-range': '*/0',
              },
            });
          },
        },
      });
      vi.mocked(supabase.from).mockImplementation(
        (table: string) => client.from(table) as never,
      );

      await expect(
        loadContentDocuments(1, 5, 'all', 'all', {
          searchTerm,
          onlySolution: true,
        }),
      ).resolves.toEqual({ count: 0, documents: [] });

      expect(requests).toHaveLength(1);
      expect(requests[0].method).toBe('GET');
      expect(requests[0].headers.get('prefer')).toContain('count=exact');
      expect(requests[0].url.searchParams.getAll('or')).toEqual([
        expectedFilter,
        '(solution_url.neq.,answer_key_text.neq.)',
      ]);
    },
  );

  it('gerçek PostgREST mock fetch ile sayfa boyutundan büyük toplamı tek istekte döner', async () => {
    const requests: Array<{
      headers: Headers;
      method: string;
      url: URL;
    }> = [];
    const documents = [
      {
        created_at: '2026-01-02T00:00:00.000Z',
        grade: [7],
        id: 'doc-3',
        title: 'Oran Orantı 3',
        type: 'yaprak-test',
      },
      {
        created_at: '2026-01-01T00:00:00.000Z',
        grade: [7],
        id: 'doc-4',
        title: 'Oran Orantı 4',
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
              'content-range': '2-3/7',
            },
            status: 206,
          });
        },
      },
    });
    vi.mocked(supabase.from).mockImplementation(
      (table: string) => client.from(table) as never,
    );

    const result = await loadContentDocuments(2, 2, 'all', 'all');

    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe('GET');
    expect(requests[0].url.searchParams.get('offset')).toBe('2');
    expect(requests[0].url.searchParams.get('limit')).toBe('2');
    expect(requests[0].headers.get('prefer')).toContain('count=exact');
    expect(result).toEqual({
      count: 7,
      documents,
    });
  });

  it('silinen son sayfada toplamı yeniler ve ilk kaydı tekrarlamaz', async () => {
    const range = vi
      .fn()
      .mockResolvedValueOnce({
        status: 416,
        count: null,
        data: null,
        error: { code: 'PGRST103' },
      })
      .mockResolvedValueOnce({
        status: 200,
        count: 3,
        data: [{ id: 'ilk' }],
        error: null,
      });
    const query = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      abortSignal: vi.fn().mockReturnThis(),
      range,
    };
    vi.mocked(supabase.from).mockReturnValue(query as never);
    await expect(loadContentDocuments(2, 5, 'all', 'all')).resolves.toEqual({
      count: 3,
      documents: [],
    });
    expect(range.mock.calls).toEqual([
      [5, 9],
      [0, 0],
    ]);
  });

  it.each([{ code: '57014' }, null])(
    'eksik toplamı önbelleğe almadan yeniden dener (%j)',
    async (error) => {
      const query = {
        select: vi.fn(),
        order: vi.fn(),
        abortSignal: vi.fn(),
        range: vi.fn(),
      };
      query.select.mockReturnValue(query);
      query.order.mockReturnValue(query);
      query.abortSignal.mockReturnValue(query);
      vi.mocked(supabase.from).mockImplementation(() => query as never);
      query.range.mockResolvedValueOnce({
        count: null,
        data: null,
        error,
      });
      await expect(loadContentDocuments(1, 5, 'all', 'all')).rejects.toThrow(
        'İçerikler yüklenemedi',
      );
      query.range.mockResolvedValueOnce({
        count: 1,
        data: [{ id: 'recovered' }],
        error: null,
      });
      await expect(
        loadContentDocuments(1, 5, 'all', 'all'),
      ).resolves.toMatchObject({ count: 1 });
      expect(query.select).toHaveBeenCalledWith('*', { count: 'exact' });
      expect(supabase.from).toHaveBeenCalledTimes(2);
    },
  );

  it('seeds the first page cache from the prefetch endpoint', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            data: {
              count: 1,
              documents: [
                {
                  grade: [7],
                  id: 'doc-1',
                  title: 'Doğru Orantı',
                  type: 'yaprak-test',
                },
              ],
              grade: 7,
              type: 'yaprak-test',
            },
          }),
          {
            headers: { 'content-type': 'application/json' },
            status: 200,
          },
        ),
      ),
    );

    await prefetchContentDocuments('yaprak-test');

    const result = await loadContentDocuments(
      1,
      CONTENT_PAGE_SIZE,
      7,
      'yaprak-test',
    );

    expect(result).toEqual({
      count: 1,
      documents: [
        {
          grade: [7],
          id: 'doc-1',
          title: 'Doğru Orantı',
          type: 'yaprak-test',
        },
      ],
    });
    expect(supabase.from).not.toHaveBeenCalled();
  });
});
