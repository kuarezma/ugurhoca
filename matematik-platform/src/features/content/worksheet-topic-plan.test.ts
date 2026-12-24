import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import curriculumRows from '@/features/home/server/weeklyCurriculumData.json';
import { WORKSHEET_OUTCOME_CATALOG } from './worksheet-catalog';
import {
  buildWorksheetTopicPlan,
  WORKSHEET_TOPICS,
} from './worksheet-topic-plan';

const grades = [5, 6, 7, 8] as const;
const plainCode = (code: string) => code.replace(/\.$/, '');
const at = (isoDate: string) => new Date(`${isoDate}T09:00:00+03:00`);

describe('konu listesi', () => {
  it.each(grades)(
    '%i. sınıfta her kazanım tek konudadır ve katalog sırası korunur',
    (grade) => {
      expect(WORKSHEET_TOPICS[grade].flatMap((topic) => topic.codes)).toEqual(
        WORKSHEET_OUTCOME_CATALOG[grade].map((item) => plainCode(item.code)),
      );
      const ids = WORKSHEET_TOPICS[grade].map((topic) => topic.id);
      expect(new Set(ids).size).toBe(ids.length);
    },
  );

  it.each(grades)(
    '%i. sınıfta konular yıllık planın hafta sırasıyla ilerler',
    (grade) => {
      const order = curriculumRows
        .filter((row) => row.grade === grade)
        .sort((a, b) => a.weekStart.localeCompare(b.weekStart))
        .map((row) =>
          WORKSHEET_TOPICS[grade].findIndex((topic) =>
            topic.codes.includes(row.outcomeCode),
          ),
        );
      expect(order).not.toContain(-1);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    },
  );
});

describe('buildWorksheetTopicPlan', () => {
  it('24 Aralık 2026 haftasının konusunu işaretler', () => {
    const plan = buildWorksheetTopicPlan(at('2026-12-24'));
    const current = grades.map(
      (grade) =>
        plan[grade]?.topics.find((topic) => topic.status === 'current')?.title,
    );
    expect(current).toEqual([
      'Doğal Sayılarla Dört İşlem Problemleri',
      'Kategorik ve Nicel (Kesikli) Veri',
      'Kategorik ve Nicel (Sürekli) Veri',
      'Basit Olayların Olma Olasılığı',
    ]);
    expect(plan[8]).toMatchObject({
      period: 'current',
      currentWeekLabel: '21–25 Ara',
    });
  });

  it('önceki konuları geçmiş, sonrakileri sırada sayar ve tarih aralığını verir', () => {
    const topics = buildWorksheetTopicPlan(at('2026-12-24'))[8]!.topics;
    const current = topics.findIndex((topic) => topic.status === 'current');
    expect(topics.slice(0, current).every((t) => t.status === 'past')).toBe(
      true,
    );
    expect(
      topics.slice(current + 1).every((t) => t.status === 'upcoming'),
    ).toBe(true);
    expect(topics.find((t) => t.title === 'Veri Analizi')).toMatchObject({
      dateLabel: '30 Kas–18 Ara',
      scene: expect.any(String),
    });
  });

  it('planda olmayan eski konulara işlendi ya da sırada demez', () => {
    const topics = buildWorksheetTopicPlan(at('2026-12-24'))[7]!.topics;
    expect(topics.find((t) => t.title === 'Yüzdeler')).toMatchObject({
      status: null,
      dateLabel: null,
    });
  });

  it('tatilde sıradaki haftanın konusunu gösterir', () => {
    const plan = buildWorksheetTopicPlan(at('2027-01-30'))[8]!;
    expect(plan.period).toBe('upcoming');
    expect(plan.topics.find((t) => t.status === 'current')?.title).toBe(
      'Doğrusal Denklemler',
    );
  });

  it('ders yılı bitince hiçbir konuyu güncel göstermez', () => {
    const plan = buildWorksheetTopicPlan(at('2027-07-10'))[5]!;
    expect(plan.period).toBe('past');
    expect(plan.topics.every((t) => t.status === 'past')).toBe(true);
  });
});
