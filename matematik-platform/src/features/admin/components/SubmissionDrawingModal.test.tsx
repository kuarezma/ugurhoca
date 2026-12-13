import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SubmissionDrawingModal } from './SubmissionDrawingModal';
import { clearPrivateFileUrlCache } from '@/lib/storage/private-files';
import { supabase } from '@/lib/supabase/client';

const showToast = vi.fn();

vi.mock('@/components/Toast', () => ({
  useToast: () => ({ showToast }),
}));

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: vi.fn(),
    storage: {
      from: vi.fn(),
    },
  },
}));

describe('SubmissionDrawingModal', () => {
  const originalImage = global.Image;
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  const originalToBlob = HTMLCanvasElement.prototype.toBlob;

  beforeEach(() => {
    vi.clearAllMocks();
    clearPrivateFileUrlCache();

    class MockImage {
      width = 400;
      height = 300;
      crossOrigin = '';
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    }
    global.Image = MockImage as unknown as typeof Image;

    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      beginPath: vi.fn(),
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      lineCap: 'round',
      lineJoin: 'round',
      lineTo: vi.fn(),
      lineWidth: 3,
      moveTo: vi.fn(),
      stroke: vi.fn(),
      strokeStyle: '#ef4444',
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    HTMLCanvasElement.prototype.toBlob = vi.fn((callback: BlobCallback) => {
      callback(new Blob(['png'], { type: 'image/png' }));
    }) as unknown as typeof HTMLCanvasElement.prototype.toBlob;
  });

  afterEach(() => {
    global.Image = originalImage;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    HTMLCanvasElement.prototype.toBlob = originalToBlob;
  });

  const drawStroke = (container: HTMLElement) => {
    const canvas = container.querySelector('canvas')!;
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      bottom: 300,
      height: 300,
      left: 0,
      right: 400,
      toJSON: () => ({}),
      top: 0,
      width: 400,
      x: 0,
      y: 0,
    });
    fireEvent.mouseDown(canvas, { clientX: 10, clientY: 10 });
    fireEvent.mouseMove(canvas, { clientX: 50, clientY: 50 });
    fireEvent.mouseUp(canvas);
  };

  it('saves annotation path (not public URL) on success and loads via signed URL', async () => {
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: 'https://demo.supabase.co/signed/sub.png' },
      error: null,
    });
    const upload = vi.fn().mockResolvedValue({ error: null });
    const eq = vi.fn().mockResolvedValue({ error: null });
    const update = vi.fn().mockReturnValue({ eq });

    vi.mocked(supabase.storage.from).mockReturnValue({
      createSignedUrl,
      upload,
    } as never);
    vi.mocked(supabase.from).mockReturnValue({ update } as never);

    const onClose = vi.fn();
    const onSaveFeedback = vi.fn();

    const { container } = render(
      <SubmissionDrawingModal
        isOpen
        onClose={onClose}
        imageUrl="student-1/odev_123.png"
        submissionId="sub-42"
        studentName="Test Öğrenci"
        onSaveFeedback={onSaveFeedback}
      />,
    );

    await waitFor(() => {
      expect(createSignedUrl).toHaveBeenCalledWith(
        'student-1/odev_123.png',
        600,
      );
      expect(container.querySelector('canvas')).not.toBeNull();
    });

    drawStroke(container);

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: /Değerlendirmeyi Tamamla/i }),
      );
    });

    expect(upload).toHaveBeenCalledWith(
      expect.stringMatching(/^annotations\/sub-42_\d+\.png$/),
      expect.any(Blob),
      expect.objectContaining({ contentType: 'image/png', upsert: true }),
    );
    const savedPath = upload.mock.calls[0][0] as string;
    expect(update).toHaveBeenCalledWith({ annotated_feedback_url: savedPath });
    expect(eq).toHaveBeenCalledWith('id', 'sub-42');
    expect(showToast).toHaveBeenCalledWith(
      'success',
      expect.stringContaining('kaydedildi'),
    );
    expect(onSaveFeedback).toHaveBeenCalledWith(expect.any(String), savedPath);
    expect(onClose).toHaveBeenCalled();
  });

  it('does NOT claim saved and stays open when storage upload fails', async () => {
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: 'https://demo.supabase.co/signed/sub.png' },
      error: null,
    });
    const upload = vi.fn().mockResolvedValue({
      error: { message: 'Depolama yetki hatası' },
    });

    vi.mocked(supabase.storage.from).mockReturnValue({
      createSignedUrl,
      upload,
    } as never);

    const onClose = vi.fn();
    const onSaveFeedback = vi.fn();

    const { container } = render(
      <SubmissionDrawingModal
        isOpen
        onClose={onClose}
        imageUrl="student-1/odev_123.png"
        submissionId="sub-42"
        onSaveFeedback={onSaveFeedback}
      />,
    );

    await waitFor(() => {
      expect(createSignedUrl).toHaveBeenCalled();
      expect(container.querySelector('canvas')).not.toBeNull();
    });
    // MockImage onload (setTimeout 0) tamamlansın
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    drawStroke(container);

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: /Değerlendirmeyi Tamamla/i }),
      );
    });

    expect(showToast).toHaveBeenCalledWith(
      'error',
      expect.stringContaining('kaydedilemedi'),
    );
    expect(showToast).not.toHaveBeenCalledWith('success', expect.anything());
    expect(onSaveFeedback).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('deletes uploaded PNG, keeps drawing on screen, and stays open when DB update fails', async () => {
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: 'https://demo.supabase.co/signed/sub.png' },
      error: null,
    });
    const upload = vi.fn().mockResolvedValue({ error: null });
    const remove = vi.fn().mockResolvedValue({ error: null });
    const eq = vi.fn().mockResolvedValue({
      error: { message: 'Veritabanı yazma hatası' },
    });
    const update = vi.fn().mockReturnValue({ eq });

    vi.mocked(supabase.storage.from).mockReturnValue({
      createSignedUrl,
      remove,
      upload,
    } as never);
    vi.mocked(supabase.from).mockReturnValue({ update } as never);

    const onClose = vi.fn();
    const onSaveFeedback = vi.fn();

    const { container } = render(
      <SubmissionDrawingModal
        isOpen
        onClose={onClose}
        imageUrl="student-1/odev_123.png"
        submissionId="sub-42"
        onSaveFeedback={onSaveFeedback}
      />,
    );

    await waitFor(() => {
      expect(createSignedUrl).toHaveBeenCalled();
      expect(container.querySelector('canvas')).not.toBeNull();
    });
    // MockImage onload (setTimeout 0) tamamlansın
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    drawStroke(container);
    expect(
      screen.getByText(/Görsel üzerine notlar çizildi/),
    ).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: /Değerlendirmeyi Tamamla/i }),
      );
    });

    const uploadedPath = upload.mock.calls[0][0] as string;
    expect(remove).toHaveBeenCalledWith([uploadedPath]);
    expect(showToast).toHaveBeenCalledWith(
      'error',
      expect.stringContaining('kaydedilemedi'),
    );
    expect(showToast).not.toHaveBeenCalledWith('success', expect.anything());
    expect(onSaveFeedback).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    // Çizim durumu ekranda korunur
    expect(
      screen.getByText(/Görsel üzerine notlar çizildi/),
    ).toBeInTheDocument();
  });

  it('does not claim saved when completing without drawing', async () => {
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: 'https://demo.supabase.co/signed/sub.png' },
      error: null,
    });
    const upload = vi.fn();
    vi.mocked(supabase.storage.from).mockReturnValue({
      createSignedUrl,
      upload,
    } as never);

    const onClose = vi.fn();
    const onSaveFeedback = vi.fn();

    const { container } = render(
      <SubmissionDrawingModal
        isOpen
        onClose={onClose}
        imageUrl="student-1/odev_no_draw.png"
        submissionId="sub-99"
        onSaveFeedback={onSaveFeedback}
      />,
    );

    await waitFor(() => {
      expect(container.querySelector('canvas')).not.toBeNull();
    });

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: /Değerlendirmeyi Tamamla/i }),
      );
    });

    expect(upload).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      'info',
      'Çizim eklenmeden inceleme tamamlandı.',
    );
    expect(showToast).not.toHaveBeenCalledWith('success', expect.anything());
    expect(onSaveFeedback).toHaveBeenCalledWith('Ödev incelendi.', undefined);
    expect(onClose).toHaveBeenCalled();
  });

  it('preserves canvas drawing and hasDrawn when the signed URL refreshes', async () => {
    vi.useFakeTimers();
    let signCall = 0;
    const createSignedUrls = vi
      .fn()
      .mockImplementation(async (paths: string[]) => {
        signCall += 1;
        return {
          data: paths.map((p) => ({
            error: null,
            path: p,
            signedUrl: `https://demo.supabase.co/signed/sub-v${signCall}.png`,
          })),
          error: null,
        };
      });

    vi.mocked(supabase.storage.from).mockReturnValue({
      createSignedUrls,
    } as never);

    const drawImage = vi.fn();
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      beginPath: vi.fn(),
      clearRect: vi.fn(),
      drawImage,
      lineCap: 'round',
      lineJoin: 'round',
      lineTo: vi.fn(),
      lineWidth: 3,
      moveTo: vi.fn(),
      stroke: vi.fn(),
      strokeStyle: '#ef4444',
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    try {
      const { container } = render(
        <SubmissionDrawingModal
          isOpen
          onClose={vi.fn()}
          imageUrl="student-1/odev_long_session.png"
          submissionId="sub-long"
        />,
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(0);
      });
      await act(async () => {
        await vi.advanceTimersByTimeAsync(50);
      });

      expect(drawImage).toHaveBeenCalledTimes(1);

      drawStroke(container);
      expect(
        screen.getByText(/Görsel üzerine notlar çizildi/),
      ).toBeInTheDocument();

      // 9+ dakika sonra imzalı URL yenilenir
      await act(async () => {
        await vi.advanceTimersByTimeAsync(560_000);
      });

      expect(createSignedUrls).toHaveBeenCalledTimes(2);
      // Kanvas yeniden kurulmadı, çizim ve hasDrawn korundu
      expect(drawImage).toHaveBeenCalledTimes(1);
      expect(
        screen.getByText(/Görsel üzerine notlar çizildi/),
      ).toBeInTheDocument();
    } finally {
      vi.clearAllTimers();
      vi.useRealTimers();
    }
  });
});
