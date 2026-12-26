// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const single = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
  createCachedPublicSupabaseClient: () => ({
    from: () => ({ select: () => ({ eq: () => ({ single }) }) }),
  }),
}));
vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: vi.fn(async () => null),
  getClientIp: () => '127.0.0.1',
}));

const ID = '19ecb43b-d077-4ef2-b67b-3166652c510b';
const call = (id = ID) =>
  GET(new Request('http://test/api'), { params: Promise.resolve({ id }) });
const published = (file_url: string, is_admin_only = false) =>
  single.mockResolvedValue({
    data: { file_url, is_admin_only },
    error: null,
  });
const driveUrl = 'https://drive.google.com/file/d/abc_123/view?usp=sharing';

beforeEach(() => published(driveUrl));
afterEach(() => vi.unstubAllGlobals());

describe('GET /api/content-documents/[id]/pdf', () => {
  it('streams the Drive file with a read-only GET', async () => {
    const fetchMock = vi.fn(async () => new Response('%PDF-1.7 test'));
    vi.stubGlobal('fetch', fetchMock);
    const response = await call();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/pdf');
    expect(await response.text()).toBe('%PDF-1.7 test');
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe(
      'https://drive.usercontent.google.com/download?id=abc_123&export=download',
    );
    expect(init.method).toBe('GET');
  });

  it('refuses hidden documents and non-Drive links without fetching', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    published(driveUrl, true);
    expect((await call()).status).toBe(404);
    published('https://evil.example/a.pdf');
    expect((await call()).status).toBe(404);
    expect((await call('../etc')).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('is never cached and keeps the Drive resource key', async () => {
    published(`${driveUrl}&resourcekey=0-AbC_1`);
    const fetchMock = vi.fn(async () => new Response('%PDF-1.7'));
    vi.stubGlobal('fetch', fetchMock);
    const response = await call();
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(String((fetchMock.mock.calls[0] as unknown[])[0])).toContain(
      '&resourcekey=0-AbC_1',
    );
  });

  it('releases an oversized Drive response', async () => {
    const cancel = vi.fn();
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(new ReadableStream({ cancel }), {
            headers: { 'content-length': '99999999' },
          }),
      ),
    );
    expect((await call()).status).toBe(502);
    expect(cancel).toHaveBeenCalled();
  });

  it('rejects a Drive answer that is not a PDF', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>sign in</html>')),
    );
    expect((await call()).status).toBe(502);
  });
});
