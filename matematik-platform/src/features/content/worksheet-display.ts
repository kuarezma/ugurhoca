import { WORKSHEET_OUTCOME_CATALOG } from '@/features/content/worksheet-catalog';
import { CONTENT_TYPE_MAPPING } from '@/features/content/constants';
import { matchesContentSearchText } from '@/features/content/utils';
import type { ContentDocument, GradeValue } from '@/types';

export const PRIMARY_CONTENT_GRADES = [5, 6, 7, 8] as const;

export const SECONDARY_CONTENT_GRADES = [9, 10, 11, 12, 'Mezun'] as const;

export const WORKSHEET_GRADE_OPTIONS = [
  ...PRIMARY_CONTENT_GRADES,
  ...SECONDARY_CONTENT_GRADES,
] as const;

export const isContentGrade = (grade: GradeValue): boolean =>
  WORKSHEET_GRADE_OPTIONS.some((option) => option === grade);

export const isSecondaryContentGrade = (
  grade: number | string | null | undefined,
): boolean => {
  if (grade === 'Mezun') return true;
  const numeric = Number(grade);
  return Number.isFinite(numeric) && numeric >= 9 && numeric <= 12;
};

export const DEFAULT_WORKSHEET_OUTCOME = 'Genel Kazanım';

const WORKSHEET_LEGACY_TITLE_PATTERN = /^Test\s*-\s*(\d+)$/i;
const WORKSHEET_TITLE_SUFFIX_PATTERN = /\(\s*Test\s*-\s*(\d+)\s*\)\s*$/i;
const WORKSHEET_STANDARD_TITLE_PATTERN = /Yaprak Test\s+(\d+)\s*$/i;
const WORKSHEET_META_PREFIX = '__WS_META__';

type WorksheetMetadata = {
  cleanDescription: string;
  order: number | null;
  outcome: string | null;
};

export const isWorksheetType = (type?: string | null) => type === 'yaprak-test';

/** Konu sırası olan sınıflar (5–8). */
export const hasWorksheetTopicOrder = (grade?: string | null): boolean =>
  PRIMARY_CONTENT_GRADES.some((option) => String(option) === grade);

/** Arama metni bir sınıf adıyla eşleşiyorsa sınıf kartları süzülür. */
export const matchesWorksheetGradeLabel = (
  grade: GradeValue,
  search: string,
): boolean =>
  // "8. Sınıf", "8.sınıf" ve "8 sınıf" aynı sayılır.
  matchesContentSearchText(
    grade === 'Mezun' ? 'Mezun' : `${grade} Sınıf`,
    search.replace(/\./g, ' '),
  );

/** Sınıf seçilmeden yazılan konu araması bütün yaprak testlerde yapılır. */
export const isWorksheetTopicSearch = (search: string): boolean => {
  const trimmed = search.trim();
  return (
    Boolean(trimmed) &&
    !WORKSHEET_GRADE_OPTIONS.some((grade) =>
      matchesWorksheetGradeLabel(grade, trimmed),
    )
  );
};

/** Adresteki filtrelerden içerik türü; türsüz açılış yaprak testlerdir. */
export const resolveContentTypeFromParams = (
  params: URLSearchParams,
): string => {
  const rawType = params.get('type') || params.get('category');
  if (rawType) return CONTENT_TYPE_MAPPING[rawType] || rawType;
  if (params.get('q')?.trim()) return 'all';
  const grade = params.get('grade');
  return !grade || hasWorksheetTopicOrder(grade) ? 'yaprak-test' : 'all';
};

export const normalizeWorksheetOutcome = (value?: string | null) =>
  value?.trim().replace(/\s+/g, ' ') || '';

const stripWorksheetMetaPrefix = (description?: string | null) => {
  const value = description || '';

  if (!value.startsWith(WORKSHEET_META_PREFIX)) {
    return value;
  }

  const lineBreakIndex = value.indexOf('\n');
  return lineBreakIndex === -1 ? '' : value.slice(lineBreakIndex + 1);
};

