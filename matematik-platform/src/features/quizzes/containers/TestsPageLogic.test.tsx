import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import TestsPage from './TestsPage';
import {
  getQuizDraft,
  saveQuizDraft,
} from '@/features/quizzes/lib/quizDraftStorage';
import { getDailyGoal } from '@/lib/dailyGoalStorage';
import { getSavedMistakes } from '@/features/quizzes/lib/mistakeStorage';
import type { Quiz, QuizQuestion } from '@/types/quiz';

const mocks = vi.hoisted(() => ({
  insert: vi.fn(),
  showToast: vi.fn(),
  questions: [] as QuizQuestion[],
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/testler',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/components/ThemeProvider', () => ({
  useTheme: () => ({ theme: 'light', toggleTheme: vi.fn() }),
}));
vi.mock('@/components/Toast', () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));
vi.mock('@/features/quizzes/lib/mistakeSync', () => ({
  syncMistakesWithCloud: vi
    .fn()
    .mockResolvedValue({ success: true, count: 0, mistakes: [] }),
}));
vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      getSession: vi
        .fn()
        .mockResolvedValue({ data: { session: null }, error: null }),
    },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          order: () =>
            Promise.resolve({
              data: table === 'quiz_questions' ? mocks.questions : [],
              error: null,
            }),
        }),
      }),
      insert: mocks.insert,
    }),
  },
}));

const quiz: Quiz = {
  id: 'quiz-1',
  title: 'Test',
  description: null,
  grade: 8,
  time_limit: 10,
  difficulty: 'Orta',
  is_active: true,
  created_at: '',
  updated_at: '',
};
const user = {
  id: 'user-a',
  name: 'Öğrenci',
  email: 'student@example.com',
  grade: 8,
  isAdmin: false,
};
const mountResumedQuiz = async (
  timeLeft = 600,
  answers: Record<number, number> = { 0: 0 },
) => {
  saveQuizDraft({
    quizId: quiz.id,
    quizTitle: quiz.title,
    currentQuestion: 1,
    answers,
    flaggedQuestions: [],
    questionTimes: {},
    startTime: Date.now() - 10000,
    timeLeft,
  });
  render(<TestsPage initialQuizzes={[quiz]} initialUser={user} isHydrated />);
  await act(async () => {
    fireEvent.click(
      screen.getByRole('button', { name: 'Kaldığım Yerden Devam Et' }),
    );
  });
  await screen.findByText('İkinci soru', {}, { timeout: 10000 });
};
const finishTwice = () =>
  act(() => {
    // Aynı React turunda iki bitirme olayı: ör. çift tuş/teslim ile süre sonunun çakışması.
    fireEvent.keyDown(window, { key: 'Enter' });
    fireEvent.keyDown(window, { key: 'Enter' });
  });

