import { getStorageUserId, userScopedStorage } from '@/lib/userScopedStorage';

export interface QuizDraft {
  quizId: string;
  quizTitle: string;
  currentQuestion: number;
  answers: Record<number, number>;
  textAnswers?: Record<number, string>;
  rubricEvaluations?: Record<number, number[]>;
  flaggedQuestions: number[];
  questionTimes: Record<number, number>;
  startTime: number;
  timeLeft: number;
  savedAt: number;
}

const DRAFT_PREFIX = 'ugurhoca_quiz_draft_';
const ACTIVE_DRAFT_KEY = 'ugurhoca_active_draft_quiz_id';
const MAX_DRAFT_AGE_MS = 24 * 60 * 60 * 1000; // 24 saat sonra zaman aşımı
const INDEX_KEY_PATTERN = /^\d+$/;

const sanitizeAnswers = (input: unknown): Record<number, number> => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const result: Record<number, number> = {};
  for (const [key, value] of Object.entries(input)) {
    if (
      INDEX_KEY_PATTERN.test(key) &&
      typeof value === 'number' &&
      Number.isFinite(value)
    ) {
      result[Number(key)] = value;
    }
  }
  return result;
};

export const sanitizeQuizDraftTextAnswers = (
  input: unknown,
): Record<number, string> => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const result: Record<number, string> = {};
  for (const [key, value] of Object.entries(input)) {
    if (
      INDEX_KEY_PATTERN.test(key) &&
      typeof value === 'string' &&
      value.trim().length > 0
    ) {
      result[Number(key)] = value;
    }
  }
  return result;
};

export const sanitizeQuizDraftRubricEvaluations = (
  input: unknown,
): Record<number, number[]> => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const result: Record<number, number[]> = {};
  for (const [key, value] of Object.entries(input)) {
    if (!INDEX_KEY_PATTERN.test(key) || !Array.isArray(value)) continue;
    const uniqueIndices = Array.from(
      new Set(
        value.filter(
          (item): item is number =>
            typeof item === 'number' && Number.isInteger(item) && item >= 0,
        ),
      ),
    );
    if (uniqueIndices.length > 0) {
      result[Number(key)] = uniqueIndices;
    }
  }
  return result;
};

export const countQuizDraftAnsweredQuestions = (
  draft: Pick<QuizDraft, 'answers' | 'textAnswers' | 'rubricEvaluations'>,
): number => {
  const answered = new Set<number>();

  for (const key of Object.keys(sanitizeAnswers(draft.answers))) {
    answered.add(Number(key));
  }
  for (const key of Object.keys(
    sanitizeQuizDraftTextAnswers(draft.textAnswers),
  )) {
    answered.add(Number(key));
  }
  for (const key of Object.keys(
    sanitizeQuizDraftRubricEvaluations(draft.rubricEvaluations),
  )) {
    answered.add(Number(key));
  }

  return answered.size;
};

export const hasQuizDraftProgress = (
  draft: Pick<
    QuizDraft,
    'answers' | 'textAnswers' | 'rubricEvaluations' | 'currentQuestion'
  >,
): boolean =>
  (typeof draft.currentQuestion === 'number' && draft.currentQuestion > 0) ||
  countQuizDraftAnsweredQuestions(draft) > 0;

/**
 * Anlık test çözme durumunu yerel depolamaya kaydeder.
 */
export const saveQuizDraft = (draft: Omit<QuizDraft, 'savedAt'>, userId: string | null = getStorageUserId()): void => {
  if (typeof window === 'undefined') return;
  if (draft.timeLeft <= 0) {
    clearQuizDraft(draft.quizId, userId);
    return;
  }
  try {
    const payload: QuizDraft = {
      ...draft,
      answers: sanitizeAnswers(draft.answers),
      textAnswers: sanitizeQuizDraftTextAnswers(draft.textAnswers),
      rubricEvaluations: sanitizeQuizDraftRubricEvaluations(
        draft.rubricEvaluations,
      ),
      savedAt: Date.now(),
    };
    const storage = userScopedStorage(userId);
    if (storage.setItem(`${DRAFT_PREFIX}${draft.quizId}`, JSON.stringify(payload))) {
      storage.setItem(ACTIVE_DRAFT_KEY, draft.quizId);
    }
  } catch {
    // Kota aşımı veya gizli sekme hatası yutulur
  }
};

/**
 * Belirli bir quiz için kaydedilmiş taslağı getirir.
 * Sayfa kapalıyken geçen süreyi kalan süreden otomatik olarak düşer.
 */
export const getQuizDraft = (quizId: string, userId: string | null = getStorageUserId()): QuizDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = userScopedStorage(userId).getItem(`${DRAFT_PREFIX}${quizId}`);
    if (!raw) return null;

    const draft = JSON.parse(raw) as QuizDraft;
    if (!draft || draft.quizId !== quizId) return null;

    const now = Date.now();
    // 24 saatten eskiyse temizle
    if (now - draft.savedAt > MAX_DRAFT_AGE_MS) {
      clearQuizDraft(quizId, userId);
      return null;
    }

    // Sayfa kapalıyken geçen süreyi hesapla ve kalan süreden düş
    const elapsedSinceSave = Math.floor((now - draft.savedAt) / 1000);
    const adjustedTimeLeft = Math.max(0, draft.timeLeft - elapsedSinceSave);

    if (adjustedTimeLeft === 0) {
      clearQuizDraft(quizId, userId);
      return null;
    }

    return {
      ...draft,
      answers: sanitizeAnswers(draft.answers),
      textAnswers: sanitizeQuizDraftTextAnswers(draft.textAnswers),
      rubricEvaluations: sanitizeQuizDraftRubricEvaluations(
        draft.rubricEvaluations,
      ),
      timeLeft: adjustedTimeLeft,
    };
  } catch {
    return null;
  }
};

/**
 * Tamamlanan veya iptal edilen sınavın taslağını temizler.
 */
export const clearQuizDraft = (quizId: string, userId: string | null = getStorageUserId()): void => {
  if (typeof window === 'undefined') return;
  try {
    userScopedStorage(userId).removeItem(`${DRAFT_PREFIX}${quizId}`);
    const active = userScopedStorage(userId).getItem(ACTIVE_DRAFT_KEY);
    if (active === quizId) {
      userScopedStorage(userId).removeItem(ACTIVE_DRAFT_KEY);
    }
  } catch {
    // ignore
  }
};

/**
 * Kullanıcının devam edebileceği en son aktif sınav taslağını bulur.
 */
export const getActiveQuizDraft = (userId: string | null = getStorageUserId()): QuizDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const activeQuizId = userScopedStorage(userId).getItem(ACTIVE_DRAFT_KEY);
    if (!activeQuizId) return null;
    return getQuizDraft(activeQuizId, userId);
  } catch {
    return null;
  }
};
