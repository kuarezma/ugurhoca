import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QuizCatalog } from './QuizCatalog';
import type { AppUser } from '@/types';

const studentUser: AppUser = {
  id: 'student-1',
  name: 'Öğrenci',
  email: 'student@example.test',
  grade: 6,
};

const adminUser: AppUser = {
  id: 'admin-1',
  name: 'Uğur Hoca',
  email: 'admin@example.test',
  grade: 8,
  isAdmin: true,
};

const baseProps = {
  error: null,
  setIsPacingStrategyModalOpen: vi.fn(),
  setIsLeagueModalOpen: vi.fn(),
  setIsMistakeNotebookOpen: vi.fn(),
  setIsOfflinePackageModalOpen: vi.fn(),
  activeDraft: null,
  handleResumeDraft: vi.fn(async () => {}),
  handleDiscardDraft: vi.fn(),
  pendingMistakesCount: 0,
  handleStartAdaptiveQuiz: vi.fn(),
  loading: false,
  visibleQuizzes: [],
  startQuiz: vi.fn(async () => {}),
  handleOpenWorksheetPreview: vi.fn(async () => {}),
};

describe('QuizCatalog empty & error states', () => {
  it('site genelinde etkin test sayısı doğrulanmış 0 iken hazırlanıyor mesajı ve yaprak test bağlantısı gösterir', () => {
    const { rerender } = render(
      <QuizCatalog {...baseProps} user={studentUser} siteActiveQuizCount={0} />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      '6. sınıf için aktif test yok',
    );
    expect(screen.getByRole('status')).toHaveTextContent(/hazırlanıyor/i);
    expect(
      screen.getByRole('link', { name: /Yaprak testlere git/i }),
    ).toHaveAttribute('href', '/icerikler?type=yaprak-test');

    rerender(
      <QuizCatalog {...baseProps} user={adminUser} siteActiveQuizCount={0} />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'Henüz aktif test bulunamadı',
    );
    expect(
      screen.getByRole('link', { name: /Yaprak testlere git/i }),
    ).toHaveAttribute('href', '/icerikler?type=yaprak-test');
  });

  it('başka sınıfta etkin test varken "Bu sınıf için henüz test yok" gösterir ve hazırlanıyor/yakında demez', () => {
    render(
      <QuizCatalog {...baseProps} user={studentUser} siteActiveQuizCount={3} />,
    );

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Bu sınıf için henüz test yok');
    expect(status.textContent).not.toMatch(/yakında|hazırlanıyor/i);
    expect(
      screen.getByRole('link', { name: /Yaprak testlere git/i }),
    ).toHaveAttribute('href', '/icerikler?type=yaprak-test');
  });

  it('sorgu hatasında hata uyarısı ile yeniden dene düğmesini gösterir ve boş katalog durumu basmaz', () => {
    const onRetry = vi.fn();
    render(
      <QuizCatalog
        {...baseProps}
        user={studentUser}
        siteActiveQuizCount={0}
        error="Testler yüklenemedi. Lütfen sayfayı yenileyin."
        onRetry={onRetry}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Testler yüklenemedi. Lütfen sayfayı yenileyin.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Yeniden dene' }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