export const parseWorksheetMetadata = (
  description?: string | null,
): WorksheetMetadata => {
  const value = description || '';

  if (!value.startsWith(WORKSHEET_META_PREFIX)) {
    return {
      cleanDescription: value,
      order: null,
      outcome: null,
    };
  }

  const lineBreakIndex = value.indexOf('\n');
  const encodedMetadata =
    lineBreakIndex === -1
      ? value.slice(WORKSHEET_META_PREFIX.length)
      : value.slice(WORKSHEET_META_PREFIX.length, lineBreakIndex);
  const cleanDescription =
    lineBreakIndex === -1 ? '' : value.slice(lineBreakIndex + 1);

  try {
    const metadata = JSON.parse(encodedMetadata) as {
      order?: number;
      outcome?: string;
    };

    return {
      cleanDescription,
      order:
        typeof metadata.order === 'number' && metadata.order > 0
          ? metadata.order
          : null,
      outcome: normalizeWorksheetOutcome(metadata.outcome),
    };
  } catch {
    return {
      cleanDescription: stripWorksheetMetaPrefix(description),
      order: null,
      outcome: null,
    };
  }
};

export const getWorksheetVisibleDescription = (
  document: Pick<ContentDocument, 'description'>,
) => parseWorksheetMetadata(document.description).cleanDescription;

export const getWorksheetGradeValue = (grades?: GradeValue[] | null) =>
  Array.isArray(grades) && grades.length > 0
    ? grades.find(
        (grade) =>
          grade === 'Mezun' ||
          (typeof grade === 'number' &&
            Number.isFinite(grade) &&
            grade >= 5 &&
            grade <= 12),
      ) || null
    : null;

export const getWorksheetOrder = (
  document: Pick<ContentDocument, 'description' | 'title'>,
) => {
  const metadata = parseWorksheetMetadata(document.description);

  if (typeof metadata.order === 'number' && metadata.order > 0) {
    return metadata.order;
  }

  const suffixMatch = document.title?.match(WORKSHEET_TITLE_SUFFIX_PATTERN);
  const legacyMatch = document.title?.match(WORKSHEET_LEGACY_TITLE_PATTERN);
  const standardMatch = document.title?.match(WORKSHEET_STANDARD_TITLE_PATTERN);
  const parsedOrder = Number.parseInt(
    standardMatch?.[1] || suffixMatch?.[1] || legacyMatch?.[1] || '',
    10,
  );

  return Number.isFinite(parsedOrder) && parsedOrder > 0 ? parsedOrder : 0;
};

