import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  usePrivateFileUrl,
  useStableMediaUrl,
} from '@/lib/storage/usePrivateFileUrl';
import { clearPrivateFileUrlCache } from '@/lib/storage/private-files';
import { supabase } from '@/lib/supabase/client';
import { VoiceNotePlayer } from '@/features/messages/components/SupportChatPanel/VoiceNotePlayer';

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

describe('usePrivateFileUrl', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearPrivateFileUrlCache();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-13T10:00:00Z'));
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    clearPrivateFileUrlCache();
  });

  const mockBatchSigner = (
    handler: (
      paths: string[],
      expiresIn: number,
    ) => Promise<{
      data: Array<{
        error: string | null;
        path: string;
        signedUrl: string;
      }> | null;
      error: { message: string } | null;
    }>,
  ) => {
    const createSignedUrls = vi.fn(handler);
    vi.mocked(supabase.storage.from).mockReturnValue({
      createSignedUrls,
    } as never);
    return createSignedUrls;
  };

  it('stays idle when value is empty', () => {
    const { result } = renderHook(() => usePrivateFileUrl('submissions', null));
    expect(result.current.status).toBe('idle');
    expect(result.current.url).toBeNull();
    expect(supabase.storage.from).not.toHaveBeenCalled();
  });

  it('transitions loading -> ready and refreshes before expiration', async () => {
    let call = 0;
    const createSignedUrls = mockBatchSigner(async (paths) => {
      call += 1;
      return {
        data: paths.map((p) => ({
          error: null,
          path: p,
          signedUrl: `https://demo.supabase.co/signed-${call}`,
        })),
        error: null,
      };
    });

    const { result } = renderHook(() =>
      usePrivateFileUrl('submissions', 'user-1/hw.pdf', { expiresIn: 120 }),
    );

    expect(result.current.status).toBe('loading');

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.status).toBe('ready');
    expect(result.current.url).toBe('https://demo.supabase.co/signed-1');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(110_000);
    });

    expect(createSignedUrls).toHaveBeenCalledTimes(2);
    expect(result.current.url).toBe('https://demo.supabase.co/signed-2');
  });

  it('enters error state on initial failure and recovers on retry', async () => {
    let attempt = 0;
    mockBatchSigner(async (paths) => {
      attempt += 1;
      if (attempt === 1) {
        return { data: null, error: { message: 'İlk hata' } };
      }
      return {
        data: paths.map((p) => ({
          error: null,
          path: p,
          signedUrl: 'https://demo.supabase.co/signed-retry',
        })),
        error: null,
      };
    });

    const { result } = renderHook(() =>
      usePrivateFileUrl('submissions', 'user-1/hw.pdf'),
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.status).toBe('error');
    expect(result.current.url).toBeNull();

    await act(async () => {
      result.current.retry();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.status).toBe('ready');
    expect(result.current.url).toBe('https://demo.supabase.co/signed-retry');
  });

  it('preserves existing URL on refresh failure and retries with bounded backoff', async () => {
    let attempt = 0;
    const createSignedUrls = mockBatchSigner(async (paths) => {
      attempt += 1;
      if (attempt === 1) {
        return {
          data: paths.map((p) => ({
            error: null,
            path: p,
            signedUrl: 'https://demo.supabase.co/signed-initial',
          })),
          error: null,
        };
      }
      if (attempt === 2) {
        return { data: null, error: { message: 'Geçici ağ hatası' } };
      }
      return {
        data: paths.map((p) => ({
          error: null,
          path: p,
          signedUrl: 'https://demo.supabase.co/signed-recovered',
        })),
        error: null,
      };
    });

    const { result } = renderHook(() =>
      usePrivateFileUrl('submissions', 'user-1/hw.pdf', { expiresIn: 120 }),
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.status).toBe('ready');
    expect(result.current.url).toBe('https://demo.supabase.co/signed-initial');

    // Süre yenileme anında hata oluşur -> eski URL ve ready durumu korunur
    await act(async () => {
      await vi.advanceTimersByTimeAsync(61_000);
    });
    expect(createSignedUrls).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe('ready');
    expect(result.current.url).toBe('https://demo.supabase.co/signed-initial');

    // 5 sn geri çekilme sonrasında tekrar dener ve yeni URL'yi alır
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_000);
    });
    expect(createSignedUrls).toHaveBeenCalledTimes(3);
    expect(result.current.status).toBe('ready');
    expect(result.current.url).toBe(
      'https://demo.supabase.co/signed-recovered',
    );
  });

  it('refreshes immediately on visibilitychange/focus wake when expired and registers only a single shared listener', async () => {
    let call = 0;
    const createSignedUrls = mockBatchSigner(async (paths) => {
      call += 1;
      return {
        data: paths.map((p) => ({
          error: null,
          path: p,
          signedUrl: `https://demo.supabase.co/wake-${call}`,
        })),
        error: null,
      };
    });

    const addDocSpy = vi.spyOn(document, 'addEventListener');
    const addWinSpy = vi.spyOn(window, 'addEventListener');

    const hookA = renderHook(() =>
      usePrivateFileUrl('submissions', 'user-1/a.pdf', { expiresIn: 120 }),
    );
    const hookB = renderHook(() =>
      usePrivateFileUrl('submissions', 'user-1/b.pdf', { expiresIn: 120 }),
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(createSignedUrls).toHaveBeenCalledTimes(1);
    const visCalls = addDocSpy.mock.calls.filter(
      ([evt]) => evt === 'visibilitychange',
    );
    const focusCalls = addWinSpy.mock.calls.filter(([evt]) => evt === 'focus');
    expect(visCalls).toHaveLength(1);
    expect(focusCalls).toHaveLength(1);

    // Sistem saati uyku sonrası 5 dakika ileri atlasın (zamanlayıcı tetiklenmeden)
    vi.setSystemTime(new Date('2026-12-13T10:05:00Z'));

    await act(async () => {
      window.dispatchEvent(new Event('focus'));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(createSignedUrls).toHaveBeenCalledTimes(2);
    expect(hookA.result.current.url).toBe('https://demo.supabase.co/wake-2');
    expect(hookB.result.current.url).toBe('https://demo.supabase.co/wake-2');

    hookA.unmount();
    hookB.unmount();
    addDocSpy.mockRestore();
    addWinSpy.mockRestore();
  });

  it('batches 50 mounted hooks in the same bucket into a single createSignedUrls request', async () => {
    const createSignedUrls = mockBatchSigner(async (paths) => ({
      data: paths.map((p) => ({
        error: null,
        path: p,
        signedUrl: `https://demo.supabase.co/signed/${p}`,
      })),
      error: null,
    }));

    function ManyAttachments() {
      const urls = Array.from({ length: 50 }, (_, idx) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        return usePrivateFileUrl('support-attachments', `stu/ek-${idx}.png`);
      });
      return (
        <div data-ready={urls.filter((u) => u.status === 'ready').length} />
      );
    }

    const { container } = render(<ManyAttachments />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(createSignedUrls).toHaveBeenCalledTimes(1);
    expect(createSignedUrls.mock.calls[0]?.[0]).toHaveLength(50);
    expect(container.firstElementChild?.getAttribute('data-ready')).toBe('50');
  });

  it('allows legacy public documents URLs when allowLegacyPublicUrl is enabled', () => {
    const legacyUrl =
      'https://demo.supabase.co/storage/v1/object/public/documents/support_123_foto.png';

    const { result } = renderHook(() =>
      usePrivateFileUrl('support-attachments', legacyUrl, {
        allowLegacyPublicUrl: true,
      }),
    );

    expect(result.current.status).toBe('ready');
    expect(result.current.url).toBe(legacyUrl);
    expect(supabase.storage.from).not.toHaveBeenCalled();
  });

  it('keeps displayed image src and playing audio uninterrupted when signed URL refreshes', () => {
    const retry = vi.fn();
    const { result, rerender } = renderHook(
      ({ freshUrl, key }) => useStableMediaUrl(key, freshUrl, retry),
      {
        initialProps: {
          freshUrl: 'https://demo.supabase.co/signed-v1',
          key: 'student-1/pic.png',
        },
      },
    );

    expect(result.current.displayUrl).toBe(
      'https://demo.supabase.co/signed-v1',
    );

    // İmzalı URL yenilenir -> görüntülenen src değişmez
    rerender({
      freshUrl: 'https://demo.supabase.co/signed-v2',
      key: 'student-1/pic.png',
    });
    expect(result.current.displayUrl).toBe(
      'https://demo.supabase.co/signed-v1',
    );

    // Görsel hata verirse taze URL'ye geçer
    act(() => {
      result.current.handleError();
    });
    expect(result.current.displayUrl).toBe(
      'https://demo.supabase.co/signed-v2',
    );

    // Ses oynatıcı: çalan ses imzalı URL yenilenince kesilmez
    const originalAudio = global.Audio;
    const audioInstances: Array<{
      currentTime: number;
      ended: boolean;
      pause: ReturnType<typeof vi.fn>;
      play: ReturnType<typeof vi.fn>;
      src: string;
    }> = [];

    class MockAudio {
      src: string;
      currentTime = 0;
      duration = 30;
      ended = false;
      pause = vi.fn();
      play = vi.fn().mockResolvedValue(undefined);
      addEventListener = vi.fn();
      removeEventListener = vi.fn();
      constructor(url: string) {
        this.src = url;
        audioInstances.push(this);
      }
    }
    global.Audio = MockAudio as unknown as typeof Audio;

    try {
      const view = render(
        <VoiceNotePlayer
          audioUrl="https://demo.supabase.co/audio-v1"
          sourceKey="student-1/voice.webm"
          isOwn={false}
        />,
      );

      expect(audioInstances).toHaveLength(1);
      fireEvent.click(screen.getByRole('button', { name: 'Oynat' }));
      audioInstances[0].currentTime = 12;

      // URL yenilenir -> yeni Audio açılmaz, pause çağrılmaz, src kesilmez
      view.rerender(
        <VoiceNotePlayer
          audioUrl="https://demo.supabase.co/audio-v2"
          sourceKey="student-1/voice.webm"
          isOwn={false}
        />,
      );

      expect(audioInstances).toHaveLength(1);
      expect(audioInstances[0].pause).not.toHaveBeenCalled();
      expect(audioInstances[0].src).toBe('https://demo.supabase.co/audio-v1');
    } finally {
      global.Audio = originalAudio;
    }
  });
});