describe('quiz completion and offline ownership', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mocks.insert.mockResolvedValue({ error: null });
    mocks.questions = [
      {
        id: 'q1',
        quiz_id: quiz.id,
        question: 'İlk soru',
        options: ['1', '2'],
        correct_index: 1,
        question_order: 1,
        explanation: null,
        created_at: '',
      },
      {
        id: 'q2',
        quiz_id: quiz.id,
        question: 'İkinci soru',
        options: ['1', '2'],
        correct_index: 1,
        question_order: 2,
        explanation: null,
        created_at: '',
      },
    ];
  });

  it('Mezun öğrenciye integer 0 hedefli testi gösterir', async () => {
    render(
      <TestsPage
        initialUser={{ ...user, grade: 'Mezun' }}
        initialQuizzes={[{ ...quiz, grade: 0, title: 'Mezun denemesi' }]}
        isHydrated
      />,
    );
    expect(await screen.findByText('Mezun denemesi')).toBeInTheDocument();
  });

  it('counts a completed quiz only once when two finish events arrive together', async () => {
    await mountResumedQuiz();
    finishTwice();
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledTimes(1));
    expect(getDailyGoal(user.id).solved).toBe(2);
  });

  it('adds only answered mistakes to the notebook', async () => {
    await mountResumedQuiz();
    finishTwice();
    await waitFor(() => expect(mocks.insert).toHaveBeenCalled());
    expect(getSavedMistakes(user.id).map((m) => m.question.id)).toEqual(['q1']);
  });

  it('keeps the lock after a failed remote save queues the result locally', async () => {
    mocks.insert.mockResolvedValue({ error: new Error('offline') });
    await mountResumedQuiz();
    finishTwice();
    await waitFor(() =>
      expect(mocks.showToast).toHaveBeenCalledWith(
        'info',
        expect.stringContaining('yerel hafızaya'),
      ),
    );
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(getDailyGoal(user.id).solved).toBe(2);
    expect(
      JSON.parse(
        localStorage.getItem('ugurhoca_pending_quiz_results:user-a') || '[]',
      ),
    ).toHaveLength(1);
    expect(localStorage.getItem('ugurhoca_pending_quiz_results')).toBeNull();
  });

  it('sonucu cevapları soru kimliğiyle kaydeder', async () => {
    await mountResumedQuiz(600, { 0: 0, 1: 1 });
    finishTwice();
    await waitFor(() => expect(mocks.insert).toHaveBeenCalled());
    expect(mocks.insert.mock.calls[0][0][0].answers).toEqual({ q1: 0, q2: 1 });
  });

  it('boş bırakılan ilk soruyu atlayıp bekleyen kayıtta da kimlik kullanır', async () => {
    mocks.insert.mockResolvedValue({ error: new Error('offline') });
    await mountResumedQuiz(600, { 1: 1 });
    finishTwice();
    await waitFor(() => expect(mocks.showToast).toHaveBeenCalled());
    expect(mocks.insert.mock.calls[0][0][0].answers).toEqual({ q2: 1 });
    const [pending] = JSON.parse(
      localStorage.getItem('ugurhoca_pending_quiz_results:user-a') || '[]',
    );
    expect(pending.answers).toEqual({ q2: 1 });
    // Saat bitişte yazılmazsa toplu gönderimde denemeler aynı zamanı alır.
    expect(Date.parse(pending.completed_at)).not.toBeNaN();
  });

  it('does not flush another user’s queued results on reconnect', async () => {
    localStorage.setItem('ugurhoca_user_storage_migrated_v1', 'true');
    localStorage.setItem(
      'ugurhoca_pending_quiz_results:user-a',
      '[{"user_id":"user-a"}]',
    );
    render(
      <TestsPage
        initialQuizzes={[quiz]}
        initialUser={{ ...user, id: 'user-b' }}
        isHydrated
      />,
    );
    await act(async () => {
      fireEvent(window, new Event('online'));
    });
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(
      localStorage.getItem('ugurhoca_pending_quiz_results:user-a'),
    ).not.toBeNull();
  });

  it('flushes only the current user’s results even in a mixed legacy queue', async () => {
    localStorage.setItem(
      'ugurhoca_pending_quiz_results',
      '[{"user_id":"user-a"},{"user_id":"user-b"}]',
    );
    render(<TestsPage initialQuizzes={[quiz]} initialUser={user} isHydrated />);
    await act(async () => {
      fireEvent(window, new Event('online'));
    });
    expect(mocks.insert).toHaveBeenCalledWith([{ user_id: 'user-a' }]);
  });
  it('clears the draft on timeout even if the remote result save fails', async () => {
    mocks.insert.mockResolvedValue({ error: new Error('offline') });
    await mountResumedQuiz(1);
    await screen.findByText('Test Tamamlandı!', {}, { timeout: 3000 });
    await waitFor(() =>
      expect(mocks.showToast).toHaveBeenCalledWith(
        'info',
        expect.stringContaining('yerel hafızaya'),
      ),
    );
    expect(
      localStorage.getItem('ugurhoca_quiz_draft_quiz-1:user-a'),
    ).toBeNull();
    expect(
      localStorage.getItem('ugurhoca_active_draft_quiz_id:user-a'),
    ).toBeNull();
    expect(mocks.insert).toHaveBeenCalledTimes(1);
  });

  it('preserves results added while reconnect is uploading and prevents overlapping flushes', async () => {
    localStorage.setItem('ugurhoca_user_storage_migrated_v1', 'true');
    const key = 'ugurhoca_pending_quiz_results:user-a';
    const first = { user_id: 'user-a', quiz_id: 'old' };
    const added = { user_id: 'user-a', quiz_id: 'new' };
    localStorage.setItem(key, JSON.stringify([first]));
    let resolveInsert!: (value: { error: null }) => void;
    mocks.insert.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveInsert = resolve;
        }),
    );
    render(<TestsPage initialQuizzes={[quiz]} initialUser={user} isHydrated />);
    act(() => {
      fireEvent(window, new Event('online'));
      fireEvent(window, new Event('online'));
    });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    localStorage.setItem(key, JSON.stringify([first, added]));
    await act(async () => {
      resolveInsert({ error: null });
    });
    expect(JSON.parse(localStorage.getItem(key) || '[]')).toEqual([added]);
  });
});