export const resolveWorksheetOutcome = (
  document: Pick<ContentDocument, 'description' | 'title'> & {
    grade?: GradeValue[] | null;
  },
): string => {
  const grade = getWorksheetGradeValue(document.grade);
  const metadata = parseWorksheetMetadata(document.description);
  const rawOutcome = metadata.outcome || '';
  const title = (document.title || '').trim();
  const desc = metadata.cleanDescription || '';
  const searchSource = `${title} ${desc}`.toLocaleLowerCase('tr');

  if (typeof grade === 'number' && WORKSHEET_OUTCOME_CATALOG[grade]) {
    const catalog = WORKSHEET_OUTCOME_CATALOG[grade];

    // 1. Direct full string match with catalog
    if (rawOutcome) {
      const trimmed = rawOutcome.trim();
      const directMatch = catalog.find(
        (item) =>
          item.full.toLocaleLowerCase('tr') === trimmed.toLocaleLowerCase('tr'),
      );
      if (directMatch) return directMatch.full;
    }

    // 2. Extract official MEB code from outcome (e.g., MAT.5.2.3. or M.8.3.3.1.)
    if (rawOutcome) {
      const codeMatch = rawOutcome.match(
        /(MAT\.\d+\.\d+\.\d+|M\.\d+\.\d+\.\d+\.\d+)/i,
      );
      if (codeMatch) {
        const normalizedCode = codeMatch[1].toUpperCase();
        const itemByCode = catalog.find(
          (item) =>
            item.code.replace(/\.?$/, '').toUpperCase() === normalizedCode,
        );
        if (itemByCode) return itemByCode.full;
      }
    }

    // 3. Fallbacks based on title & keywords
    if (grade === 8) {
      if (
        searchSource.includes('eşlik') ||
        searchSource.includes('eslik') ||
        searchSource.includes('benzerlik')
      ) {
        const match = catalog.find((item) => item.code.startsWith('M.8.3.3.1'));
        if (match) return match.full;
      }
      if (searchSource.includes('pisagor')) {
        const match = catalog.find((item) => item.code.startsWith('M.8.3.1.5'));
        if (match) return match.full;
      }
      if (searchSource.includes('birinci dereceden bir bilinmeyenli denklem')) {
        const match = catalog.find((item) => item.code.startsWith('M.8.2.2.1'));
        if (match) return match.full;
      }
      if (searchSource.includes('cebirsel ifade')) {
        const match = catalog.find((item) => item.code.startsWith('M.8.2.1.1'));
        if (match) return match.full;
      }
      if (searchSource.includes('eğim') || searchSource.includes('egim')) {
        const match = catalog.find((item) => item.code.startsWith('M.8.2.2.6'));
        if (match) return match.full;
      }
      if (
        searchSource.includes('doğrusal denklemler') ||
        searchSource.includes('dogrusal')
      ) {
        const match = catalog.find((item) => item.code.startsWith('M.8.2.2.5'));
        if (match) return match.full;
      }
    }

    if (grade === 7) {
      if (
        searchSource.includes('açıortay') ||
        searchSource.includes('aciortay')
      ) {
        const match = catalog.find((item) => item.code.startsWith('M.7.3.1.1'));
        if (match) return match.full;
      }
      if (searchSource.includes('genel tekrar')) {
        const match = catalog.find((item) => item.code.startsWith('M.7.1.3.5'));
        if (match) return match.full;
      }
      if (
        searchSource.includes('çember') ||
        searchSource.includes('cember') ||
        searchSource.includes('daire')
      ) {
        const match = catalog.find((item) => item.code.startsWith('M.7.3.3.1'));
        if (match) return match.full;
      }
      if (searchSource.includes('çokgen') || searchSource.includes('cokgen')) {
        const match = catalog.find((item) => item.code.startsWith('M.7.3.2.1'));
        if (match) return match.full;
      }
    }

    if (grade === 6) {
      if (
        (searchSource.includes('dörtgen') ||
          searchSource.includes('dortgen') ||
          searchSource.includes('çokgen')) &&
        (searchSource.includes('açı') || searchSource.includes('aci'))
      ) {
        const match = catalog.find((item) => item.code.startsWith('MAT.6.3.4'));
        if (match) return match.full;
      }
    }

    if (grade === 5) {
      if (
        (searchSource.includes('kesir') || searchSource.includes('ondalık')) &&
        (searchSource.includes('karşılaştırma') ||
          searchSource.includes('sıralama'))
      ) {
        const match = catalog.find((item) => item.code.startsWith('MAT.5.1.4'));
        if (match) return match.full;
      }
      if (searchSource.includes('örüntü') || searchSource.includes('oruntu')) {
        const match = catalog.find((item) => item.code.startsWith('MAT.5.2.3'));
        if (match) return match.full;
      }
      if (
        searchSource.includes('değişme') ||
        searchSource.includes('birleşme') ||
        searchSource.includes('dağılma') ||
        searchSource.includes('eşitliğin korunumu')
      ) {
        const match = catalog.find((item) => item.code.startsWith('MAT.5.2.1'));
        if (match) return match.full;
      }
      if (searchSource.includes('kategorik veri')) {
        const match = catalog.find((item) => item.code.startsWith('MAT.5.5.2'));
        if (match) return match.full;
      }
    }

    // 4. Strip hour suffixes (e.g. "(5 Saat)") and check catalog
    if (rawOutcome) {
      const cleanOutcome = rawOutcome
        .replace(/\s*\(\s*\d+\s*Saat\s*\)/gi, '')
        .trim()
        .toLocaleLowerCase('tr');
      const cleanMatch = catalog.find(
        (item) =>
          item.full.toLocaleLowerCase('tr').startsWith(cleanOutcome) ||
          cleanOutcome.startsWith(item.full.toLocaleLowerCase('tr')),
      );
      if (cleanMatch) return cleanMatch.full;
    }
  }

  // Fallback to existing outcome or text
  if (rawOutcome) {
    return rawOutcome;
  }

  return (
    normalizeWorksheetOutcome(metadata.cleanDescription) ||
    normalizeWorksheetOutcome(document.title) ||
    DEFAULT_WORKSHEET_OUTCOME
  );
};

export const getWorksheetOutcomeLabel = (
  document: Pick<ContentDocument, 'description' | 'title'> & {
    grade?: GradeValue[] | null;
  },
) => {
  return resolveWorksheetOutcome(document);
};

import type { ContentSortOrder } from '@/features/content/types';

