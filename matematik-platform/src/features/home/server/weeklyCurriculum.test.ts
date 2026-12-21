import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { buildWeeklyCurriculumHref } from '../components/HomeWeeklyCurriculumSection';

import { resolveWeeklyCurriculumForDate } from './weeklyCurriculum';

describe('resolveWeeklyCurriculumForDate', () => {
  it('marks the next teaching week during the autumn break', () => {
    const result = resolveWeeklyCurriculumForDate(
      new Date('2026-11-16T10:00:00Z'),
    );
    expect(result.period).toBe('upcoming');
    expect(result.weekLabel).toContain('23 Kasım');
  });

  it('resolves official 2026-2027 MEB annual plan topics for all 4 grades across autumn and spring weeks', () => {
    const autumn = resolveWeeklyCurriculumForDate(
      new Date('2026-11-10T10:00:00Z'),
    );
    expect(autumn.items).toHaveLength(4);
    expect(autumn.items.map((i) => i.grade)).toEqual([5, 6, 7, 8]);
    expect(autumn.items[0]?.outcomeCode).toBe('MAT.5.1.1');
    expect(autumn.weekLabel).toContain('Kasım');
    expect(autumn.items[0]?.period).toBe('current');
    expect(autumn.items[0]?.periodBadgeLabel).toMatch(/^BU HAFTA · /);

    const spring = resolveWeeklyCurriculumForDate(
      new Date('2027-04-14T10:00:00Z'),
    );
    expect(spring.items).toHaveLength(4);
    expect(spring.items[0]?.topic).toContain('Kategorik Veri');
    expect(spring.weekLabel).toContain('Nisan');
    expect(spring.items[0]?.period).toBe('current');
  });

  it('returns per-grade upcoming labels on Sunday 13 December 2026', () => {
    const sunday = resolveWeeklyCurriculumForDate(
      new Date('2026-12-13T10:00:00Z'),
    );
    expect(sunday.period).toBe('upcoming');
    expect(sunday.weekLabel).toBe('14 Aralık – 18 Aralık 2026');

    const grade6 = sunday.items.find((item) => item.grade === 6);
    expect(grade6).toBeDefined();
    expect(grade6?.topic).toBe('Uzunluk Ölçme');
    expect(grade6?.period).toBe('upcoming');
    expect(grade6?.shortDateLabel).toBe('14–18 Aralık');
    expect(grade6?.periodBadgeLabel).toBe('SIRADAKİ HAFTA · 14–18 ARALIK');
    expect(grade6?.weekLabel).toBe('14 Aralık – 18 Aralık 2026');
  });
  it.each([
    ['2026-12-21T08:00:00Z', '21–25 Aralık', 'current'],
    ['2026-12-25T20:59:00Z', '21–25 Aralık', 'current'],
    ['2026-12-25T21:00:00Z', '28–31 Aralık', 'upcoming'],
    ['2026-12-28T08:00:00Z', '28–31 Aralık', 'current'],
    ['2027-01-04T08:00:00Z', '4–8 Ocak', 'current'],
    ['2027-01-11T08:00:00Z', '11–15 Ocak', 'current'],
    ['2027-01-18T08:00:00Z', '18–22 Ocak', 'current'],
  ])('uses discrete data for Grade 6 on %s', (date, shortDateLabel, period) => {
    const { items } = resolveWeeklyCurriculumForDate(new Date(date));
    const grade6 = items.find((item) => item.grade === 6)!;
    expect(grade6).toMatchObject({
      topic: 'Kategorik ve Nicel (Kesikli) Veri Dağılımları',
      outcomeCode: 'MAT.6.5.1',
      shortDateLabel,
      period,
    });
    const url = new URL(
      buildWeeklyCurriculumHref(grade6),
      'https://example.com',
    );
    expect(url.pathname).toBe('/icerikler');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      type: 'yaprak-test',
      grade: '6',
      q: 'Veri Dağılımları',
    });
    const query = url.searchParams.get('q')!;
    expect('Uzunluk Ölçme ve Kesikli Veri Dağılımları').toContain(query);
    expect('Kategorik ve Nicel (Kesikli) Veri Dağılımları').toContain(query);
  });

  it('keeps continuous data for Grade 7 in the December rollover', () => {
    const { items } = resolveWeeklyCurriculumForDate(
      new Date('2026-12-25T21:00:00Z'),
    );
    expect(items.find((item) => item.grade === 7)?.topic).toBe(
      'Kategorik ve Nicel (Sürekli) Veri Dağılımları',
    );
  });
});
