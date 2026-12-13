import type { ReadonlyURLSearchParams } from 'next/navigation';
import type { Dispatch, SetStateAction, RefObject } from 'react';
import { useEffect, useCallback, startTransition } from 'react';
import { toStoredGrade } from '@/lib/grade';

import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Toast';
import {
  getQuizDraft,
  clearQuizDraft,
  hasQuizDraftProgress,
  sanitizeQuizDraftRubricEvaluations,
  sanitizeQuizDraftTextAnswers,
  type QuizDraft,
} from '@/features/quizzes/lib/quizDraftStorage';
import { getCurrentUserProfile } from '@/lib/auth-client';
import { getErrorMessage } from '@/lib/error-utils';
import { supabase } from '@/lib/supabase/client';
import { Quiz, QuizQuestion } from '@/types/quiz';
import type { AppUser } from '@/types';
import { log, normalizeQuizQuestion } from './helpers';

type UseQuizLoadingProps = {
  isHydrated: boolean;
  initialUser: AppUser | null;
  router: ReturnType<typeof useRouter>;
  setUser: Dispatch<SetStateAction<AppUser | null>>;
  user: AppUser | null;
  currentUserKey: string | null;
  initialUserKey: string | null;
  setLoading: Dispatch<SetStateAction<boolean>>;
  setQuizzes: Dispatch<SetStateAction<Quiz[]>>;
  setSiteActiveQuizCount: Dispatch<SetStateAction<number | null>>;
  setError: Dispatch<SetStateAction<string | null>>;
  setQuizQuestions: Dispatch<SetStateAction<QuizQuestion[]>>;
  showToast: ReturnType<typeof useToast>['showToast'];
  quizzes: Quiz[];
  setActiveDraft: Dispatch<SetStateAction<QuizDraft | null>>;
  setSelectedQuiz: Dispatch<SetStateAction<Quiz | null>>;
  setQuizStarted: Dispatch<SetStateAction<boolean>>;
  setCurrentQuestion: Dispatch<SetStateAction<number>>;
  setAnswers: Dispatch<SetStateAction<{ [key: number]: number }>>;
  setTextAnswers: Dispatch<SetStateAction<Record<number, string>>>;
  setRubricEvaluations: Dispatch<SetStateAction<Record<number, number[]>>>;
  setSelectedAnswer: Dispatch<SetStateAction<number | null>>;
  setShowResult: Dispatch<SetStateAction<boolean>>;
  setStartTime: Dispatch<SetStateAction<number | null>>;
  setTimeLeft: Dispatch<SetStateAction<number | null>>;
  setFlaggedQuestions: Dispatch<SetStateAction<Set<number>>>;
  setQuestionTimes: Dispatch<SetStateAction<Record<number, number>>>;
  resultSavedRef: RefObject<boolean>;
  searchParams: ReadonlyURLSearchParams;
};

