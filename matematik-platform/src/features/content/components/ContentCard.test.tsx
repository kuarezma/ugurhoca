import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ContentCard } from './ContentCard';
import { ToastProvider } from '@/components/Toast';
import type { ContentDocument } from '@/types';

const mockContent: ContentDocument = {
  id: 'doc-123',
  title: '5. Sınıf Doğal Sayılar ve İşlemler Yaprak Test',
  description: 'Temel kavramlar ve yeni nesil sorular',
  grade: [5],
  type: 'yaprak-test',
  file_url: 'https://example.com/test.pdf',
  solution_url: 'https://example.com/solution.pdf',
  created_at: '2026-05-25T10:00:00Z',
  views: 42,
  likes: 12,
  downloads: 8,
  comments_count: 3,
  isNew: true,
  author: 'Uğur Hoca',
};

const renderCard = (ui: React.ReactElement) =>
  render(ui, { wrapper: ToastProvider });

describe('ContentCard', () => {
  it.each(['grid', 'list'] as const)(
    'uses a local cover and keeps preview available on mobile in %s view',
    (viewMode) => {
      const content = {
        ...mockContent,
        file_url: 'https://drive.google.com/file/d/public-test-id/view',
      };
      const onPreview = vi.fn();

      renderCard(
        <ContentCard
          content={content}
          index={0}
          viewMode={viewMode}
          isFavorite={false}
          isLiked={false}
          onPreview={onPreview}
          onDownload={vi.fn()}
          onToggleFavorite={vi.fn()}
          onToggleLike={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
          onOpenComments={vi.fn()}
          user={null}
        />,
      );

      expect(
        screen.getByLabelText(`${content.title} akademik föy kapağı`),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('img', { name: content.title }),
      ).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Önizle/i }));
      expect(onPreview).toHaveBeenCalledWith(content);
    },
  );

  it('keeps the Drive thumbnail on desktop', () => {
    const originalMatchMedia = window.matchMedia.bind(window);
    const matchMedia = vi
      .spyOn(window, 'matchMedia')
      .mockImplementation((query) => ({
        ...originalMatchMedia(query),
        matches: query === '(min-width: 640px)',
      }));
    const content = {
      ...mockContent,
      file_url: 'https://drive.google.com/file/d/public-test-id/view',
    };

    try {
      renderCard(
        <ContentCard
          content={content}
          index={0}
          viewMode="grid"
          isFavorite={false}
          isLiked={false}
          onPreview={vi.fn()}
          onDownload={vi.fn()}
          onToggleFavorite={vi.fn()}
          onToggleLike={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
          onOpenComments={vi.fn()}
          user={null}
        />,
      );

      expect(screen.getByRole('img', { name: content.title })).toHaveAttribute(
        'src',
        'https://drive.google.com/thumbnail?id=public-test-id&sz=w400',
      );
    } finally {
      matchMedia.mockRestore();
    }
  });

  it('renders grid view correctly with title, metadata, stats, and action buttons', () => {
    const onPreview = vi.fn();
    const onDownload = vi.fn();
    const onToggleFavorite = vi.fn();
    const onToggleLike = vi.fn();
    const onToggleCompleted = vi.fn();
    const onDelete = vi.fn();
    const onEdit = vi.fn();
    const onOpenComments = vi.fn();

    renderCard(
      <ContentCard
        content={mockContent}
        index={0}
        viewMode="grid"
        isFavorite={false}
        isLiked={false}
        isCompleted={false}
        onPreview={onPreview}
        onDownload={onDownload}
        onToggleFavorite={onToggleFavorite}
        onToggleLike={onToggleLike}
        onToggleCompleted={onToggleCompleted}
        onDelete={onDelete}
        onEdit={onEdit}
        onOpenComments={onOpenComments}
        user={null}
      />,
    );

    // Title and description
    expect(
      screen.getByText('5. Sınıf Doğal Sayılar ve İşlemler Yaprak Test'),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('Temel kavramlar ve yeni nesil sorular')[0],
    ).toBeInTheDocument();

    // Badges
    expect(screen.getByText('Yeni')).toBeInTheDocument();
    expect(screen.getByText('ÇÖZÜMLÜ')).toBeInTheDocument();
    expect(screen.getAllByText('5. Sınıf')[0]).toBeInTheDocument();

    // SEO link on title
    expect(
      screen.getByRole('link', {
        name: '5. Sınıf Doğal Sayılar ve İşlemler Yaprak Test',
      }),
    ).toHaveAttribute(
      'href',
      '/icerikler/5-sinif-dogal-sayilar-ve-islemler-yaprak-test--doc-123',
    );

    // Primary Actions
    const previewBtn = screen.getByRole('button', { name: /Önizle/i });
    fireEvent.click(previewBtn);
    expect(onPreview).toHaveBeenCalledWith(mockContent);

    const downloadBtn = screen.getByRole('button', { name: /İndir/i });
    fireEvent.click(downloadBtn);
    expect(onDownload).toHaveBeenCalledWith(mockContent);

    // Utility actions
    const favBtn = screen.getByTitle('Favori');
    fireEvent.click(favBtn);
    expect(onToggleFavorite).toHaveBeenCalledWith('doc-123');

    const completeBtn = screen.getByTitle('Çözüldü olarak işaretle');
    fireEvent.click(completeBtn);
    expect(onToggleCompleted).toHaveBeenCalledWith(mockContent);

    const likeBtn = screen.getByTitle('Beğen');
    fireEvent.click(likeBtn);
    expect(onToggleLike).toHaveBeenCalledWith(mockContent);

    // Admin buttons should not exist for non-admin
    expect(screen.queryByTitle('Düzenle')).not.toBeInTheDocument();
    expect(screen.queryByTitle('Sil')).not.toBeInTheDocument();
  });

  it('renders admin buttons when user is admin', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    renderCard(
      <ContentCard
        content={mockContent}
        index={0}
        viewMode="grid"
        isFavorite={true}
        isLiked={true}
        isCompleted={true}
        onPreview={vi.fn()}
        onDownload={vi.fn()}
        onToggleFavorite={vi.fn()}
        onToggleLike={vi.fn()}
        onDelete={onDelete}
        onEdit={onEdit}
        onOpenComments={vi.fn()}
        user={{
          id: 'admin-1',
          email: 'admin@example.com',
          name: 'Admin',
          grade: 8,
          isAdmin: true,
        }}
      />,
    );

    const editBtn = screen.getByTitle('Düzenle');
    fireEvent.click(editBtn);
    expect(onEdit).toHaveBeenCalledWith(mockContent);

    const deleteBtn = screen.getByTitle('Sil');
    fireEvent.click(deleteBtn);
    expect(onDelete).toHaveBeenCalledWith(mockContent);
  });

  it('renders list view without crashing', () => {
    renderCard(
      <ContentCard
        content={mockContent}
        index={0}
        viewMode="list"
        isFavorite={false}
        isLiked={false}
        isCompleted={true}
        onPreview={vi.fn()}
        onDownload={vi.fn()}
        onToggleFavorite={vi.fn()}
        onToggleLike={vi.fn()}
        onDelete={vi.fn()}
        onEdit={vi.fn()}
        onOpenComments={vi.fn()}
        user={null}
      />,
    );

    expect(
      screen.getByText('5. Sınıf Doğal Sayılar ve İşlemler Yaprak Test'),
    ).toBeInTheDocument();
    expect(screen.getByText('Çözüldü')).toBeInTheDocument();
  });
});
