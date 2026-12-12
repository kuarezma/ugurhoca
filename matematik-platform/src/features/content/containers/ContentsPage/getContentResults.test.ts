import { describe, expect, it } from 'vitest';
import type { ContentDocument } from '@/types';
import { WORKSHEET_OUTCOME_CATALOG } from '@/features/content/worksheet-catalog';
import { getContentResults } from './getContentResults';

const baseProps = {
  documents: [] as ContentDocument[],
  totalCount: 0,
  debouncedSearch: '',
  quickFilter: 'all' as const,
  isFavorite: () => false,
  isCompleted: () => false,
  searchTerm: '',
  selectedGrade: 'all' as const,
  selectedType: 'all',
  sortBy: 'newest' as const,
  selectedWorksheetGrade: null,
  worksheetDocuments: [] as ContentDocument[],
  worksheetOutcomeCatalog: WORKSHEET_OUTCOME_CATALOG,
  worksheetSortBy: 'curriculum' as const,
  selectedWorksheetOutcome: null,
  isWorksheetBrowser: false,
  showSecondaryWorksheetGrades: false,
  user: null,
};

const grade8WorksheetDocs: ContentDocument[] = [
  {
    id: 'ws-1',
    title: '8. Sınıf Matematik - Üslü İfadeler - Yaprak Test 01',
    type: 'yaprak-test',
    grade: [8],
    description:
      '__WS_META__{"outcome":"M.8.1.2.1. Tam sayıların, tam sayı kuvvetlerini hesaplar.","order":1}\nÜslü ifadeler temel alıştırmalar',
  },
  {
    id: 'ws-2',
    title: '8. Sınıf Matematik - Kareköklü İfadeler - Yaprak Test 01',
    type: 'yaprak-test',
    grade: [8],
    description:
      '__WS_META__{"outcome":"M.8.1.3.1. Tam kare pozitif tam sayılarla bu sayıların karekökleri arasındaki ilişkiyi belirler.","order":1}\nKareköklü İfadeler giriş',
  },
  {
    id: 'ws-3',
    title: '8. Sınıf Matematik - Cebirsel İfadeler - Yaprak Test 01',
    type: 'yaprak-test',
    grade: [8],
    description:
      '__WS_META__{"outcome":"M.8.2.1.1. Basit cebirsel ifadeleri anlar ve farklı biçimlerde yazar.","order":1}\nCebirsel çalışma',
  },
  {
    id: 'ws-4',
    title: '8. Sınıf Matematik - Özdeşlikler - Yaprak Test 01',
    type: 'yaprak-test',
    grade: [8],
    description:
      '__WS_META__{"outcome":"M.8.2.1.2. Cebirsel ifadelerin çarpımını yapar.","order":1}\nÇarpım pratikleri',
  },
  {
    id: 'ws-5',
    title: '8. Sınıf Matematik - Sayısal Pratik - Yaprak Test 01',
    type: 'yaprak-test',
    grade: [8],
    learning_outcome: 'M.8.1.2.2. Üslü İfadelerle ilgili temel kuralları anlar.',
    description: 'Karma sorular',
  },
  {
    id: 'ws-6',
    title: '8. Sınıf Matematik - Pisagor Bağıntısı - Yaprak Test 01',
    type: 'yaprak-test',
    grade: [8],
    description:
      '__WS_META__{"outcome":"M.8.3.1.5. Pisagor bağıntısını oluşturur, ilgili problemleri çözer.","order":1}\nÜçgenler',
  },
];

