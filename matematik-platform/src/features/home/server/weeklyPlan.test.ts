import { worksheetKey } from '@/features/home/weekly-plan-types';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import curriculumRows from './weeklyCurriculumData.json';
import {
  buildWeeklyPlan,
  buildWeeklyQuizzes,
  buildWeeklyWorksheets,
} from './weeklyPlan';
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
        type: 'yaprak-test',
        grade: [5],
      },
      {
        id: '22222222-2222-4222-8222-222222222222',
        title:
          '5. Sınıf Matematik - Açı Ölçme ve İletki Kullanımı - Yaprak Test 1',
        type: 'yaprak-test',
        grade: [5],
      },
      {
        id: '33333333-3333-4333-8333-333333333333',
        title:
          '6. Sınıf Matematik - Açı Ölçme ve İletki Kullanımı - Yaprak Test 3',
        type: 'yaprak-test',
        grade: [6],
      },
    ]);
    const found = worksheets['5|Açı Ölçme'] ?? [];
    expect(found.map((item) => item.no)).toEqual([1, 2]);
    expect(found[0].href).toMatch(
      /^\/icerikler\/.+--22222222-2222-4222-8222-222222222222$/,
    );
    expect(worksheets['6|Uzunluk Ölçme']).toEqual([]);
  });

  it('13. haftanın birleşik yaprak testlerini uzunluk konusuna bağlar', () => {
    const rows = [
      'Uzunluk Ölçme Birimleri - Yaprak Test 04',
      'Uzunluk Ölçme ve Kesikli Veri Dağılımları - Yaprak Test 01',
    ].map((title, index) => ({
      id: `4444444${index}-4444-4444-8444-444444444444`,
      title: `6. Sınıf Matematik - ${title}`,
      type: 'yaprak-test',
      grade: [6],
    }));
    const found = buildWeeklyWorksheets(rows)['6|Uzunluk Ölçme'] ?? [];
    expect(found.map((item) => item.no)).toEqual([1, 4]);
  });

  const row = (index: number, grade: number, title: string) => ({
    id: `5555555${index}-5555-4555-8555-555555555555`,
    title: `${grade}. Sınıf Matematik - ${title}`,
    type: 'yaprak-test',
    grade: [grade],
  });

  it('farklı başlıklı testlerin numarası çakışınca ikisini de gösterir', () => {
    const found =
      buildWeeklyWorksheets([
        row(
          1,
          8,
          'Çarpanlar ve Katlar (EBOB-EKOK ve Aralarında Asal 40 Soru) - Yaprak Test 01',
        ),
        row(
          2,
          8,
          'Çarpanlar ve Katlar (Pozitif Tam Sayı Çarpanları) - Yaprak Test 01',
        ),
      ])['8|Çarpanlar ve Katlar'] ?? [];
    expect(found.map((item) => item.no)).toEqual([1, 2]);
    expect(found[0].href).toContain('--55555552-');
    expect(found[1].href).toContain('--55555551-');
  });

  it('aynı başlık ve numara iki kez yüklendiyse yalnız yenisini gösterir', () => {
    const title = 'Üslü İfadeler ve Bilimsel Gösterim - Yaprak Test 01';
    const found =
      buildWeeklyWorksheets([row(1, 8, title), row(2, 8, title)])[
        '8|Üslü İfadeler'
      ] ?? [];
    expect(found).toHaveLength(1);
    expect(found[0].href).toContain('--55555551-');
  });

  it('testi olmayan konuyu boş, yalnız aramada bulunanı bilinmiyor bırakır', () => {
    const worksheets = buildWeeklyWorksheets([
      row(1, 8, 'Üçgenler ve Eşitlik - Yaprak Test 01'),
    ]);
    expect(worksheets['7|Yansıma Dönüşümü']).toEqual([]);
    expect(worksheets).not.toHaveProperty('8|Üçgenler');
  });
});

describe('buildWeeklyQuizzes', () => {
  const topic = 'Kategorik ve Nicel (Kesikli) Veri Dağılımları';
  const key = worksheetKey(6, topic);
  const row = (id: string, title: string, grade = 6) => ({ id, title, grade });
  const title = (no: number) =>
    `6. Sınıf Matematik - ${topic} - Çevrim İçi Test ${no}`;

  it('konunun en küçük numaralı testini seçer', () => {
    expect(
      buildWeeklyQuizzes([row('b', title(2)), row('a', title(1))])[key],
    ).toEqual({ id: 'a', no: 1 });
  });

  it('aynı numara iki kez yüklendiyse en yenisini (ilk satırı) alır', () => {
    expect(
      buildWeeklyQuizzes([row('yeni', title(1)), row('eski', title(1))])[key],
    ).toEqual({ id: 'yeni', no: 1 });
  });

  it('sınıfı uyuşmayan, konusu tanınmayan ve biçimi farklı başlığı atlar', () => {
    expect(
      buildWeeklyQuizzes([
        row('a', title(1), 7),
        row('b', '6. Sınıf Matematik - Uydurma Konu - Çevrim İçi Test 1'),
        row('c', `6. Sınıf Matematik - ${topic} - Yaprak Test 1`),
        row('d', 'PDF Test Import'),
      ]),
    ).toEqual({});
  });
});
