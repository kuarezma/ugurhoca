/**
 * "En çok yanlış yapılanlar" sayımı. `user_id` yalnız ilk denemeyi seçmek için
 * kullanılır; sonuçta yer almaz.
 */

export type AttemptRow = {
  user_id: string;
  answers: Record<string, number> | null;
  total_questions: number;
  completed_at: string;
};

export type AttemptQuestion = {
  id: string;
  question: string;
  correct_index: number;
  question_order: number;
  question_type?: string | null;
};

export type MostMissedReport = {
  /** Sayılan öğrenci sayısı. */
  students: number;
  /** İlk denemesi tanınmayan anahtarlı (eski biçim) olduğu için sayılmayan. */
  skipped: number;
  items: {
    id: string;
    no: number;
    text: string;
    wrong: number;
    blank: number;
  }[];
};

export function buildMostMissed(
  questions: readonly AttemptQuestion[],
  rows: readonly AttemptRow[],
): MostMissedReport {
  const ids = new Set(questions.map((q) => q.id));

  // Eksik soru listesiyle kaydedilen telafi çözümleri deneme sayılmaz.
  const first = new Map<string, AttemptRow>();
  for (const row of rows) {
    if (row.total_questions !== questions.length) continue;
    const seen = first.get(row.user_id);
    if (!seen || Date.parse(row.completed_at) < Date.parse(seen.completed_at)) {
      first.set(row.user_id, row);
    }
  }

  const attempts = [...first.values()].map((row) => row.answers ?? {});
  const known = attempts.filter((answers) =>
    Object.keys(answers).every((key) => ids.has(key)),
  );

  const items = questions
    .map((q, index) => ({ ...q, no: index + 1 }))
    .filter((q) => (q.question_type || 'multiple_choice') === 'multiple_choice')
    .map((q) => ({
      id: q.id,
      no: q.no,
      text: q.question,
      wrong: known.filter(
        (a) => a[q.id] !== undefined && a[q.id] !== q.correct_index,
      ).length,
      blank: known.filter((a) => a[q.id] === undefined).length,
    }))
    .sort((a, b) => b.wrong - a.wrong || b.blank - a.blank || a.no - b.no);

  return {
    students: known.length,
    skipped: attempts.length - known.length,
    items,
  };
}