export const getWorksheetOutcomeCatalogIndex = (
  grade: GradeValue | null,
  outcome: string,
): number => {
  if (typeof grade !== 'number' || !WORKSHEET_OUTCOME_CATALOG[grade]) {
    return 9999;
  }

  const catalog = WORKSHEET_OUTCOME_CATALOG[grade];
  const normalized = outcome.trim().toLocaleLowerCase('tr');
  const directIdx = catalog.findIndex(
    (item) => item.full.toLocaleLowerCase('tr') === normalized,
  );
  if (directIdx !== -1) {
    return directIdx;
  }

  const codeMatch = outcome.match(
    /(MAT\.\d+\.\d+\.\d+|M\.\d+\.\d+\.\d+\.\d+)/i,
  );
  if (codeMatch) {
    const code = codeMatch[1].toUpperCase();
    const codeIdx = catalog.findIndex(
      (item) => item.code.replace(/\.?$/, '').toUpperCase() === code,
    );
    if (codeIdx !== -1) {
      return codeIdx;
    }
  }

  return 9999;
};

const getComparableGradeNumber = (grade: GradeValue | null): number => {
  if (typeof grade === 'number' && Number.isFinite(grade)) {
    return grade;
  }
  if (grade === 'Mezun') {
    return 13;
  }
  return 99;
};

export const sortWorksheetDocuments = (
  documents: ContentDocument[],
  sortBy: ContentSortOrder = 'curriculum',
) =>
  [...documents].sort((left, right) => {
    const leftGrade = getWorksheetGradeValue(left.grade);
    const rightGrade = getWorksheetGradeValue(right.grade);
    const leftOutcome = resolveWorksheetOutcome({
      ...left,
      grade: left.grade,
    });
    const rightOutcome = resolveWorksheetOutcome({
      ...right,
      grade: right.grade,
    });
    const leftOutcomeIdx = getWorksheetOutcomeCatalogIndex(
      leftGrade,
      leftOutcome,
    );
    const rightOutcomeIdx = getWorksheetOutcomeCatalogIndex(
      rightGrade,
      rightOutcome,
    );
    const leftOrder = getWorksheetOrder(left);
    const rightOrder = getWorksheetOrder(right);

    if (sortBy === 'newest') {
      const leftTime = left.created_at
        ? new Date(left.created_at).getTime()
        : 0;
      const rightTime = right.created_at
        ? new Date(right.created_at).getTime()
        : 0;

      // 60 saniyeden fazla fark varsa doğrudan yüklenme tarihine göre (en yeni üstte) sırala
      if (Math.abs(rightTime - leftTime) > 60_000) {
        return rightTime - leftTime;
      }

      // Aynı toplu yüklemede eklenen testlerde ileri hafta/kazanım ve yüksek test numarası üstte olsun
      if (
        leftOutcomeIdx !== rightOutcomeIdx &&
        leftOutcomeIdx < 9999 &&
        rightOutcomeIdx < 9999
      ) {
        return rightOutcomeIdx - leftOutcomeIdx;
      }

      if (leftOrder !== rightOrder) {
        return rightOrder - leftOrder;
      }

      if (rightTime !== leftTime) {
        return rightTime - leftTime;
      }
    }

    if (sortBy === 'downloads' || sortBy === 'views' || sortBy === 'likes') {
      const metricDiff = (right[sortBy] || 0) - (left[sortBy] || 0);
      if (metricDiff !== 0) {
        return metricDiff;
      }
    }

    const gradeDiff =
      getComparableGradeNumber(leftGrade) -
      getComparableGradeNumber(rightGrade);
    if (gradeDiff !== 0) {
      return gradeDiff;
    }

    if (leftOutcomeIdx !== rightOutcomeIdx) {
      return leftOutcomeIdx - rightOutcomeIdx;
    }

    if (leftOutcome !== rightOutcome) {
      return leftOutcome.localeCompare(rightOutcome, 'tr');
    }

    const leftHasOrder = leftOrder > 0;
    const rightHasOrder = rightOrder > 0;

    if (leftHasOrder && rightHasOrder && leftOrder !== rightOrder) {
      return leftOrder - rightOrder;
    }

    if (leftHasOrder !== rightHasOrder) {
      return leftHasOrder ? -1 : 1;
    }

    return left.title.localeCompare(right.title, 'tr');
  });
