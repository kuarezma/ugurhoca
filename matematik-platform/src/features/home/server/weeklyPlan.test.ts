import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import curriculumRows from './weeklyCurriculumData.json';
import { buildWeeklyPlan, buildWeeklyWorksheets } from './weeklyPlan';
import { weeklyScenes } from './weeklyScenes';

const grades = [5, 6, 7, 8] as const;
const imageDir = path.join(process.cwd(), 'public/images/konular');

describe('buildWeeklyPlan', () => {
  it('her sınıfa sırayla numaralanmış 36 hafta verir', () => {
    const plan = buildWeeklyPlan(new Date('2026-12-24T09:00:00Z'));
    for (const grade of grades) {
      expect(plan[grade].weeks.map((week) => week.no)).toEqual(
        Array.from({ length: 36 }, (_, index) => index + 1),
      );
    }
  });

  it('müfredattaki her konunun sahnesi ve sabit görseli vardır', () => {
    for (const row of curriculumRows) {
      const scene =
        weeklyScenes[row.grade as (typeof grades)[number]][row.topic];
      expect(scene, `${row.grade}: ${row.topic}`).toBeDefined();
      expect(
        existsSync(path.join(imageDir, `${scene.scene}.webp`)),
        scene.scene,
      ).toBe(true);
    }
  });

  it('her konunun sahnesinin hareketli görseli vardır', () => {
    const missing = Object.values(weeklyScenes)
      .flatMap((topics) => Object.values(topics))
      .map((topic) => `${topic.scene}-hareket.webp`)
      .filter((file) => !existsSync(path.join(imageDir, file)));
    expect([...new Set(missing)]).toEqual([]);
  });

  it('içinde bulunulan haftayı seçer', () => {
    const plan = buildWeeklyPlan(new Date('2026-12-24T09:00:00Z'));
    const week = plan[6].weeks[plan[6].currentNo - 1];
    expect(plan[6].currentNo).toBe(14);
    expect(plan[6].period).toBe('current');
    expect(week.dateLabel).toBe('21–25 Ara');
  });

  it('hafta sonunda sıradaki, yıl bitince son haftayı seçer', () => {
    const weekend = buildWeeklyPlan(new Date('2026-12-26T09:00:00Z'));
    expect([weekend[5].currentNo, weekend[5].period]).toEqual([15, 'upcoming']);
    const summer = buildWeeklyPlan(new Date('2027-07-10T09:00:00Z'));
    expect([summer[5].currentNo, summer[5].period]).toEqual([36, 'past']);
  });

  it('başlığı konuyla eşleşen yaprak testleri numara sırasıyla bağlar', () => {
    const worksheets = buildWeeklyWorksheets([
      {
        id: '11111111-1111-4111-8111-111111111111',
        title:
          '5. Sınıf Matematik - Açı Ölçme ve İletki Kullanımı - Yaprak Test 2',
        grade: [5],
      },
      {
        id: '22222222-2222-4222-8222-222222222222',
        title:
          '5. Sınıf Matematik - Açı Ölçme ve İletki Kullanımı - Yaprak Test 1',
        grade: [5],
      },
      {
        id: '33333333-3333-4333-8333-333333333333',
        title:
          '6. Sınıf Matematik - Açı Ölçme ve İletki Kullanımı - Yaprak Test 3',
        grade: [6],
      },
    ]);
    const found = worksheets['5|Açı Ölçme'] ?? [];
    expect(found.map((item) => item.no)).toEqual([1, 2]);
    expect(found[0].href).toMatch(
      /^\/icerikler\/.+--22222222-2222-4222-8222-222222222222$/,
    );
    expect(Object.keys(worksheets)).toEqual(['5|Açı Ölçme']);
  });

  it('13. haftanın birleşik yaprak testlerini uzunluk konusuna bağlar', () => {
    const rows = [
      'Uzunluk Ölçme Birimleri - Yaprak Test 04',
      'Uzunluk Ölçme ve Kesikli Veri Dağılımları - Yaprak Test 01',
    ].map((title, index) => ({
      id: `4444444${index}-4444-4444-8444-444444444444`,
      title: `6. Sınıf Matematik - ${title}`,
      grade: [6],
    }));
    const found = buildWeeklyWorksheets(rows)['6|Uzunluk Ölçme'] ?? [];
    expect(found.map((item) => item.no)).toEqual([1, 4]);
  });
});
