import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { GuestQuizPage } from './GuestQuizPage';

const quizId = '11111111-1111-4111-8111-111111111111';

const mocks = vi.hoisted(() => ({
  quiz: null as Record<string, unknown> | null,
  quizError: null as Error | null,
  questions: [] as Record<string, unknown>[],
  write: vi.fn(),
}));

vi.mock('@/components/SitePageNavigation', () => ({
  SitePageNavigation: () => null,
}));
vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({
        eq: () =>
          table === 'quizzes'
            ? {
                eq: () => ({
                  maybeSingle: () =>
                    Promise.resolve({
                      data: mocks.quiz,
                      error: mocks.quizError,
                    }),
                }),
              }
            : {
                order: () =>
                  Promise.resolve({ data: mocks.questions, error: null }),
              },
      }),
      insert: mocks.write,
      update: mocks.write,
      upsert: mocks.write,
    }),
    rpc: mocks.write,
  },
}));

const question = (no: number) => ({
  id: `q${no}`,
  quiz_id: quizId,
  question: `${no}. soru metni`,
  options: ['bir', 'iki', 'üç', 'dört'],
  correct_index: 1,
  question_order: no,
  explanation: `${no}. çözüm`,
  created_at: '',
});

const pick = (name: string) =>
  fireEvent.click(screen.getByRole('radio', { name: new RegExp(name) }));
const next = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Sonraki soru' }));

describe('GuestQuizPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.quiz = { id: quizId, title: 'Deneme testi', grade: 6 };
    mocks.quizError = null;
    mocks.questions = [question(1), question(2), question(3)];
  });

  it('doğru, yanlış ve boşu sayar, yalnız yanlış ve boşun çözümünü gösterir, hiçbir şey yazmaz', async () => {
    render(<GuestQuizPage quizId={quizId} />);
    await screen.findByText('1. soru metni');
    // Kaydedilmeyeceği testi çözmeden önce bilinmeli.
    expect(screen.getByRole('link', { name: 'giriş yap' })).toHaveAttribute(
      'href',
      `/testler?quizId=${quizId}`,
    );

    pick('iki');
    next();
    pick('üç');
    next();
    fireEvent.click(screen.getByRole('button', { name: 'Testi bitir' }));

    const summary = screen.getByRole('list', { name: 'Sonuç özeti' });
    expect(summary).toHaveTextContent('1 doğru');
    expect(summary).toHaveTextContent('1 yanlış');
    expect(summary).toHaveTextContent('1 boş');
    expect(screen.queryByText('1. çözüm')).not.toBeInTheDocument();
    const review = screen.getByRole('list', { name: 'Yanlış ve boş sorular' });
    expect(within(review).getByText('2. çözüm')).toBeInTheDocument();
    expect(within(review).getByText('3. çözüm')).toBeInTheDocument();
    expect(review).toHaveTextContent('Senin cevabın: C) üç');
    expect(review).toHaveTextContent('Senin cevabın: Boş');
    expect(review).toHaveTextContent('Doğru cevap: B) iki');
    expect(mocks.write).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'giriş yap' })).toHaveAttribute(
      'href',
      `/testler?quizId=${quizId}`,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Yeniden çöz' }));
    expect(screen.getByText('1. soru metni')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /iki/ })).not.toBeChecked();
  });

  it('geri dönünce seçimi korur ve işaret kaldırılabilir', async () => {
    render(<GuestQuizPage quizId={quizId} />);
    await screen.findByText('1. soru metni');
    pick('üç');
    next();
    fireEvent.click(screen.getByRole('button', { name: 'Önceki soru' }));
    expect(screen.getByRole('radio', { name: /üç/ })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Boş bırak' }));
    expect(screen.getByRole('radio', { name: /üç/ })).not.toBeChecked();
  });

  it('pasif ya da olmayan testte soru göstermez', async () => {
    mocks.quiz = null;
    render(<GuestQuizPage quizId={quizId} />);
    expect(await screen.findByText('Bu test bulunamadı.')).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Ana sayfaya dön' }),
    ).toHaveAttribute('href', '/');
  });

  it('geçersiz kimlikte veritabanına gitmeden bulunamadı der', async () => {
    render(<GuestQuizPage quizId="abc" />);
    expect(await screen.findByText('Bu test bulunamadı.')).toBeInTheDocument();
  });

  it('sorusu olmayan testi açıkça bildirir', async () => {
    mocks.questions = [];
    render(<GuestQuizPage quizId={quizId} />);
    expect(
      await screen.findByText('Bu teste henüz soru eklenmemiş.'),
    ).toBeInTheDocument();
  });

  it('yükleme hatasında yeniden deneme sunar', async () => {
    mocks.quizError = new Error('ağ');
    render(<GuestQuizPage quizId={quizId} />);
    await screen.findByText('Test yüklenemedi.');
    mocks.quizError = null;
    fireEvent.click(screen.getByRole('button', { name: 'Yeniden dene' }));
    expect(await screen.findByText('1. soru metni')).toBeInTheDocument();
  });
});
