import { describe, expect, it } from 'vitest';
import { buildMostMissed, type AttemptRow } from './mostMissed';

const questions = [1, 2, 3].map((no) => ({
  id: `q${no}`,
  question: `${no}. soru`,
  correct_index: 1,
  question_order: no,
}));

const attempt = (
  user_id: string,
  answers: Record<string, number>,
  { at = '2026-12-28T10:00:00Z', total = 3 } = {},
): AttemptRow => ({
  user_id,
  answers,
  total_questions: total,
  completed_at: at,
});

const counts = (rows: AttemptRow[]) =>
  buildMostMissed(questions, rows).items.map((i) => [i.no, i.wrong, i.blank]);

describe('buildMostMissed', () => {
  it('yanlışı ve boşu ayırır, yanlış sayısına göre sıralar', () => {
    const report = buildMostMissed(questions, [
      attempt('a', { q1: 1, q2: 0 }),
      attempt('b', { q1: 1, q2: 2, q3: 0 }),
    ]);

    expect(report.students).toBe(2);
    expect(report.items).toEqual([
      { id: 'q2', no: 2, text: '2. soru', wrong: 2, blank: 0 },
      { id: 'q3', no: 3, text: '3. soru', wrong: 1, blank: 1 },
      { id: 'q1', no: 1, text: '1. soru', wrong: 0, blank: 0 },
    ]);
  });

  it('öğrencinin yalnız ilk tam denemesini sayar', () => {
    const rows = [
      // Sıra bilerek karışık: seçim tarihe göre yapılır.
      attempt('a', { q1: 1, q2: 1, q3: 1 }, { at: '2026-12-30T10:00:00Z' }),
      attempt('a', { q1: 0, q2: 1, q3: 1 }, { at: '2026-12-28T10:00:00Z' }),
    ];

    expect(buildMostMissed(questions, rows).students).toBe(1);
    expect(counts(rows)[0]).toEqual([1, 1, 0]);
  });

  it('yalnız yanlışları yeniden çözdüğü eksik soruluyu saymaz', () => {
    const rows = [
      attempt('a', { q1: 0 }, { at: '2026-12-27T10:00:00Z', total: 1 }),
      attempt('a', { q1: 1, q2: 1, q3: 1 }),
    ];

    expect(buildMostMissed(questions, rows).students).toBe(1);
    expect(counts(rows).every(([, wrong, blank]) => !wrong && !blank)).toBe(
      true,
    );
  });

  it('ilk denemesi eski sıra anahtarlı öğrenciyi atlar ve sayısını verir', () => {
    const report = buildMostMissed(questions, [
      attempt('a', { '0': 2, '1': 1 }, { at: '2026-12-20T10:00:00Z' }),
      // İkinci denemede cevapları görmüştü: onun yerine geçmez.
      attempt('a', { q1: 1, q2: 1, q3: 1 }),
      attempt('b', { q1: 0, q2: 1, q3: 1 }),
    ]);

    expect(report.students).toBe(1);
    expect(report.skipped).toBe(1);
  });

  it('tümü boş denemeyi sayar', () => {
    expect(counts([attempt('a', {})])).toEqual([
      [1, 0, 1],
      [2, 0, 1],
      [3, 0, 1],
    ]);
  });

  it('eşitlikte soru sırasını korur ve boşu çok olanı öne alır', () => {
    expect(
      counts([attempt('a', { q1: 0, q3: 0 }), attempt('b', { q1: 0, q3: 0 })]),
    ).toEqual([
      [1, 2, 0],
      [3, 2, 0],
      [2, 0, 2],
    ]);
  });

  it('seçmeli olmayan soruyu listelemez ama deneme uzunluğuna sayar', () => {
    const mixed = [
      ...questions.slice(0, 2),
      { ...questions[2], question_type: 'drawing' },
    ];

    const report = buildMostMissed(mixed, [attempt('a', { q1: 1, q2: 1 })]);

    expect(report.students).toBe(1);
    expect(report.items.map((i) => i.id)).toEqual(['q1', 'q2']);
  });
});
