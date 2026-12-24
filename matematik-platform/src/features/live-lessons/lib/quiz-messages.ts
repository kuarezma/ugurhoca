export type QuizRole = 'teacher' | 'student';

export type QuizQuestion = {
  questionId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
};

/** Açık soru ve kimliğe göre seçilen şıklar. */
export type QuizSnapshot = {
  question: QuizQuestion | null;
  answers: Record<string, number>;
};

export type QuizMessage =
  | (QuizQuestion & { kind: 'question'; fromIdentity: string })
  | {
      kind: 'answer';
      questionId: string;
      choiceIndex: number;
      fromIdentity: string;
      displayName: string;
    }
  | {
      kind: 'clear_question';
      fromIdentity: string;
    };

export function encodeQuizMessage(msg: QuizMessage): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(JSON.stringify(msg));
}

function isQuizQuestion(value: unknown): value is QuizQuestion {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.questionId === 'string' &&
    typeof v.prompt === 'string' &&
    typeof v.correctIndex === 'number' &&
    Array.isArray(v.options) &&
    v.options.every((option) => typeof option === 'string')
  );
}

export function isQuizSnapshot(value: unknown): value is QuizSnapshot {
  if (!value || typeof value !== 'object') return false;
  const { answers, question } = value as Record<string, unknown>;
  return (
    (question === null || isQuizQuestion(question)) &&
    !!answers &&
    typeof answers === 'object' &&
    Object.values(answers).every((choice) => typeof choice === 'number')
  );
}

export function isQuizMessage(value: unknown): value is QuizMessage {
  if (!value || typeof value !== 'object' || !('kind' in value)) return false;
  const k = (value as { kind: unknown }).kind;
  if (k === 'clear_question') {
    const o = value as unknown as { fromIdentity?: unknown };
    return typeof o.fromIdentity === 'string';
  }
  if (k === 'question') {
    const { fromIdentity } = value as { fromIdentity?: unknown };
    return typeof fromIdentity === 'string' && isQuizQuestion(value);
  }
  if (k === 'answer') {
    const v = value as unknown as {
      questionId: unknown;
      choiceIndex: unknown;
      fromIdentity: unknown;
      displayName: unknown;
    };
    return (
      typeof v.questionId === 'string' &&
      typeof v.choiceIndex === 'number' &&
      typeof v.fromIdentity === 'string' &&
      typeof v.displayName === 'string'
    );
  }
  return false;
}

export function decodeQuizMessage(data: Uint8Array): QuizMessage | null {
  try {
    const raw = new TextDecoder().decode(data);
    const parsed: unknown = JSON.parse(raw);
    return isQuizMessage(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
