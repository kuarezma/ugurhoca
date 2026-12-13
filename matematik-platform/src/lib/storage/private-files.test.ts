import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearPrivateFileUrlCache,
  createPrivateFileUrl,
  DEFAULT_UPLOAD_TIMEOUT_MS,
  extractObjectPath,
  isSafeStorageObjectPath,
  isUploadAbortError,
  normalizeImageUploadFile,
  uploadPrivateFileWithProgress,
} from '@/lib/storage/private-files';
import { supabase } from '@/lib/supabase/client';

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      onAuthStateChange: vi.fn(),
    },
    storage: {
      from: vi.fn(),
    },
  },
}));

describe('private-files storage helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearPrivateFileUrlCache();
  });

  describe('extractObjectPath', () => {
    it('returns plain relative paths inside the bucket and strips query strings', () => {
      expect(
        extractObjectPath('submissions', 'user-1/assignment_abc-123.pdf'),
      ).toBe('user-1/assignment_abc-123.pdf');
      expect(
        extractObjectPath('avatars', 'user-1/profile-avatar.jpg?v=1730000000'),
      ).toBe('user-1/profile-avatar.jpg');
      expect(
        extractObjectPath(
          'support-attachments',
          'user-1/550e8400-e29b-41d4-a716-446655440000.png',
        ),
      ).toBe('user-1/550e8400-e29b-41d4-a716-446655440000.png');
      expect(
        extractObjectPath('submissions', 'annotations/sub-1_1730000.png'),
      ).toBe('annotations/sub-1_1730000.png');
    });

    it('extracts object paths from legacy public and signed Supabase URLs', () => {
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/submissions/user-1/odev_1.pdf?v=99',
        ),
      ).toBe('user-1/odev_1.pdf');

      expect(
        extractObjectPath(
          'avatars',
          '/storage/v1/object/public/avatars/user-1/profile-avatar.jpg?v=123',
        ),
      ).toBe('user-1/profile-avatar.jpg');

      expect(
        extractObjectPath(
          'support-attachments',
          'https://demo.supabase.co/storage/v1/object/sign/support-attachments/user-1/abc.webp?token=signed-jwt',
        ),
      ).toBe('user-1/abc.webp');

      expect(
        extractObjectPath(
          'submissions',
          '/storage/v1/object/sign/submissions/annotations/sub-1_10.png?token=xyz',
        ),
      ).toBe('annotations/sub-1_10.png');
    });

    it('returns null for other buckets, foreign URLs, emojis, presets, and traversal paths', () => {
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/documents/user-1/odev.pdf',
        ),
      ).toBeNull();
      expect(
        extractObjectPath(
          'support-attachments',
          'https://demo.supabase.co/storage/v1/object/public/documents/support_123_a.png',
        ),
      ).toBeNull();
      expect(
        extractObjectPath(
          'submissions',
          'https://evil.example/storage/v1/object/public/submissions/user-1/odev.pdf',
        ),
      ).toBeNull();
      expect(
        extractObjectPath('avatars', 'https://example.com/avatar.jpg'),
      ).toBeNull();
      expect(extractObjectPath('avatars', '🦊')).toBeNull();
      expect(extractObjectPath('avatars', 'avatar-uuid-123')).toBeNull();
      expect(
        extractObjectPath('submissions', '../other/secret.pdf'),
      ).toBeNull();
      expect(
        extractObjectPath('submissions', 'user-1/../user-2/secret.pdf'),
      ).toBeNull();
      expect(
        extractObjectPath('submissions', 'user-1/%2e%2e/user-2/secret.pdf'),
      ).toBeNull();
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/submissions/user-1/../user-2/a.pdf',
        ),
      ).toBeNull();
      expect(extractObjectPath('submissions', 'user-1\\file.pdf')).toBeNull();
      expect(extractObjectPath('submissions', 'user-1/a\0b.pdf')).toBeNull();
      expect(extractObjectPath('submissions', 'user-1//file.pdf')).toBeNull();
      expect(extractObjectPath('submissions', '')).toBeNull();
      expect(extractObjectPath('submissions', null)).toBeNull();
      expect(extractObjectPath('submissions', undefined)).toBeNull();
    });

    it('single-decodes legacy URLs and accepts spaces, Turkish chars, percent signs, and extensionless names while rejecting unsafe segments', () => {
      // Türkçe + boşluk + uzantısız ad
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/submissions/user-1/%C3%B6dev%20%C3%A7%C3%B6z%C3%BCm%C3%BC',
        ),
      ).toBe('user-1/ödev çözümü');

      // Çift kodlanmış eski ad tek kez çözülür (%2520 -> %20)
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/submissions/user-1/100%25%20%C3%B6dev%2520son',
        ),
      ).toBe('user-1/100% ödev%20son');

      // Düz göreli yolda boşluk, Türkçe, % ve uzantısız ad kabul edilir
      expect(extractObjectPath('submissions', 'user-1/100% Türkçe ödev')).toBe(
        'user-1/100% Türkçe ödev',
      );

      // .. segmenti, ters eğik çizgi, NUL ve boş segment reddedilir
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/submissions/user-1/%2e%2e/user-2/a.pdf',
        ),
      ).toBeNull();
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/submissions/user-1/a%5Cb.pdf',
        ),
      ).toBeNull();
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/submissions/user-1/a%00b.pdf',
        ),
      ).toBeNull();
      expect(
        extractObjectPath(
          'submissions',
          'https://demo.supabase.co/storage/v1/object/public/submissions/user-1//a.pdf',
        ),
      ).toBeNull();

      // Yeni yazılan yollar için sıkı kural değişmez
      expect(isSafeStorageObjectPath('user-1/ödev 1.pdf')).toBe(false);
      expect(isSafeStorageObjectPath('user-1/100%.pdf')).toBe(false);
    });
  });

  describe('isSafeStorageObjectPath', () => {
    it('accepts clean relative bucket paths and rejects URLs or traversal', () => {
      expect(isSafeStorageObjectPath('user-1/abc-123.png')).toBe(true);
      expect(isSafeStorageObjectPath('https://demo.supabase.co/a/b.png')).toBe(
        false,
      );
      expect(isSafeStorageObjectPath('/user-1/a.png')).toBe(false);
      expect(isSafeStorageObjectPath('user-1/../b.png')).toBe(false);
      expect(isSafeStorageObjectPath('user-1/a.png?v=1')).toBe(false);
      expect(isSafeStorageObjectPath('🦊')).toBe(false);
      expect(isSafeStorageObjectPath('single-file.png')).toBe(false);
    });
  });

  describe('createPrivateFileUrl', () => {
    it('creates a signed URL for both plain paths and legacy public URLs', async () => {
      const createSignedUrl = vi.fn().mockResolvedValue({
        data: {
          signedUrl:
            'https://demo.supabase.co/storage/v1/object/sign/submissions/user-1/hw.pdf?token=abc',
        },
        error: null,
      });
      vi.mocked(supabase.storage.from).mockReturnValue({
        createSignedUrl,
      } as never);

      const url = await createPrivateFileUrl(
        'submissions',
        'https://demo.supabase.co/storage/v1/object/public/submissions/user-1/hw.pdf?v=1',
      );

      expect(supabase.storage.from).toHaveBeenCalledWith('submissions');
      expect(createSignedUrl).toHaveBeenCalledWith('user-1/hw.pdf', 600);
      expect(url).toContain('token=abc');
    });

    it('returns null without calling Supabase for invalid or foreign inputs', async () => {
      const url = await createPrivateFileUrl(
        'submissions',
        'https://evil.example/a/b.pdf',
      );

      expect(url).toBeNull();
      expect(supabase.storage.from).not.toHaveBeenCalled();
    });

    it('batches 50 concurrent requests in the same bucket into a single createSignedUrls call and serves subsequent reads from cache', async () => {
      const createSignedUrls = vi
        .fn()
        .mockImplementation(async (paths: string[]) => ({
          data: paths.map((p) => ({
            error: null,
            path: p,
            signedUrl: `https://demo.supabase.co/signed/${p}`,
          })),
          error: null,
        }));
      vi.mocked(supabase.storage.from).mockReturnValue({
        createSignedUrls,
      } as never);

      const requests = Array.from({ length: 50 }, (_, idx) =>
        createPrivateFileUrl(
          'support-attachments',
          `student-1/ek-${idx + 1}.png`,
        ),
      );
      const results = await Promise.all(requests);

      expect(createSignedUrls).toHaveBeenCalledTimes(1);
      expect(createSignedUrls.mock.calls[0]?.[0]).toHaveLength(50);
      expect(results[0]).toBe(
        'https://demo.supabase.co/signed/student-1/ek-1.png',
      );
      expect(results[49]).toBe(
        'https://demo.supabase.co/signed/student-1/ek-50.png',
      );

      // Önbellekten döner, ek istek atmaz
      const cached = await createPrivateFileUrl(
        'support-attachments',
        'student-1/ek-1.png',
      );
      expect(cached).toBe('https://demo.supabase.co/signed/student-1/ek-1.png');
      expect(createSignedUrls).toHaveBeenCalledTimes(1);

      // Önbellek temizlenince yeniden imzalar
      clearPrivateFileUrlCache();
      await createPrivateFileUrl('support-attachments', 'student-1/ek-1.png');
      expect(createSignedUrls).toHaveBeenCalledTimes(2);
    });
  });

  describe('uploadPrivateFileWithProgress', () => {
    it('uploads via createSignedUploadUrl and reports XMLHttpRequest progress', async () => {
      const createSignedUploadUrl = vi.fn().mockResolvedValue({
        data: {
          path: 'user-1/hw.pdf',
          signedUrl:
            'https://demo.supabase.co/storage/v1/object/upload/sign/submissions/user-1/hw.pdf?token=up',
          token: 'up',
        },
        error: null,
      });
      vi.mocked(supabase.storage.from).mockReturnValue({
        createSignedUploadUrl,
      } as never);

      const progressValues: number[] = [];
      const originalXhr = globalThis.XMLHttpRequest;

      class MockXHR {
        status = 200;
        statusText = 'OK';
        responseText = JSON.stringify({ Key: 'submissions/user-1/hw.pdf' });
        upload: { onprogress: ((e: ProgressEvent) => void) | null } = {
          onprogress: null,
        };
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        open = vi.fn();
        setRequestHeader = vi.fn();
        send = vi.fn(() => {
          this.upload.onprogress?.({
            lengthComputable: true,
            loaded: 50,
            total: 100,
          } as ProgressEvent);
          this.upload.onprogress?.({
            lengthComputable: true,
            loaded: 100,
            total: 100,
          } as ProgressEvent);
          this.onload?.();
        });
      }

      globalThis.XMLHttpRequest = MockXHR as unknown as typeof XMLHttpRequest;

      try {
        const file = new File(['pdf-bytes'], 'hw.pdf', {
          type: 'application/pdf',
        });
        const resultPath = await uploadPrivateFileWithProgress(
          'submissions',
          'user-1/hw.pdf',
          file,
          { onProgress: (pct) => progressValues.push(pct) },
        );

        expect(createSignedUploadUrl).toHaveBeenCalledWith('user-1/hw.pdf', {
          upsert: false,
        });
        expect(resultPath).toBe('user-1/hw.pdf');
        expect(progressValues).toEqual([50, 100]);
      } finally {
        globalThis.XMLHttpRequest = originalXhr;
      }
    });

    it('rejects when signed upload fails with HTTP error status', async () => {
      const createSignedUploadUrl = vi.fn().mockResolvedValue({
        data: {
          path: 'user-1/hw.pdf',
          signedUrl:
            'https://demo.supabase.co/storage/v1/object/upload/sign/submissions/user-1/hw.pdf?token=up',
          token: 'up',
        },
        error: null,
      });
      vi.mocked(supabase.storage.from).mockReturnValue({
        createSignedUploadUrl,
      } as never);

      const originalXhr = globalThis.XMLHttpRequest;
      class FailingXHR {
        status = 403;
        statusText = 'Forbidden';
        responseText = JSON.stringify({ message: 'Yetkisiz yükleme' });
        upload: { onprogress: ((e: ProgressEvent) => void) | null } = {
          onprogress: null,
        };
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        open = vi.fn();
        setRequestHeader = vi.fn();
        send = vi.fn(() => {
          this.onload?.();
        });
      }
      globalThis.XMLHttpRequest =
        FailingXHR as unknown as typeof XMLHttpRequest;

      try {
        const file = new File(['pdf-bytes'], 'hw.pdf', {
          type: 'application/pdf',
        });
        await expect(
          uploadPrivateFileWithProgress('submissions', 'user-1/hw.pdf', file),
        ).rejects.toThrow('Yetkisiz yükleme');
      } finally {
        globalThis.XMLHttpRequest = originalXhr;
      }
    });

    it('sets 120s timeout, handles ontimeout, supports AbortSignal abort, and normalizes image/jpg to image/jpeg', async () => {
      const jpgFile = new File(['img'], 'foto.jpg', { type: 'image/jpg' });
      const normalized = normalizeImageUploadFile(jpgFile);
      expect(normalized.type).toBe('image/jpeg');

      const createSignedUploadUrl = vi.fn().mockResolvedValue({
        data: {
          path: 'user-1/hw.jpg',
          signedUrl:
            'https://demo.supabase.co/storage/v1/object/upload/sign/submissions/user-1/hw.jpg?token=up',
          token: 'up',
        },
        error: null,
      });
      vi.mocked(supabase.storage.from).mockReturnValue({
        createSignedUploadUrl,
      } as never);

      const originalXhr = globalThis.XMLHttpRequest;
      let observedTimeout = 0;
      let abortCalled = false;

      class TimeoutXHR {
        status = 0;
        statusText = '';
        responseText = '';
        timeout = 0;
        upload: { onprogress: ((e: ProgressEvent) => void) | null } = {
          onprogress: null,
        };
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        ontimeout: (() => void) | null = null;
        onabort: (() => void) | null = null;
        open = vi.fn();
        setRequestHeader = vi.fn();
        abort = vi.fn(() => {
          abortCalled = true;
          this.onabort?.();
        });
        send = vi.fn(() => {
          observedTimeout = this.timeout;
          this.ontimeout?.();
        });
      }

      globalThis.XMLHttpRequest =
        TimeoutXHR as unknown as typeof XMLHttpRequest;

      try {
        await expect(
          uploadPrivateFileWithProgress(
            'submissions',
            'user-1/hw.jpg',
            jpgFile,
          ),
        ).rejects.toThrow(/zaman aşımı/i);
        expect(observedTimeout).toBe(DEFAULT_UPLOAD_TIMEOUT_MS);
        expect(observedTimeout).toBe(120_000);
      } finally {
        globalThis.XMLHttpRequest = originalXhr;
      }

      // AbortSignal ile iptal
      const controller = new AbortController();
      class HangingXHR extends TimeoutXHR {
        send = vi.fn(() => {
          queueMicrotask(() => controller.abort());
        });
      }
      globalThis.XMLHttpRequest =
        HangingXHR as unknown as typeof XMLHttpRequest;

      try {
        let caught: unknown;
        try {
          await uploadPrivateFileWithProgress(
            'submissions',
            'user-1/hw.jpg',
            jpgFile,
            { signal: controller.signal },
          );
        } catch (err) {
          caught = err;
        }
        expect(abortCalled).toBe(true);
        expect(isUploadAbortError(caught)).toBe(true);
      } finally {
        globalThis.XMLHttpRequest = originalXhr;
      }
    });
  });
});