describe('getContentResults', () => {
  it('8. sınıf yaprak testte "İfadeler" ve "ifadeler" için başlık/açıklama/kazanım genelinde aynı 5 sonucu döner', () => {
    const upper = getContentResults({
      ...baseProps,
      isWorksheetBrowser: true,
      selectedType: 'yaprak-test',
      selectedWorksheetGrade: 8,
      worksheetDocuments: grade8WorksheetDocs,
      searchTerm: 'İfadeler',
    });
    const lower = getContentResults({
      ...baseProps,
      isWorksheetBrowser: true,
      selectedType: 'yaprak-test',
      selectedWorksheetGrade: 8,
      worksheetDocuments: grade8WorksheetDocs,
      searchTerm: 'ifadeler',
    });

    expect(upper.filteredWorksheetTests.map((d) => d.id)).toEqual(
      lower.filteredWorksheetTests.map((d) => d.id),
    );
    expect(upper.filteredWorksheetTests).toHaveLength(5);
    expect(lower.filteredWorksheetTests).toHaveLength(5);
    expect(upper.matchingWorksheetDocuments).toHaveLength(5);
    expect(lower.matchingWorksheetDocuments).toHaveLength(5);
    expect(upper.worksheetOutcomeEntries.map((e) => e.outcome)).toEqual(
      lower.worksheetOutcomeEntries.map((e) => e.outcome),
    );
    expect(upper.resultLabel).toBe('5 içerik bulundu');
    expect(lower.resultLabel).toBe('5 içerik bulundu');
  });

  it('genel listede Türkçe İ/i ve I/ı aramalarını başlık, açıklama ve kazanımda tutarlı filtreler', () => {
    const docs: ContentDocument[] = [
      {
        id: 'd-1',
        title: 'Kareköklü İfadeler Özeti',
        type: 'ders-notlari',
        grade: [8],
        description: 'Kısa konu özeti',
      },
      {
        id: 'd-2',
        title: '8. Sınıf Çalışma Föyü',
        type: 'ders-notlari',
        grade: [8],
        description: 'Isı ve Sıcaklık Grafikleri',
      },
    ];

    const byLowerI = getContentResults({
      ...baseProps,
      documents: docs,
      totalCount: 2,
      searchTerm: 'ifadeler',
      debouncedSearch: 'ifadeler',
    });
    const byUpperI = getContentResults({
      ...baseProps,
      documents: docs,
      totalCount: 2,
      searchTerm: 'İFADELER',
      debouncedSearch: 'İFADELER',
    });
    const byDotlessUpper = getContentResults({
      ...baseProps,
      documents: docs,
      totalCount: 2,
      searchTerm: 'ISI',
      debouncedSearch: 'ISI',
    });

    expect(byLowerI.filteredContents.map((d) => d.id)).toEqual(['d-1']);
    expect(byUpperI.filteredContents.map((d) => d.id)).toEqual(['d-1']);
    expect(byDotlessUpper.filteredContents.map((d) => d.id)).toEqual(['d-2']);
  });

  it('genel listede sayfalanmış veride gerçek toplamı ve gösterileni bildirir', () => {
    const firstPageDocs: ContentDocument[] = Array.from(
      { length: 5 },
      (_, idx) => ({
        id: `doc-${idx + 1}`,
        title: `İçerik ${idx + 1}`,
        type: 'ders-notlari',
        grade: [8],
      }),
    );

    const paginated = getContentResults({
      ...baseProps,
      documents: firstPageDocs,
      totalCount: 23,
    });

    expect(paginated.activeTotalResults).toBe(23);
    expect(paginated.resultLabel).toBe('23 içerik bulundu (5 gösteriliyor)');

    const complete = getContentResults({
      ...baseProps,
      documents: firstPageDocs,
      totalCount: 5,
    });

    expect(complete.activeTotalResults).toBe(5);
    expect(complete.resultLabel).toBe('5 içerik bulundu');
  });

  it('yerel favori ve çözülen filtrelerinde yüklenmemiş kayıtlar varken yanıltıcı toplam göstermez', () => {
    const firstPageDocs: ContentDocument[] = Array.from(
      { length: 5 },
      (_, idx) => ({
        id: `doc-${idx + 1}`,
        title: `İçerik ${idx + 1}`,
        type: 'ders-notlari',
        grade: [8],
      }),
    );

    const partialFavorites = getContentResults({
      ...baseProps,
      documents: firstPageDocs,
      totalCount: 23,
      quickFilter: 'favorites',
      isFavorite: (id) => id === 'doc-1' || id === 'doc-2',
    });

    expect(partialFavorites.activeTotalResults).toBe(2);
    expect(partialFavorites.resultLabel).toBe(
      '2 içerik (yüklenen 5/23 içinde)',
    );

    const fullCompleted = getContentResults({
      ...baseProps,
      documents: firstPageDocs,
      totalCount: 5,
      quickFilter: 'completed',
      isCompleted: (id) => id === 'doc-3',
    });

    expect(fullCompleted.activeTotalResults).toBe(1);
    expect(fullCompleted.resultLabel).toBe('1 içerik bulundu');
  });

  it('sınıf seçilmeden yaprak testte ortaokulu önceliklendirir, lise aramasını ve açılır görünümü destekler', () => {
    const collapsed = getContentResults({
      ...baseProps,
      isWorksheetBrowser: true,
      selectedType: 'yaprak-test',
      selectedWorksheetGrade: null,
      showSecondaryWorksheetGrades: false,
    });

    expect(collapsed.primaryWorksheetGrades).toEqual([5, 6, 7, 8]);
    expect(collapsed.secondaryWorksheetGrades).toEqual([
      9,
      10,
      11,
      12,
      'Mezun',
    ]);
    expect(collapsed.visibleWorksheetGrades).toEqual([5, 6, 7, 8]);
    expect(collapsed.resultLabel).toBe('4 sınıf düzeyi bulundu');
    expect(collapsed.resultLabel).not.toContain('içerik');

    const expanded = getContentResults({
      ...baseProps,
      isWorksheetBrowser: true,
      selectedType: 'yaprak-test',
      selectedWorksheetGrade: null,
      showSecondaryWorksheetGrades: true,
    });

    expect(expanded.visibleWorksheetGrades).toEqual([
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      'Mezun',
    ]);
    expect(expanded.resultLabel).toBe('9 sınıf düzeyi bulundu');

    const searchedTurkishUpper = getContentResults({
      ...baseProps,
      isWorksheetBrowser: true,
      selectedType: 'yaprak-test',
      selectedWorksheetGrade: null,
      showSecondaryWorksheetGrades: false,
      searchTerm: '12. SINIF',
    });

    expect(searchedTurkishUpper.visibleWorksheetGrades).toEqual([12]);
    expect(searchedTurkishUpper.resultLabel).toBe('1 sınıf düzeyi bulundu');
  });
});
