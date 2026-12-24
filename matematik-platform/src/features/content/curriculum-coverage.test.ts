import { describe, expect, it } from 'vitest';
import {
  calculateCurriculumCoverage,
  getCurriculumContentHref,
  isCurriculumTopic,
  matchesCurriculumDocument,
  type CurriculumDocument,
} from './curriculum-coverage';

const worksheet: CurriculumDocument = {
  id: 'test',
  grade: [8],
  type: 'yaprak-test',
  title: 'Test - 1',
  description:
    '__WS_META__{"outcome":"M.8.1.3. Kareköklü İfadeler","order":1}\nAlıştırmalar',
};

describe('curriculum document matching', () => {
  it('matches encoded outcomes, Turkish case and whitespace, with grade/type isolation', () => {
    expect(
      matchesCurriculumDocument(
        worksheet,
        8,
        'Kareköklü İfadeler',
        'yaprak-test',
      ),
    ).toBe(true);
    expect(
      matchesCurriculumDocument(
        { ...worksheet, description: 'KAREKÖKLÜ   İFADELER' },
        8,
        'Kareköklü İfadeler',
        'yaprak-test',
      ),
    ).toBe(true);
    expect(
      matchesCurriculumDocument(
        worksheet,
        7,
        'Kareköklü İfadeler',
        'yaprak-test',
      ),
    ).toBe(false);
    expect(
      matchesCurriculumDocument(
        worksheet,
        8,
        'Kareköklü İfadeler',
        'ders-notlari',
      ),
    ).toBe(false);
  });

  it('matches note titles/descriptions and legacy types without treating tests as notes', () => {
    expect(
      matchesCurriculumDocument(
        {
          ...worksheet,
          type: 'writing',
          title: 'Kareköklü İfadeler — Özet',
          description: null,
        },
        8,
        'Kareköklü İfadeler',
        'ders-notlari',
      ),
    ).toBe(true);
    expect(
      matchesCurriculumDocument(
        {
          ...worksheet,
          type: 'ders-notlari',
          title: 'Konu özeti',
          description: 'Kareköklü İfadeler',
        },
        8,
        'Kareköklü İfadeler',
        'ders-notlari',
      ),
    ).toBe(true);
    expect(
      matchesCurriculumDocument(
        { ...worksheet, type: 'worksheet' },
        8,
        'Kareköklü İfadeler',
        'yaprak-test',
      ),
    ).toBe(true);
    expect(
      matchesCurriculumDocument(
        { ...worksheet, title: 'Doğal Sayılarla İşlemler', description: null },
        8,
        'Doğal Sayılar',
        'yaprak-test',
      ),
    ).toBe(false);
    expect(matchesCurriculumDocument(worksheet, 8, '', 'yaprak-test')).toBe(
      false,
    );
  });

  it('finds grade 5 four-operation worksheets named "Problemleri"', () => {
    expect(
      matchesCurriculumDocument(
        {
          ...worksheet,
          grade: [5],
          title:
            '5. Sınıf Matematik - Doğal Sayılarla Dört İşlem Problemleri - Yaprak Test 05',
          description: 'Kalanlı bölme ve yorumlama',
        },
        5,
        'Doğal Sayılarla Dört İşlem İçeren Problem Çözme',
        'yaprak-test',
      ),
    ).toBe(true);
  });

  it('counts multi-grade documents once per topic and reports readable gaps', () => {
    const rows = calculateCurriculumCoverage([
      worksheet,
      {
        ...worksheet,
        id: 'notes',
        type: 'ders-notlari',
        grade: [7, 8],
        title: 'Veri Analizi',
        description: null,
      },
    ]);
    expect(
      rows.find((row) => row.grade === 8 && row.topic === 'Kareköklü İfadeler'),
    ).toMatchObject({
      worksheets: 1,
      notes: 0,
      missing: ['8. Sınıf · Kareköklü İfadeler: ders notu yok'],
    });
    expect(
      rows.find(
        (row) =>
          row.grade === 7 &&
          row.topic === 'Kategorik ve Nicel (Sürekli) Veri Dağılımları',
      )?.notes,
    ).toBe(1);
    expect(
      rows.find((row) => row.grade === 8 && row.topic === 'Veri Analizi')
        ?.notes,
    ).toBe(1);
    expect(calculateCurriculumCoverage([])[0].missing).toEqual([
      '5. Sınıf · Temel Geometrik Çizimler ve İnşalar: yaprak test yok',
      '5. Sınıf · Temel Geometrik Çizimler ve İnşalar: ders notu yok',
    ]);
  });

  it('encodes the same topic and type for content links', () => {
    const url = new URL(
      getCurriculumContentHref(8, 'Kareköklü İfadeler', 'yaprak-test'),
      'https://example.test',
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      grade: '8',
      type: 'yaprak-test',
      q: 'Kareköklü İfadeler',
    });
    expect(isCurriculumTopic(8, 'Kareköklü İfadeler')).toBe(true);
    expect(isCurriculumTopic(8, 'kareköklü ifadeler')).toBe(true);
    expect(isCurriculumTopic(8, 'KAREKÖKLÜ İFADELER')).toBe(true);
  });
});

it('matches aliases as whole words without crossing grade or type boundaries', () => {
  const doc = {
    ...worksheet,
    grade: [5],
    title: 'TEMEL GEOMETRİK KAVRAMLAR - Test',
    description: null,
  };
  expect(
    matchesCurriculumDocument(
      doc,
      5,
      'Temel Geometrik Çizimler ve İnşalar',
      'yaprak-test',
    ),
  ).toBe(true);
  expect(
    matchesCurriculumDocument(
      { ...doc, title: 'Temel Geometrik Kavramlardan' },
      5,
      'Temel Geometrik Çizimler ve İnşalar',
      'yaprak-test',
    ),
  ).toBe(false);
  expect(
    matchesCurriculumDocument(
      doc,
      6,
      'Temel Geometrik Çizimler ve İnşalar',
      'yaprak-test',
    ),
  ).toBe(false);
  expect(
    matchesCurriculumDocument(
      doc,
      5,
      'Temel Geometrik Çizimler ve İnşalar',
      'ders-notlari',
    ),
  ).toBe(false);
});