describe('short_answer and open_ended draft persistence, resume, reset, and clearAnswer', () => {
  const writtenQuiz: Quiz = {
    id: 'quiz-written',
    title: 'Yazılı Deneme',
    description: null,
    grade: 8,
    time_limit: 15,
    difficulty: 'Orta',
    is_active: true,
    created_at: '',
    updated_at: '',
  };

  const secondQuiz: Quiz = {
    id: 'quiz-written-2',
    title: 'İkinci Yazılı',
    description: null,
    grade: 8,
    time_limit: 15,
    difficulty: 'Kolay',
    is_active: true,
    created_at: '',
    updated_at: '',
  };

  const writtenQuestions: QuizQuestion[] = [
    {
      id: 'wq1',
      quiz_id: writtenQuiz.id,
      question: '2x = 48 ise x kaçtır?',
      options: [],
      correct_index: 0,
      question_order: 1,
      explanation: null,
      question_type: 'short_answer',
      expected_answer: '24',
      created_at: '',
    },
    {
      id: 'wq2',
      quiz_id: writtenQuiz.id,
      question: 'Çözüm adımlarını yazınız.',
      options: [],
      correct_index: 0,
      question_order: 2,
      explanation: null,
      question_type: 'open_ended',
      rubric: ['Denklemi kurdu', 'Sonucu doğru buldu'],
      created_at: '',
    },
  ];

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mocks.insert.mockResolvedValue({ error: null });
    mocks.questions = writtenQuestions;
  });

  it('persists short_answer text and open_ended text/rubric in user-scoped draft and restores them on resume', async () => {
    const firstRender = render(
      <TestsPage
        initialQuizzes={[writtenQuiz]}
        initialUser={user}
        isHydrated
      />,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Teste Başla' }));
    });
    const shortInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;

    fireEvent.change(shortInput, { target: { value: '24' } });

    await waitFor(() => {
      const saved = getQuizDraft(writtenQuiz.id, user.id);
      expect(saved?.textAnswers).toEqual({ 0: '24' });
    });
    expect(getQuizDraft(writtenQuiz.id, 'user-b')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Sonraki soru/i }));
    const openTextarea = (await screen.findByLabelText(
      /MEB Ortak Yazılı Çözüm Adımların/i,
    )) as HTMLTextAreaElement;

    fireEvent.change(openTextarea, { target: { value: '2x = 48 => x = 24' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Çözüm Anahtarını \/ Rubriği Aç/i }),
    );
    const rubricCheckbox = screen.getByLabelText(
      'Denklemi kurdu',
    ) as HTMLInputElement;
    fireEvent.click(rubricCheckbox);

    await waitFor(() => {
      const saved = getQuizDraft(writtenQuiz.id, user.id);
      expect(saved?.textAnswers).toEqual({
        0: '24',
        1: '2x = 48 => x = 24',
      });
      expect(saved?.rubricEvaluations).toEqual({ 1: [0] });
    });

    firstRender.unmount();

    // Başka kullanıcı bu taslağı göremez
    const otherUserRender = render(
      <TestsPage
        initialQuizzes={[writtenQuiz]}
        initialUser={{ ...user, id: 'user-b' }}
        isHydrated
      />,
    );
    expect(
      screen.queryByText('Yarım Kalan Sınavınız Bulundu'),
    ).not.toBeInTheDocument();
    otherUserRender.unmount();

    // Aynı kullanıcı kaldığı yerden devam eder
    render(
      <TestsPage
        initialQuizzes={[writtenQuiz]}
        initialUser={user}
        isHydrated
      />,
    );
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Kaldığım Yerden Devam Et' }),
      );
    });

    const resumedTextarea = (await screen.findByLabelText(
      /MEB Ortak Yazılı Çözüm Adımların/i,
    )) as HTMLTextAreaElement;
    expect(resumedTextarea.value).toBe('2x = 48 => x = 24');

    fireEvent.click(
      screen.getByRole('button', { name: /Çözüm Anahtarını \/ Rubriği Aç/i }),
    );
    expect(
      (screen.getByLabelText('Denklemi kurdu') as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      (screen.getByLabelText('Sonucu doğru buldu') as HTMLInputElement).checked,
    ).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: /Önceki/i }));
    const resumedInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;
    expect(resumedInput.value).toBe('24');
  });

  it('auto-resumes draft on startQuiz when only textAnswers exist on question 0', async () => {
    saveQuizDraft(
      {
        quizId: writtenQuiz.id,
        quizTitle: writtenQuiz.title,
        currentQuestion: 0,
        answers: {},
        textAnswers: { 0: '3/4' },
        rubricEvaluations: {},
        flaggedQuestions: [],
        questionTimes: {},
        startTime: Date.now() - 5000,
        timeLeft: 600,
      },
      user.id,
    );

    render(
      <TestsPage
        initialQuizzes={[writtenQuiz]}
        initialUser={user}
        isHydrated
      />,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Teste Başla' }));
    });

    const shortInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;
    expect(shortInput.value).toBe('3/4');
    expect(screen.getByText('1/2 Çözüldü')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Sonraki soru/i }),
    ).not.toBeDisabled();
  });

  it('clears stale textAnswers and rubricEvaluations on retake and when starting a new quiz', async () => {
    render(
      <TestsPage
        initialQuizzes={[writtenQuiz, secondQuiz]}
        initialUser={user}
        isHydrated
      />,
    );

    const startButtons = screen.getAllByRole('button', { name: 'Teste Başla' });
    await act(async () => {
      fireEvent.click(startButtons[0]);
    });

    const shortInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;
    fireEvent.change(shortInput, { target: { value: '24' } });
    fireEvent.click(screen.getByRole('button', { name: /Sonraki soru/i }));

    const openTextarea = (await screen.findByLabelText(
      /MEB Ortak Yazılı Çözüm Adımların/i,
    )) as HTMLTextAreaElement;
    fireEvent.change(openTextarea, { target: { value: 'Eski çözüm' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Çözüm Anahtarını \/ Rubriği Aç/i }),
    );
    fireEvent.click(screen.getByLabelText('Denklemi kurdu'));

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Testi bitir/i }));
    });
    await screen.findByText('Test Tamamlandı!', {}, { timeout: 3000 });

    // Tekrar Dene: eski metin ve rubrik kalmamalı
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekrar Dene/i }));
    });

    const retakenInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;
    expect(retakenInput.value).toBe('');
    expect(screen.getByText('0/2 Çözüldü')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Sonraki soru/i }),
    ).toBeDisabled();

    // 2. soruya geçip rubrik ve metnin de temiz olduğunu doğrula
    fireEvent.click(screen.getByRole('button', { name: 'Soru 2' }));
    const retakenTextarea = (await screen.findByLabelText(
      /MEB Ortak Yazılı Çözüm Adımların/i,
    )) as HTMLTextAreaElement;
    expect(retakenTextarea.value).toBe('');
    fireEvent.click(
      screen.getByRole('button', { name: /Çözüm Anahtarını \/ Rubriği Aç/i }),
    );
    expect(
      (screen.getByLabelText('Denklemi kurdu') as HTMLInputElement).checked,
    ).toBe(false);
  });

  it('syncs answered indicators, clearAnswer, and draft when deleting text or unchecking rubric', async () => {
    render(
      <TestsPage
        initialQuizzes={[writtenQuiz]}
        initialUser={user}
        isHydrated
      />,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Teste Başla' }));
    });

    const shortInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;
    const nextButton = screen.getByRole('button', { name: /Sonraki soru/i });

    // Metin yazınca cevaplandı olarak işaretlenir
    fireEvent.change(shortInput, { target: { value: '24' } });
    expect(screen.getByText('1/2 Çözüldü')).toBeInTheDocument();
    expect(nextButton).not.toBeDisabled();
    expect(
      screen.getByText(/Cevabından ne kadar eminsin/i),
    ).toBeInTheDocument();

    // Metin silinince cevaplandı göstergesi, ileri butonu ve taslak temizlenir
    fireEvent.change(shortInput, { target: { value: '   ' } });
    expect(screen.getByText('0/2 Çözüldü')).toBeInTheDocument();
    expect(nextButton).toBeDisabled();
    expect(
      screen.queryByText(/Cevabından ne kadar eminsin/i),
    ).not.toBeInTheDocument();
    await waitFor(() => {
      expect(getQuizDraft(writtenQuiz.id, user.id)).toBeNull();
    });

    // clearAnswer (klavye Delete) metni ve işaret göstergesini birlikte temizler
    fireEvent.change(shortInput, { target: { value: '24' } });
    expect(screen.getByText('1/2 Çözüldü')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Delete' });
    expect(shortInput.value).toBe('');
    expect(screen.getByText('0/2 Çözüldü')).toBeInTheDocument();
    expect(nextButton).toBeDisabled();

    // Açık uçlu soruda metin + rubrik uyumu ve clearAnswer
    fireEvent.click(screen.getByRole('button', { name: 'Soru 2' }));
    const openTextarea = (await screen.findByLabelText(
      /MEB Ortak Yazılı Çözüm Adımların/i,
    )) as HTMLTextAreaElement;
    const finishButton = screen.getByRole('button', { name: /Testi bitir/i });

    fireEvent.change(openTextarea, { target: { value: 'Adım 1' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Çözüm Anahtarını \/ Rubriği Aç/i }),
    );
    const rubricCheckbox = screen.getByLabelText(
      'Denklemi kurdu',
    ) as HTMLInputElement;
    fireEvent.click(rubricCheckbox);
    expect(screen.getByText('1/2 Çözüldü')).toBeInTheDocument();

    // Metni silince rubrik hâlâ seçili olduğundan cevaplandı kalır
    fireEvent.change(openTextarea, { target: { value: '' } });
    expect(screen.getByText('1/2 Çözüldü')).toBeInTheDocument();
    expect(finishButton).not.toBeDisabled();

    // Rubriği de kaldırınca cevaplanmadı durumuna döner
    fireEvent.click(rubricCheckbox);
    expect(screen.getByText('0/2 Çözüldü')).toBeInTheDocument();
    expect(finishButton).toBeDisabled();

    // Rubrik seçiliyken clearAnswer hem rubriği hem göstergeleri temizler
    fireEvent.click(rubricCheckbox);
    expect(rubricCheckbox.checked).toBe(true);
    expect(screen.getByText('1/2 Çözüldü')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Delete' });
    expect(rubricCheckbox.checked).toBe(false);
    expect(screen.getByText('0/2 Çözüldü')).toBeInTheDocument();
    expect(finishButton).toBeDisabled();
  });

  it('clears stale textAnswers and rubricEvaluations when starting mistake retake or another quiz, and supports non-current clearAnswer via optical sheet', async () => {
    render(
      <TestsPage
        initialQuizzes={[writtenQuiz, secondQuiz]}
        initialUser={user}
        isHydrated
      />,
    );

    const startButtons = screen.getAllByRole('button', { name: 'Teste Başla' });
    await act(async () => {
      fireEvent.click(startButtons[0]);
    });

    // Q0: yanlış kısa cevap ('99', beklenen '24')
    const shortInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;
    fireEvent.change(shortInput, { target: { value: '99' } });
    fireEvent.click(screen.getByRole('button', { name: /Sonraki soru/i }));

    // Q1: açık uçlu metin + kısmi rubrik (1/2 -> yanlış)
    const openTextarea = (await screen.findByLabelText(
      /MEB Ortak Yazılı Çözüm Adımların/i,
    )) as HTMLTextAreaElement;
    fireEvent.change(openTextarea, { target: { value: 'Eski deneme' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Çözüm Anahtarını \/ Rubriği Aç/i }),
    );
    fireEvent.click(screen.getByLabelText('Denklemi kurdu'));

    // Optik form üzerinden mevcut olmayan Q0 cevabını temizle -> Q1 korunmalı, Q0 temizlenmeli
    fireEvent.click(screen.getByRole('button', { name: 'Optik Formu Aç' }));
    const clearQ1Btn = await screen.findByRole('button', {
      name: '1. Sorunun işaretini temizle',
    });
    fireEvent.click(clearQ1Btn);
    fireEvent.click(screen.getByRole('button', { name: 'Kapat' }));

    expect(screen.getByText('1/2 Çözüldü')).toBeInTheDocument();
    expect(openTextarea.value).toBe('Eski deneme');

    // Q0'a geri dönüp metnin silindiğini doğrula, sonra yanlış metin girip bitir
    fireEvent.click(screen.getByRole('button', { name: /Önceki/i }));
    const clearedShortInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;
    expect(clearedShortInput.value).toBe('');

    fireEvent.change(clearedShortInput, { target: { value: '99' } });
    fireEvent.click(screen.getByRole('button', { name: /Sonraki soru/i }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Testi bitir/i }));
    });
    await screen.findByText('Test Tamamlandı!', {}, { timeout: 3000 });

    // Yeni bir test (secondQuiz) başlatıldığında eski metin/rubrik taşınmamalı
    fireEvent.click(screen.getByRole('button', { name: /Testlere Dön/i }));
    const catalogStartButtons = await screen.findAllByRole('button', {
      name: 'Teste Başla',
    });
    await act(async () => {
      fireEvent.click(catalogStartButtons[1]);
    });

    const newQuizInput = (await screen.findByLabelText(
      /Matematiksel Cevabını Yaz/i,
    )) as HTMLInputElement;
    expect(newQuizInput.value).toBe('');
    expect(screen.getByText('0/2 Çözüldü')).toBeInTheDocument();
  });
});
