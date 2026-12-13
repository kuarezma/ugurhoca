// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_BASE_URL,
  DRIVE_HTML_INSPECT_BYTES,
  PDF_INSPECT_BYTES,
  checkContentLinks,
  classifyError,
  classifyGoogleDriveBody,
  classifyPdfBytes,
  classifyResponse,
  deduplicateLinks,
  extractAnnouncementPdfLinks,
  extractDocumentLinks,
  fetchPublishedAnnouncements,
  fetchPublishedDocuments,
  fetchWithRetry,
  formatReportLines,
  getExitCode,
  resolveLinkUrl,
  sanitizeUrlForReport,
} from './check-content-links.mjs';

function makePdfResponse(status = 206, body = '%PDF-1.4\n%mock-pdf') {
  return new Response(body, {
    status,
    headers: { 'content-type': 'application/pdf' },
  });
}

describe('check-content-links pure helpers', () => {
  describe('resolveLinkUrl & sanitizeUrlForReport', () => {
    it('completes site-internal paths using baseUrl', () => {
      expect(resolveLinkUrl('/documents/test.pdf')).toBe(
        `${DEFAULT_BASE_URL}/documents/test.pdf`,
      );
      expect(
        resolveLinkUrl('/documents/test.pdf', 'https://staging.ugurhoca.com/'),
      ).toBe('https://staging.ugurhoca.com/documents/test.pdf');
    });

    it('keeps absolute http and https URLs intact', () => {
      expect(
        resolveLinkUrl('https://drive.google.com/file/d/abc123/view'),
      ).toBe('https://drive.google.com/file/d/abc123/view');
      expect(resolveLinkUrl('  http://example.com/a.pdf  ')).toBe(
        'http://example.com/a.pdf',
      );
    });

    it('returns null for empty, whitespace, or non-http values', () => {
      expect(resolveLinkUrl('')).toBeNull();
      expect(resolveLinkUrl('   ')).toBeNull();
      expect(resolveLinkUrl(null)).toBeNull();
      expect(resolveLinkUrl(undefined)).toBeNull();
      expect(resolveLinkUrl('javascript:alert(1)')).toBeNull();
    });

    it('strips query strings and hashes for report output', () => {
      expect(
        sanitizeUrlForReport(
          'https://drive.google.com/uc?export=download&id=123#page=2',
        ),
      ).toBe('https://drive.google.com/uc');
      expect(sanitizeUrlForReport('gecersiz-adres?secret=1#top')).toBe(
        'gecersiz-adres',
      );
    });
  });

  describe('extractDocumentLinks & extractAnnouncementPdfLinks', () => {
    it('excludes is_admin_only documents, marks invalid non-empty URLs, and skips empty values', () => {
      const docs = [
        {
          id: 'doc-1',
          title: '5. Sınıf Doğal Sayılar',
          grade: [5],
          is_admin_only: false,
          file_url: '/documents/dogal-sayilar.pdf',
          solution_url: 'https://drive.google.com/file/d/sol1/view',
          video_url: 'https://www.youtube.com/watch?v=123',
          extra_url: 'https://example.com/extra.pdf',
        },
        {
          id: 'doc-2',
          title: 'Gizli Öğretmen Dosyası',
          grade: [8],
          is_admin_only: true,
          file_url: '/documents/secret.pdf',
        },
        {
          id: 'doc-3',
          title: 'İzinsiz alan null',
          grade: [6, 7],
          is_admin_only: null,
          file_url: 'https://example.com/g6.pdf',
          solution_url: '',
          video_url: null,
        },
        {
          id: 'doc-4',
          title: 'Geçersiz Bağlantı',
          grade: [7],
          is_admin_only: false,
          file_url: 'javascript:alert(1)',
          solution_url: 'ht!tp://bozuk',
        },
      ];

      const extracted = extractDocumentLinks(docs, 'https://www.ugurhoca.com');

      expect(extracted).toEqual([
        {
          documentId: 'doc-1',
          title: '5. Sınıf Doğal Sayılar',
          grade: '5',
          field: 'file_url',
          rawUrl: '/documents/dogal-sayilar.pdf',
          url: 'https://www.ugurhoca.com/documents/dogal-sayilar.pdf',
        },
        {
          documentId: 'doc-1',
          title: '5. Sınıf Doğal Sayılar',
          grade: '5',
          field: 'solution_url',
          rawUrl: 'https://drive.google.com/file/d/sol1/view',
          url: 'https://drive.google.com/file/d/sol1/view',
        },
        {
          documentId: 'doc-1',
          title: '5. Sınıf Doğal Sayılar',
          grade: '5',
          field: 'video_url',
          rawUrl: 'https://www.youtube.com/watch?v=123',
          url: 'https://www.youtube.com/watch?v=123',
        },
        {
          documentId: 'doc-1',
          title: '5. Sınıf Doğal Sayılar',
          grade: '5',
          field: 'extra_url',
          rawUrl: 'https://example.com/extra.pdf',
          url: 'https://example.com/extra.pdf',
        },
        {
          documentId: 'doc-3',
          title: 'İzinsiz alan null',
          grade: '6, 7',
          field: 'file_url',
          rawUrl: 'https://example.com/g6.pdf',
          url: 'https://example.com/g6.pdf',
        },
        {
          documentId: 'doc-4',
          title: 'Geçersiz Bağlantı',
          grade: '7',
          field: 'file_url',
          rawUrl: 'javascript:alert(1)',
          url: null,
          isInvalid: true,
        },
        {
          documentId: 'doc-4',
          title: 'Geçersiz Bağlantı',
          grade: '7',
          field: 'solution_url',
          rawUrl: 'ht!tp://bozuk',
          url: null,
          isInvalid: true,
        },
      ]);
    });

    it('extracts only site-internal PDF links from announcements link_url and markdown content', () => {
      const announcements = [
        {
          id: 'ann-1',
          title: 'LGS Kılavuzu',
          link_url: '/documents/lgs-kilavuz.pdf?v=2',
          content:
            'Detaylar: [Dağılım Tablosu](/documents/dagilim.pdf)\n![Görsel](/images/tablo.png)\n[MEB](https://www.meb.gov.tr/duyuru.pdf)\n[İçerikler](/icerikler?grade=8)',
        },
        {
          id: 'ann-2',
          title: 'Dış Bağlantı',
          link_url: 'https://example.com/dis.pdf',
          content:
            '[Site İçi PDF](https://www.ugurhoca.com/dosyalar/takvim.pdf#sayfa=1)',
        },
      ];

      const extracted = extractAnnouncementPdfLinks(
        announcements,
        'https://www.ugurhoca.com',
      );

      expect(extracted).toEqual([
        {
          documentId: 'announcement-ann-1',
          title: 'Duyuru: LGS Kılavuzu',
          grade: '-',
          field: 'link_url',
          rawUrl: '/documents/lgs-kilavuz.pdf?v=2',
          url: 'https://www.ugurhoca.com/documents/lgs-kilavuz.pdf?v=2',
        },
        {
          documentId: 'announcement-ann-1',
          title: 'Duyuru: LGS Kılavuzu',
          grade: '-',
          field: 'content',
          rawUrl: '/documents/dagilim.pdf',
          url: 'https://www.ugurhoca.com/documents/dagilim.pdf',
        },
        {
          documentId: 'announcement-ann-2',
          title: 'Duyuru: Dış Bağlantı',
          grade: '-',
          field: 'content',
          rawUrl: 'https://www.ugurhoca.com/dosyalar/takvim.pdf#sayfa=1',
          url: 'https://www.ugurhoca.com/dosyalar/takvim.pdf#sayfa=1',
        },
      ]);
    });
  });

  describe('deduplicateLinks', () => {
    it('deduplicates identical resolved URLs while retaining all entries', () => {
      const entries = [
        {
          documentId: 'd1',
          title: 'Doc 1',
          grade: '5',
          field: 'file_url',
          rawUrl: '/documents/same.pdf',
          url: 'https://www.ugurhoca.com/documents/same.pdf',
        },
        {
          documentId: 'd2',
          title: 'Doc 2',
          grade: '6',
          field: 'solution_url',
          rawUrl: 'https://www.ugurhoca.com/documents/same.pdf',
          url: 'https://www.ugurhoca.com/documents/same.pdf',
        },
        {
          documentId: 'd3',
          title: 'Doc 3',
          grade: '7',
          field: 'file_url',
          rawUrl: 'https://example.com/other.pdf',
          url: 'https://example.com/other.pdf',
        },
      ];

      const { uniqueUrls, entriesByUrl } = deduplicateLinks(entries);

      expect(uniqueUrls).toEqual([
        'https://www.ugurhoca.com/documents/same.pdf',
        'https://example.com/other.pdf',
      ]);
      expect(
        entriesByUrl.get('https://www.ugurhoca.com/documents/same.pdf'),
      ).toHaveLength(2);
    });
  });

  describe('classifyResponse, classifyPdfBytes, classifyGoogleDriveBody & classifyError', () => {
    it('classifies 2xx as saglam', () => {
      expect(
        classifyResponse(
          { status: 200, url: 'https://www.ugurhoca.com/a.pdf' },
          'https://www.ugurhoca.com/a.pdf',
        ),
      ).toEqual({
        status: 'saglam',
        reason: 'HTTP 200',
        httpStatus: 200,
      });
    });

    it('classifies PDF bytes with %PDF- as saglam and HTML fallback as kirik (PDF yerine HTML)', () => {
      expect(
        classifyPdfBytes(
          {
            status: 206,
            headers: new Headers({ 'content-type': 'application/pdf' }),
          },
          new TextEncoder().encode('%PDF-1.7\n...'),
        ),
      ).toEqual({
        status: 'saglam',
        reason: 'HTTP 206',
        httpStatus: 206,
      });

      expect(
        classifyPdfBytes(
          {
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
          },
          new TextEncoder().encode(
            '<!DOCTYPE html><html><title>404</title></html>',
          ),
        ),
      ).toEqual({
        status: 'kirik',
        reason: 'PDF yerine HTML',
        httpStatus: 200,
      });
    });

    it('inspects Google Drive 200 HTML titles for TR/EN access denied, sign-in, not found, normal, and uncertain', () => {
      expect(
        classifyGoogleDriveBody(
          {
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
          },
          new TextEncoder().encode(
            '<html><head><title>5_sinif_test.pdf - Google Drive</title></head></html>',
          ),
        ),
      ).toEqual({ status: 'saglam', reason: 'HTTP 200', httpStatus: 200 });

      expect(
        classifyGoogleDriveBody(
          {
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
          },
          new TextEncoder().encode(
            '<html><head><title>You need access</title></head></html>',
          ),
        ),
      ).toEqual({ status: 'kirik', reason: 'erişim kapalı', httpStatus: 200 });

      expect(
        classifyGoogleDriveBody(
          {
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
          },
          new TextEncoder().encode(
            '<html><head><title>Erişim izni gerekiyor - Google Drive</title></head></html>',
          ),
        ),
      ).toEqual({ status: 'kirik', reason: 'erişim kapalı', httpStatus: 200 });

      expect(
        classifyGoogleDriveBody(
          {
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
          },
          new TextEncoder().encode(
            '<html><head><title>Oturum açın - Google Hesapları</title></head></html>',
          ),
        ),
      ).toEqual({ status: 'kirik', reason: 'erişim kapalı', httpStatus: 200 });

      expect(
        classifyGoogleDriveBody(
          {
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
          },
          new TextEncoder().encode(
            '<html><head><title>Dosya bulunamadı - Google Drive</title></head></html>',
          ),
        ),
      ).toEqual({ status: 'kirik', reason: 'bulunamadı', httpStatus: 200 });

      expect(
        classifyGoogleDriveBody(
          {
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
          },
          new TextEncoder().encode('<html><body>Başlıksız sayfa</body></html>'),
        ),
      ).toEqual({
        status: 'belirsiz',
        reason: 'Google Drive başlığı okunamadı',
        httpStatus: 200,
      });

      expect(
        classifyGoogleDriveBody(
          {
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
          },
          new TextEncoder().encode(
            '<html><head><title>Google Drive - Quota exceeded</title></head></html>',
          ),
        ),
      ).toEqual({
        status: 'belirsiz',
        reason: 'Google Drive durumu belirsiz',
        httpStatus: 200,
      });
    });

    it('classifies 404 and 410 as kirik', () => {
      expect(
        classifyResponse(
          { status: 404, url: 'https://www.ugurhoca.com/missing.pdf' },
          'https://www.ugurhoca.com/missing.pdf',
        ),
      ).toEqual({
        status: 'kirik',
        reason: 'HTTP 404',
        httpStatus: 404,
      });
      expect(
        classifyResponse(
          { status: 410, url: 'https://www.ugurhoca.com/gone.pdf' },
          'https://www.ugurhoca.com/gone.pdf',
        ),
      ).toEqual({
        status: 'kirik',
        reason: 'HTTP 410',
        httpStatus: 410,
      });
    });

    it('classifies 403, 429, and 5xx as belirsiz', () => {
      expect(classifyResponse({ status: 403, url: 'https://x.test' })).toEqual({
        status: 'belirsiz',
        reason: 'HTTP 403',
        httpStatus: 403,
      });
      expect(classifyResponse({ status: 429, url: 'https://x.test' })).toEqual({
        status: 'belirsiz',
        reason: 'HTTP 429',
        httpStatus: 429,
      });
      expect(classifyResponse({ status: 503, url: 'https://x.test' })).toEqual({
        status: 'belirsiz',
        reason: 'HTTP 503',
        httpStatus: 503,
      });
    });

    it('classifies Google Drive redirects to accounts.google.com as kirik (erişim kapalı)', () => {
      const result = classifyResponse(
        {
          status: 200,
          url: 'https://accounts.google.com/v3/signin/identifier?continue=https://drive.google.com/file/d/xyz/view',
        },
        'https://drive.google.com/file/d/xyz/view',
      );
      expect(result.status).toBe('kirik');
      expect(result.reason).toBe('erişim kapalı');

      const manualRedirectResult = classifyResponse(
        {
          status: 302,
          url: 'https://drive.google.com/file/d/xyz/view',
          headers: new Headers({
            location: 'https://accounts.google.com/ServiceLogin?foo=bar',
          }),
        },
        'https://drive.google.com/file/d/xyz/view',
      );
      expect(manualRedirectResult.status).toBe('kirik');
      expect(manualRedirectResult.reason).toBe('erişim kapalı');
    });

    it('classifies timeout and network errors as belirsiz', () => {
      const timeoutErr = new DOMException('Timed out', 'TimeoutError');
      expect(classifyError(timeoutErr)).toEqual({
        status: 'belirsiz',
        reason: 'zaman aşımı',
      });

      const netErr = new TypeError('fetch failed');
      expect(classifyError(netErr)).toEqual({
        status: 'belirsiz',
        reason: 'fetch failed',
      });
    });
  });

  describe('fetchWithRetry', () => {
    it('sends Range bytes=0-1023 for PDFs, checks %PDF-, and cancels stream after 1 KB when Range is ignored', async () => {
      let chunksPulled = 0;
      let cancelled = false;
      const bigChunk = new Uint8Array(2048);
      bigChunk.set(new TextEncoder().encode('%PDF-1.5\n'));

      const stream = new ReadableStream(
        {
          pull(controller) {
            chunksPulled += 1;
            controller.enqueue(bigChunk);
            if (chunksPulled >= 10) {
              controller.close();
            }
          },
          cancel() {
            cancelled = true;
          },
        },
        { highWaterMark: 0 },
      );

      const fetchMock = vi.fn(
        async (_url: string | URL | Request, init?: RequestInit) => {
          expect((init?.headers as Record<string, string>)?.Range).toBe(
            `bytes=0-${PDF_INSPECT_BYTES - 1}`,
          );
          return new Response(stream, {
            status: 200,
            headers: { 'content-type': 'application/pdf' },
          });
        },
      );

      const result = await fetchWithRetry(
        'https://www.ugurhoca.com/documents/buyuk.pdf',
        {
          fetchImpl: fetchMock,
          maxRetries: 0,
          retryDelayMs: 0,
        },
      );

      expect(result).toEqual({
        status: 'saglam',
        reason: 'HTTP 200',
        httpStatus: 200,
      });
      expect(chunksPulled).toBe(1);
      expect(cancelled).toBe(true);
    });

    it('inspects at most 256 KB of Google Drive HTML before cancelling the stream', async () => {
      let bytesRead = 0;
      let cancelled = false;
      const titleHead = new TextEncoder().encode(
        '<html><head><title>Ödev.pdf - Google Drive</title></head><body>',
      );
      const chunk64k = new Uint8Array(64 * 1024).fill(65);
      let first = true;

      const stream = new ReadableStream(
        {
          pull(controller) {
            if (first) {
              first = false;
              bytesRead += titleHead.byteLength;
              controller.enqueue(titleHead);
              return;
            }
            bytesRead += chunk64k.byteLength;
            controller.enqueue(chunk64k);
          },
          cancel() {
            cancelled = true;
          },
        },
        { highWaterMark: 0 },
      );

      const fetchMock = vi.fn(
        async () =>
          new Response(stream, {
            status: 200,
            headers: { 'content-type': 'text/html' },
          }),
      );

      const result = await fetchWithRetry(
        'https://drive.google.com/file/d/abc/view',
        {
          fetchImpl: fetchMock,
          maxRetries: 0,
          retryDelayMs: 0,
        },
      );

      expect(result.status).toBe('saglam');
      expect(cancelled).toBe(true);
      expect(bytesRead).toBeLessThanOrEqual(
        DRIVE_HTML_INSPECT_BYTES + chunk64k.byteLength,
      );
    });

    it('retries twice on 429, 5xx, and network errors and succeeds on third try', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 429 }))
        .mockRejectedValueOnce(new TypeError('network reset'))
        .mockResolvedValueOnce(makePdfResponse(200));

      const result = await fetchWithRetry('https://example.com/a.pdf', {
        fetchImpl: fetchMock,
        maxRetries: 2,
        retryDelayMs: 0,
        timeoutMs: 20_000,
      });

      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(result.status).toBe('saglam');
    });

    it('returns belirsiz after exhausting 2 retries on 5xx', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValue(new Response(null, { status: 502 }));

      const result = await fetchWithRetry('https://example.com/a.pdf', {
        fetchImpl: fetchMock,
        maxRetries: 2,
        retryDelayMs: 0,
        timeoutMs: 20_000,
      });

      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(result).toEqual({
        status: 'belirsiz',
        reason: 'HTTP 502',
        httpStatus: 502,
      });
    });

    it('does not retry on 404, 410, or 403', async () => {
      const fetch404 = vi
        .fn()
        .mockResolvedValue(new Response(null, { status: 404 }));
      const r404 = await fetchWithRetry('https://example.com/missing.pdf', {
        fetchImpl: fetch404,
        maxRetries: 2,
        retryDelayMs: 0,
      });
      expect(fetch404).toHaveBeenCalledTimes(1);
      expect(r404.status).toBe('kirik');

      const fetch403 = vi
        .fn()
        .mockResolvedValue(new Response(null, { status: 403 }));
      const r403 = await fetchWithRetry('https://example.com/forbidden.pdf', {
        fetchImpl: fetch403,
        maxRetries: 2,
        retryDelayMs: 0,
      });
      expect(fetch403).toHaveBeenCalledTimes(1);
      expect(r403.status).toBe('belirsiz');
    });
  });

  describe('checkContentLinks & getExitCode', () => {
    it('deduplicates network calls (only 1 GET per shared URL), respects concurrency <= 6, strips query/hash from report, and computes summary/exit code', async () => {
      let activeRequests = 0;
      let peakConcurrency = 0;

      const fetchMock = vi.fn(
        async (input: string | URL | Request, _init?: RequestInit) => {
          const url = String(input);
          activeRequests += 1;
          peakConcurrency = Math.max(peakConcurrency, activeRequests);
          await new Promise((resolve) => setTimeout(resolve, 5));
          activeRequests -= 1;

          if (url.includes('drive-private')) {
            return {
              status: 200,
              url: 'https://accounts.google.com/ServiceLogin?continue=drive',
              headers: new Headers(),
            } as unknown as Response;
          }
          if (url.includes('html-fallback')) {
            return new Response(
              '<!DOCTYPE html><html><body>Sayfa</body></html>',
              {
                status: 200,
                headers: { 'content-type': 'text/html' },
              },
            );
          }
          if (url.includes('missing')) {
            return new Response(null, { status: 404 });
          }
          if (url.includes('rate-limit')) {
            return new Response(null, { status: 429 });
          }
          return makePdfResponse(206);
        },
      );

      const documents = Array.from({ length: 10 }, (_, idx) => ({
        id: `doc-${idx}`,
        title: `Test ${idx}`,
        grade: [idx % 4 === 0 ? 5 : 8],
        is_admin_only: false,
        file_url: `/documents/file-${idx}.pdf?token=gizli${idx}#sayfa=1`,
        solution_url: 'https://example.com/shared-solution.pdf?sig=abc',
      }));
      documents.push({
        id: 'doc-private-drive',
        title: 'Kapalı Drive',
        grade: [7],
        is_admin_only: false,
        file_url:
          'https://drive.google.com/file/d/drive-private/view?usp=sharing',
        solution_url: 'https://example.com/missing.pdf',
      });
      documents.push({
        id: 'doc-belirsiz',
        title: 'Limitli',
        grade: [6],
        is_admin_only: false,
        file_url: 'https://example.com/rate-limit.pdf',
        solution_url: '',
      });
      documents.push({
        id: 'doc-html-pdf',
        title: 'HTML Dönen PDF',
        grade: [5],
        is_admin_only: false,
        file_url: '/documents/html-fallback.pdf',
        solution_url: 'bozuk-adres',
      });

      const announcements = [
        {
          id: 'ann-1',
          title: 'Plan Duyurusu',
          link_url: '/documents/duyuru-plan.pdf?v=9',
          content: '[Ek PDF](/documents/duyuru-ek.pdf#p=2)',
        },
      ];

      const report = await checkContentLinks({
        documents,
        announcements,
        baseUrl: 'https://www.ugurhoca.com',
        fetchImpl: fetchMock,
        concurrency: 6,
        retryDelayMs: 0,
        timeoutMs: 20_000,
      });

      expect(peakConcurrency).toBeLessThanOrEqual(6);
      // Paylaşılan adrese tam 1 GET isteği atılmalı; tam sorgu dizesi istekte korunmalı
      const sharedCalls = fetchMock.mock.calls.filter(
        ([input, init]) =>
          String(input) === 'https://example.com/shared-solution.pdf?sig=abc' &&
          (init?.method ?? 'GET') === 'GET',
      );
      expect(sharedCalls).toHaveLength(1);

      // Rapor / JSON / özet çıktısında sorgu dizesi ve # kısmı atılmış olmalı
      expect(
        report.results.some(
          (r: { url: string }) => r.url.includes('?') || r.url.includes('#'),
        ),
      ).toBe(false);
      expect(formatReportLines(report)).not.toContain('token=');
      expect(formatReportLines(report)).not.toContain('#sayfa');

      // 10 file_url + 1 shared + 1 drive-private + 1 missing + 1 rate-limit + 1 html-fallback + 2 announcement = 17 unique URLs
      expect(report.summary.uniqueUrls).toBe(17);
      expect(report.summary.saglam).toBe(22); // 10 file + 10 shared + 2 announcement
      expect(report.summary.kirik).toBe(4); // drive-private + missing + html-fallback + bozuk-adres
      expect(report.summary.belirsiz).toBe(1); // rate-limit
      expect(getExitCode(report)).toBe(1);

      const driveRow = report.results.find(
        (r: { documentId: string; field: string }) =>
          r.documentId === 'doc-private-drive' && r.field === 'file_url',
      );
      expect(driveRow).toMatchObject({
        title: 'Kapalı Drive',
        grade: '7',
        field: 'file_url',
        url: 'https://drive.google.com/file/d/drive-private/view',
        status: 'kirik',
        reason: 'erişim kapalı',
      });

      const htmlPdfRow = report.results.find(
        (r: { documentId: string; field: string }) =>
          r.documentId === 'doc-html-pdf' && r.field === 'file_url',
      );
      expect(htmlPdfRow).toMatchObject({
        status: 'kirik',
        reason: 'PDF yerine HTML',
      });

      const invalidRow = report.results.find(
        (r: { documentId: string; field: string }) =>
          r.documentId === 'doc-html-pdf' && r.field === 'solution_url',
      );
      expect(invalidRow).toMatchObject({
        status: 'kirik',
        reason: 'geçersiz adres',
      });
    });

    it('stops remaining checks as belirsiz when total scan timeout expires and still returns report', async () => {
      const fetchMock = vi.fn(
        async (_input: string | URL | Request, init?: RequestInit) =>
          new Promise<Response>((resolve, reject) => {
            const timer = setTimeout(() => {
              resolve(makePdfResponse(200));
            }, 60);
            init?.signal?.addEventListener('abort', () => {
              clearTimeout(timer);
              reject(
                init.signal?.reason ??
                  new DOMException('Aborted', 'AbortError'),
              );
            });
          }),
      );

      const documents = [
        {
          id: 'd1',
          title: 'Doc 1',
          grade: [5],
          is_admin_only: false,
          file_url: '/documents/1.pdf',
        },
        {
          id: 'd2',
          title: 'Doc 2',
          grade: [6],
          is_admin_only: false,
          file_url: '/documents/2.pdf',
        },
        {
          id: 'd3',
          title: 'Doc 3',
          grade: [7],
          is_admin_only: false,
          file_url: '/documents/3.pdf',
        },
      ];

      const report = await checkContentLinks({
        documents,
        baseUrl: 'https://www.ugurhoca.com',
        fetchImpl: fetchMock,
        concurrency: 1,
        timeoutMs: 5_000,
        totalTimeoutMs: 25,
        maxRetries: 2,
        retryDelayMs: 0,
      });

      expect(report.results).toHaveLength(3);
      expect(report.summary.belirsiz).toBe(3);
      expect(
        report.results.every(
          (r: { status: string; reason: string }) =>
            r.status === 'belirsiz' &&
            r.reason === 'toplam tarama süresi doldu',
        ),
      ).toBe(true);
    });

    it('returns exit code 0 when only saglam and belirsiz exist (no kirik)', () => {
      expect(
        getExitCode({
          summary: { saglam: 5, kirik: 0, belirsiz: 2 },
        }),
      ).toBe(0);
    });
  });

  describe('Supabase ordered pagination across 1000-row boundary', () => {
    it('fetches documents and announcements beyond 1000 rows using deterministic order("id")', async () => {
      const docRows = Array.from({ length: 1005 }, (_, idx) => ({
        id: `doc-${String(idx).padStart(4, '0')}`,
        title: `Belge ${idx}`,
        is_admin_only: false,
        file_url: `/documents/doc-${idx}.pdf`,
      }));
      const annRows = Array.from({ length: 1002 }, (_, idx) => ({
        id: `ann-${String(idx).padStart(4, '0')}`,
        title: `Duyuru ${idx}`,
        link_url: `/documents/ann-${idx}.pdf`,
        content: '',
      }));

      const orderCalls: Array<{
        table: string;
        column: string;
        ascending: boolean;
      }> = [];
      const rangeCalls: Array<{ table: string; from: number; to: number }> = [];

      const makeClientMock = () => ({
        from: (table: string) => {
          const sourceRows = table === 'documents' ? docRows : annRows;
          const queryState = {
            orderCol: '',
            orderAsc: true,
          };
          const builder = {
            select: () => builder,
            not: () => builder,
            order: (column: string, opts?: { ascending?: boolean }) => {
              queryState.orderCol = column;
              queryState.orderAsc = opts?.ascending ?? true;
              orderCalls.push({
                table,
                column,
                ascending: queryState.orderAsc,
              });
              return builder;
            },
            range: async (from: number, to: number) => {
              rangeCalls.push({ table, from, to });
              return {
                data: sourceRows.slice(from, to + 1),
                error: null,
              };
            },
          };
          return builder;
        },
      });

      const fetchedDocs = await fetchPublishedDocuments(
        'https://sb.test',
        'anon',
        {
          createClientImpl: makeClientMock as never,
        },
      );
      const fetchedAnns = await fetchPublishedAnnouncements(
        'https://sb.test',
        'anon',
        {
          createClientImpl: makeClientMock as never,
        },
      );

      expect(fetchedDocs).toHaveLength(1005);
      expect(fetchedAnns).toHaveLength(1002);
      expect(orderCalls).toEqual([
        { table: 'documents', column: 'id', ascending: true },
        { table: 'documents', column: 'id', ascending: true },
        { table: 'announcements', column: 'id', ascending: true },
        { table: 'announcements', column: 'id', ascending: true },
      ]);
      expect(rangeCalls).toEqual([
        { table: 'documents', from: 0, to: 999 },
        { table: 'documents', from: 1000, to: 1999 },
        { table: 'announcements', from: 0, to: 999 },
        { table: 'announcements', from: 1000, to: 1999 },
      ]);
    });
  });
});
