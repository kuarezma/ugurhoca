import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { supabase } from '@/lib/supabase/client';
import QuizMostMissedPanel from './QuizMostMissedPanel';

vi.mock('@/lib/supabase/client', () => ({ supabase: { from: vi.fn() } }));
vi.mock('@/lib/auth-client', () => ({
  getClientSession: vi.fn().mockResolvedValue({ user: { id: 'yonetici' } }),
}));

const questions = [1, 2].map((no) => ({
  id: `q${no}`,
  question: `${no}. soru metni`,
  correct_index: 1,
  question_order: no,
}));

const rows = (count: number, answers: (i: number) => object, offset = 0) =>
  Array.from({ length: count }, (_, i) => ({
    user_id: `gizli-kimlik-${i + offset}`,
    answers: answers(i),
    total_questions: 2,
    completed_at: '2026-12-28T10:00:00Z',
  }));

const range = vi.fn();
const select = vi.fn();
let questionRows: object[] = questions;

function mockResults(...pages: { data: unknown; error: unknown }[]) {
  range.mockReset();
  pages.forEach((page) => range.mockResolvedValueOnce(page));
  vi.mocked(supabase.from).mockImplementation((table: string) => {
    const query = {
      select: (columns: string) => {
        select(table, columns);
        return query;
      },
      eq: () => query,
      order: () =>
        table === 'quiz_questions'
          ? Promise.resolve({ data: questionRows, error: null })
          : ordered,
    };
    const ordered = { order: () => ({ range }) };
    return query as never;
  });
}

const ok = (data: unknown) => ({ data, error: null });
const note =
  'Yalnız giriş yapan öğrencilerin ilk denemesi. Misafirler dahil değil.';

describe('QuizMostMissedPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    questionRows = questions;
  });

  it('yöneticinin kendi denemesini saymaz', async () => {
    const own = { ...rows(1, () => ({ q1: 0 }))[0], user_id: 'yonetici' };
    mockResults(ok([own, ...rows(1, () => ({ q1: 1, q2: 1 }))]));
    render(<QuizMostMissedPanel quizId="quiz-1" />);

    expect(await screen.findByText('1 öğrenci')).toBeInTheDocument();
  });

  it('çoktan seçmeli soru yoksa bunu söyler', async () => {
    questionRows = questions.map((q) => ({ ...q, question_type: 'drawing' }));
    mockResults(ok(rows(1, () => ({}))));
    render(<QuizMostMissedPanel quizId="quiz-1" />);

    expect(
      await screen.findByText('Bu testte sayılacak çoktan seçmeli soru yok.'),
    ).toBeInTheDocument();
  });

  it('5 öğrenciden azsa yüzde yerine sayı yazar, kimlik göstermez', async () => {
    mockResults(ok(rows(3, (i) => (i < 2 ? { q2: 0 } : { q1: 1, q2: 1 }))));
    const { container } = render(<QuizMostMissedPanel quizId="quiz-1" />);

    expect(
      await screen.findByText("Yanlış: 3 öğrenciden 2'si"),
    ).toBeInTheDocument();
    expect(screen.getByText("Boş: 3 öğrenciden 2'si")).toBeInTheDocument();
    expect(container).not.toHaveTextContent('%');
    expect(container).not.toHaveTextContent('gizli-kimlik');
    expect(screen.getByText(note)).toBeInTheDocument();
    expect(select).toHaveBeenCalledWith(
      'quiz_results',
      'user_id,answers,total_questions,completed_at',
    );
  });

  it('5 öğrenciden itibaren yüzde yazar', async () => {
    mockResults(ok(rows(5, (i) => ({ q1: i < 2 ? 0 : 1, q2: 1 }))));
    render(<QuizMostMissedPanel quizId="quiz-1" />);

    expect(
      await screen.findByText('Yanlış: %40 (2 öğrenci)'),
    ).toBeInTheDocument();
    expect(screen.getByText('5 öğrenci')).toBeInTheDocument();
  });

  it('kayıt yoksa bunu söyler', async () => {
    mockResults(ok([]));
    render(<QuizMostMissedPanel quizId="quiz-1" />);

    expect(
      await screen.findByText(
        'Bu testi henüz giriş yapan bir öğrenci baştan sona çözmedi.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(note)).toBeInTheDocument();
  });

  it('eski biçim yüzünden sayılmayanları bildirir', async () => {
    mockResults(ok(rows(1, () => ({ '0': 1 }))));
    render(<QuizMostMissedPanel quizId="quiz-1" />);

    expect(
      await screen.findByText('1 öğrencinin kaydı eski biçimde; sayılmadı.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/henüz giriş yapan/)).not.toBeInTheDocument();
  });

  it('kayıt sınırını aşınca sonraki sayfayı da alır', async () => {
    const answers = () => ({ q1: 1, q2: 1 });
    mockResults(ok(rows(500, answers)), ok(rows(1, answers, 500)));
    render(<QuizMostMissedPanel quizId="quiz-1" />);

    expect(await screen.findByText('501 öğrenci')).toBeInTheDocument();
    expect(range).toHaveBeenLastCalledWith(500, 999);
  });

  it('yükleme hatasında kısmi sonuç göstermez, yeniden dener', async () => {
    mockResults({ data: null, error: { message: 'x' } }, ok([]));
    render(<QuizMostMissedPanel quizId="quiz-1" />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Sonuçlar yüklenemedi.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Yeniden dene' }));
    expect(
      await screen.findByText(
        'Bu testi henüz giriş yapan bir öğrenci baştan sona çözmedi.',
      ),
    ).toBeInTheDocument();
  });
});