export function useQuizLoading({
  isHydrated,
  initialUser,
  router,
  setUser,
  user,
  currentUserKey,
  initialUserKey,
  setLoading,
  setQuizzes,
  setSiteActiveQuizCount,
  setError,
  setQuizQuestions,
  showToast,
  quizzes,
  setActiveDraft,
  setSelectedQuiz,
  setQuizStarted,
  setCurrentQuestion,
  setAnswers,
  setTextAnswers,
  setRubricEvaluations,
  setSelectedAnswer,
  setShowResult,
  setStartTime,
  setTimeLeft,
  setFlaggedQuestions,
  setQuestionTimes,
  resultSavedRef,
  searchParams,
}: UseQuizLoadingProps) {
  useEffect(() => {
    if (isHydrated && initialUser) {
      return;
    }

    const checkSession = async () => {
      const result = await getCurrentUserProfile({ router });
      setUser(result?.profile ?? null);
    };
    void checkSession();
  }, [initialUser, isHydrated, router, setUser]);

  const fetchQuizzes = useCallback(
    async ({ force = false }: { force?: boolean } = {}) => {
      if (!user) return;
      if (!force && isHydrated && currentUserKey === initialUserKey) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        let query = supabase
          .from('quizzes')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (!user.isAdmin) {
          query = query.eq('grade', toStoredGrade(user.grade));
        }

        const { data, error: quizError } = await query;

        if (quizError) throw quizError;
        const rows = data || [];
        setQuizzes(rows);

        if (user.isAdmin || rows.length > 0) {
          setSiteActiveQuizCount(rows.length);
        } else {
          const { data: anyActiveData, error: anyActiveError } = await supabase
            .from('quizzes')
            .select('id')
            .eq('is_active', true)
            .limit(1);

          if (!anyActiveError && Array.isArray(anyActiveData)) {
            setSiteActiveQuizCount(anyActiveData.length);
          } else {
            setSiteActiveQuizCount(null);
          }
        }
      } catch (err) {
        log.error('Testler yüklenirken hata', err);
        setSiteActiveQuizCount(null);
        setError('Testler yüklenemedi. Lütfen sayfayı yenileyin.');
      } finally {
        setLoading(false);
      }
    },
    [
      currentUserKey,
      initialUserKey,
      isHydrated,
      setError,
      setLoading,
      setQuizzes,
      setSiteActiveQuizCount,
      user,
    ],
  );

  useEffect(() => {
    void fetchQuizzes();
  }, [fetchQuizzes]);

  const reloadQuizzes = useCallback(() => {
    void fetchQuizzes({ force: true });
  }, [fetchQuizzes]);

  const loadQuizQuestions = useCallback(
    async (quizId: string) => {
      try {
        const { data, error: qError } = await supabase
          .from('quiz_questions')
          .select('*')
          .eq('quiz_id', quizId)
          .order('question_order', { ascending: true });

        if (qError) throw qError;
        if (data) {
          if (data.length === 0) {
            throw new Error('Bu teste henüz soru eklenmemiş.');
          }
          setQuizQuestions(
            data.map((item) => normalizeQuizQuestion(item as QuizQuestion)),
          );
          return true;
        }
        return false;
      } catch (err) {
        log.error('Sorular yüklenirken hata', err);
        showToast('error', getErrorMessage(err, 'Sorular yüklenemedi.'));
        return false;
      }
    },
    [setQuizQuestions, showToast],
  );

  const handleResumeDraft = useCallback(
    async (draft: QuizDraft) => {
      const targetQuiz = quizzes.find((q) => q.id === draft.quizId);
      if (!targetQuiz) {
        clearQuizDraft(draft.quizId, user?.id ?? null);
        setActiveDraft(null);
        return;
      }

      const success = await loadQuizQuestions(targetQuiz.id);
      if (!success) return;

      const restoredTextAnswers = sanitizeQuizDraftTextAnswers(
        draft.textAnswers,
      );
      const restoredRubricEvaluations = sanitizeQuizDraftRubricEvaluations(
        draft.rubricEvaluations,
      );
      const restoredAnswers: { [key: number]: number } = {
        ...(draft.answers || {}),
      };
      for (const key of Object.keys(restoredTextAnswers)) {
        const idx = Number(key);
        if (restoredAnswers[idx] === undefined) {
          restoredAnswers[idx] = 0;
        }
      }
      for (const key of Object.keys(restoredRubricEvaluations)) {
        const idx = Number(key);
        if (restoredAnswers[idx] === undefined) {
          restoredAnswers[idx] = 0;
        }
      }

      setSelectedQuiz(targetQuiz);
      startTransition(() => setQuizStarted(true));
      setCurrentQuestion(draft.currentQuestion);
      setAnswers(restoredAnswers);
      setTextAnswers(restoredTextAnswers);
      setRubricEvaluations(restoredRubricEvaluations);
      setSelectedAnswer(restoredAnswers[draft.currentQuestion] ?? null);
      setShowResult(false);
      setStartTime(draft.startTime || Date.now());
      setTimeLeft(draft.timeLeft);
      setFlaggedQuestions(new Set(draft.flaggedQuestions || []));
      setQuestionTimes(draft.questionTimes || {});
      resultSavedRef.current = false;
      setActiveDraft(null);
      showToast(
        'success',
        `${targetQuiz.title} sınavına kaldığınız yerden devam ediyorsunuz.`,
      );
    },
    [
      loadQuizQuestions,
      quizzes,
      resultSavedRef,
      setActiveDraft,
      setAnswers,
      setCurrentQuestion,
      setFlaggedQuestions,
      setQuestionTimes,
      setQuizStarted,
      setRubricEvaluations,
      setSelectedAnswer,
      setSelectedQuiz,
      setShowResult,
      setStartTime,
      setTextAnswers,
      setTimeLeft,
      showToast,
      user?.id,
    ],
  );

  const handleDiscardDraft = useCallback(
    (quizId: string) => {
      clearQuizDraft(quizId, user?.id ?? null);
      setActiveDraft(null);
    },
    [setActiveDraft, user?.id],
  );

  const startQuiz = useCallback(
    async (quiz: Quiz) => {
      const existingDraft = getQuizDraft(quiz.id, user?.id ?? null);
      if (existingDraft && hasQuizDraftProgress(existingDraft)) {
        await handleResumeDraft(existingDraft);
        return;
      }

      const success = await loadQuizQuestions(quiz.id);
      if (!success) return;

      setSelectedQuiz(quiz);
      startTransition(() => setQuizStarted(true));
      setCurrentQuestion(0);
      setAnswers({});
      setTextAnswers({});
      setRubricEvaluations({});
      setSelectedAnswer(null);
      setShowResult(false);
      setStartTime(Date.now());
      setTimeLeft(quiz.time_limit * 60);
      setFlaggedQuestions(new Set());
      setQuestionTimes({});
      resultSavedRef.current = false;
    },
    [
      handleResumeDraft,
      loadQuizQuestions,
      resultSavedRef,
      setAnswers,
      setCurrentQuestion,
      setFlaggedQuestions,
      setQuestionTimes,
      setQuizStarted,
      setRubricEvaluations,
      setSelectedAnswer,
      setSelectedQuiz,
      setShowResult,
      setStartTime,
      setTextAnswers,
      setTimeLeft,
      user?.id,
    ],
  );

  const quizIdParam = searchParams?.get('quizId');
  return {
    loadQuizQuestions,
    handleResumeDraft,
    handleDiscardDraft,
    startQuiz,
    reloadQuizzes,
    quizIdParam,
  };
}
