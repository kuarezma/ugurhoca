import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ContentPreviewModal from './ContentPreviewModal';
import { ToastProvider } from '@/components/Toast';
import type { ContentDocument } from '@/types';

const mockDoc: ContentDocument = {
  id: 'test-doc-123',
  title: '5. Sınıf Doğal Sayılar Testi',
  description: 'Doğal sayılar yaprak test',
  type: 'yaprak-test',
  grade: [5],
  file_url: 'https://example.com/test.pdf',
  views: 12,
  downloads: 3,
  likes: 5,
};

const renderModal = (ui: React.ReactElement) =>
  render(ui, { wrapper: ToastProvider });

describe('ContentPreviewModal', () => {
  it('renders title and closes when close button is clicked', () => {
    const onClose = vi.fn();
    const onDownload = vi.fn();
    const onToggleAnswerKey = vi.fn();
    const onToggleCompleted = vi.fn();

    renderModal(
      <ContentPreviewModal
        isCompleted={false}
        onClose={onClose}
        onDownload={onDownload}
        onToggleAnswerKey={onToggleAnswerKey}
        onToggleCompleted={onToggleCompleted}
        previewDoc={mockDoc}
        showAnswerKey={false}
      />,
    );

    expect(
      screen.getByText('5. Sınıf Doğal Sayılar Testi'),
    ).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: 'Kapat' });
    expect(closeBtn).toBeInTheDocument();

    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('triggers onClose when backdrop is clicked', () => {
    const onClose = vi.fn();

    const { container } = renderModal(
      <ContentPreviewModal
        isCompleted={false}
        onClose={onClose}
        onDownload={vi.fn()}
        onToggleAnswerKey={vi.fn()}
        onToggleCompleted={vi.fn()}
        previewDoc={mockDoc}
        showAnswerKey={false}
      />,
    );

    const backdrop = container.firstChild as HTMLElement;
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not trigger onClose when dialog body is clicked', () => {
    const onClose = vi.fn();

    renderModal(
      <ContentPreviewModal
        isCompleted={false}
        onClose={onClose}
        onDownload={vi.fn()}
        onToggleAnswerKey={vi.fn()}
        onToggleCompleted={vi.fn()}
        previewDoc={mockDoc}
        showAnswerKey={false}
      />,
    );

    const dialog = screen.getByRole('dialog');
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('opens the document workspace and keeps the preview open on Escape', async () => {
    const onClose = vi.fn();
    renderModal(
      <ContentPreviewModal
        isCompleted={false}
        onClose={onClose}
        onDownload={vi.fn()}
        onToggleAnswerKey={vi.fn()}
        onToggleCompleted={vi.fn()}
        previewDoc={mockDoc}
        showAnswerKey={false}
      />,
    );

    const scratchpadBtn = screen.getByRole('button', {
      name: /İşlem Tahtası/i,
    });
    expect(scratchpadBtn).toBeInTheDocument();
    fireEvent.click(scratchpadBtn);
    expect(
      await screen.findByTitle(`${mockDoc.title} — PDF önizleme`),
    ).toHaveAttribute('src', mockDoc.file_url);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    expect(
      screen.queryByTitle(`${mockDoc.title} — PDF önizleme`),
    ).not.toBeInTheDocument();
  });

  it('embeds trusted local or Supabase PDFs without sandbox and falls back cleanly for external PDFs', () => {
    const { rerender } = renderModal(
      <ContentPreviewModal
        isCompleted={false}
        onClose={vi.fn()}
        onDownload={vi.fn()}
        onToggleAnswerKey={vi.fn()}
        onToggleCompleted={vi.fn()}
        previewDoc={{
          ...mockDoc,
          file_url:
            'https://eqyaltiyuxfnvbpkyhuz.supabase.co/storage/v1/object/public/documents/test.pdf',
        }}
        showAnswerKey={false}
      />,
    );

    const frame = screen.getByTitle(mockDoc.title);
    expect(frame.tagName).toBe('IFRAME');
    expect(frame).not.toHaveAttribute('sandbox');

    rerender(
      <ContentPreviewModal
        isCompleted={false}
        onClose={vi.fn()}
        onDownload={vi.fn()}
        onToggleAnswerKey={vi.fn()}
        onToggleCompleted={vi.fn()}
        previewDoc={{
          ...mockDoc,
          file_url: 'https://dersmatematik.net/harici-yazili.pdf',
        }}
        showAnswerKey={false}
      />,
    );

    expect(screen.queryByTitle(mockDoc.title)).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Yeni Sekmede Görüntüle/i }),
    ).toHaveAttribute('href', 'https://dersmatematik.net/harici-yazili.pdf');
  });

  it('plays a self-hosted video without autoplay and hides file-only actions', () => {
    renderModal(
      <ContentPreviewModal
        isCompleted={false}
        onClose={vi.fn()}
        onDownload={vi.fn()}
        onToggleAnswerKey={vi.fn()}
        onToggleCompleted={vi.fn()}
        previewDoc={{
          ...mockDoc,
          title: 'Benek Soruyor',
          type: 'ders-videolari',
          file_url: null,
          video_url: 'https://www.ugurhoca.com/videolar/benek-kesir-turta.mp4',
        }}
        showAnswerKey={false}
      />,
    );

    const video = screen.getByLabelText('Benek Soruyor', { selector: 'video' });
    expect(video).toHaveAttribute('src', '/videolar/benek-kesir-turta.mp4');
    expect(video).toHaveAttribute('poster', '/videolar/benek-kesir-turta.webp');
    expect(video).toHaveAttribute('controls');
    expect(video).not.toHaveAttribute('autoplay');
    expect(document.querySelector('iframe')).toBeNull();
    expect(screen.queryByRole('button', { name: 'İndir' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Yazdır' })).toBeNull();
  });

  it('keeps YouTube lessons in the YouTube player', () => {
    renderModal(
      <ContentPreviewModal
        isCompleted={false}
        onClose={vi.fn()}
        onDownload={vi.fn()}
        onToggleAnswerKey={vi.fn()}
        onToggleCompleted={vi.fn()}
        previewDoc={{
          ...mockDoc,
          type: 'ders-videolari',
          file_url: null,
          video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        }}
        showAnswerKey={false}
      />,
    );

    expect(screen.getByTitle(mockDoc.title)).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/dQw4w9WgXcQ',
    );
    expect(document.querySelector('video')).toBeNull();
  });
});
