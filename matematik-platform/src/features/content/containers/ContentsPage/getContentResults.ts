import type { AppUser, ContentDocument } from '@/types';

import { CONTENT_TYPE_MAPPING } from '@/features/content/constants';
import { useContentCompletion } from '@/features/content/hooks/useContentCompletion';
import { useCloudFavorites } from '@/features/content/hooks/useCloudFavorites';

import type {
  ContentGradeFilter,
  ContentQuickFilter,
  ContentSortOrder,
} from '@/features/content/types';

import {
  matchesContentSearchText,
  normalizeContentSearchText,
} from '@/features/content/utils';
import {
  getWorksheetVisibleDescription,
  isSecondaryContentGrade,
  isWorksheetType,
  resolveWorksheetOutcome,
  sortWorksheetDocuments,
  WORKSHEET_GRADE_OPTIONS,
} from '@/features/content/worksheet-display';
import {
  isCurriculumTopic,
  matchesCurriculumDocument,
} from '@/features/content/curriculum-coverage';
import { type WorksheetCatalogItem } from '@/features/content/worksheet-catalog';

import { WorksheetGradeSelection } from './helpers';

type GetContentResultsProps = {
  documents: ContentDocument[];
  totalCount?: number;
  debouncedSearch?: string;
  quickFilter: ContentQuickFilter;
  isFavorite: ReturnType<typeof useCloudFavorites>['isFavorite'];
  isCompleted: ReturnType<typeof useContentCompletion>['isCompleted'];
  searchTerm: string;
  selectedGrade: ContentGradeFilter;
  selectedType: string;
  sortBy: ContentSortOrder;
  selectedWorksheetGrade: WorksheetGradeSelection | null;
  worksheetDocuments: ContentDocument[];
  worksheetOutcomeCatalog: Record<number, WorksheetCatalogItem[]>;
  worksheetSortBy: ContentSortOrder;
  selectedWorksheetOutcome: string | null;
  isWorksheetBrowser: boolean;
  showSecondaryWorksheetGrades?: boolean;
  user: AppUser | null;
};

const matchesQuickFilter = (
  document: ContentDocument,
  quickFilter: ContentQuickFilter,
  isFavorite: GetContentResultsProps['isFavorite'],
  isCompleted: GetContentResultsProps['isCompleted'],
): boolean => {
  if (quickFilter === 'favorites' && !isFavorite(document.id)) {
    return false;
  }
  if (quickFilter === 'completed' && !isCompleted(document.id)) {
    return false;
  }
  if (
    quickFilter === 'with_solution' &&
    !document.solution_url &&
    !document.answer_key_text
  ) {
    return false;
  }
  if (
    quickFilter === 'with_video' &&
    !document.video_url &&
    document.type !== 'ders-videolari'
  ) {
    return false;
  }
  return true;
};

const matchesDocumentSearch = (
  document: ContentDocument,
  searchTerm: string,
  resolvedOutcome?: string | null,
): boolean => {
  const normalizedQuery = normalizeContentSearchText(searchTerm);
  if (!normalizedQuery) return true;

  const visibleDescription = getWorksheetVisibleDescription(document);
  const fields = [
    document.title,
    visibleDescription,
    document.learning_outcome,
    resolvedOutcome,
  ];

  return fields.some(
    (field) => Boolean(field) && matchesContentSearchText(field, normalizedQuery),
  );
};

export function getContentResults({
  documents,
  totalCount = 0,
  debouncedSearch = '',
  quickFilter,
  isFavorite,
  isCompleted,
  searchTerm,
  selectedGrade,
  selectedType,
  sortBy,
  selectedWorksheetGrade,
  worksheetDocuments,
  worksheetOutcomeCatalog,
  worksheetSortBy,
  selectedWorksheetOutcome,
  isWorksheetBrowser,
  showSecondaryWorksheetGrades = false,
  user,
}: GetContentResultsProps) {
  const trimmedSearch = searchTerm.trim();

  const rawFilteredContents = documents.filter((content) => {
    if (!matchesQuickFilter(content, quickFilter, isFavorite, isCompleted)) {
      return false;
    }
    if (!trimmedSearch) return true;

    const normalizedSelectedType =
      CONTENT_TYPE_MAPPING[selectedType] || selectedType;
    if (
      typeof selectedGrade === 'number' &&
      isCurriculumTopic(selectedGrade, trimmedSearch) &&
      (normalizedSelectedType === 'ders-notlari' ||
        normalizedSelectedType === 'yaprak-test')
    ) {
      return matchesCurriculumDocument(
        content,
        selectedGrade,
        trimmedSearch,
        normalizedSelectedType,
      );
    }

    const mappedDocType = CONTENT_TYPE_MAPPING[content.type] || content.type;
    const resolvedOutcome = isWorksheetType(mappedDocType)
      ? resolveWorksheetOutcome(content)
      : null;

    return matchesDocumentSearch(content, trimmedSearch, resolvedOutcome);
  });

  const filteredContents =
    sortBy === 'curriculum'
      ? sortWorksheetDocuments(rawFilteredContents, 'curriculum')
      : rawFilteredContents;

  const filteredWorksheetGrades = WORKSHEET_GRADE_OPTIONS.filter((grade) => {
    if (!trimmedSearch) {
      return true;
    }

    const label = grade === 'Mezun' ? 'Mezun' : `${grade}. Sınıf`;
    return matchesContentSearchText(label, trimmedSearch);
  });

  const primaryWorksheetGrades = filteredWorksheetGrades.filter(
    (grade) => !isSecondaryContentGrade(grade),
  );
  const secondaryWorksheetGrades = filteredWorksheetGrades.filter((grade) =>
    isSecondaryContentGrade(grade),
  );
  const areSecondaryWorksheetGradesVisible =
    showSecondaryWorksheetGrades || Boolean(trimmedSearch);
  const visibleWorksheetGrades = areSecondaryWorksheetGradesVisible
    ? filteredWorksheetGrades
    : primaryWorksheetGrades;

  const curriculumWorksheetTopic =
    typeof selectedWorksheetGrade === 'number' &&
    isCurriculumTopic(selectedWorksheetGrade, trimmedSearch)
      ? trimmedSearch
      : null;

  const resolveOutcomeForGrade = (document: ContentDocument) =>
    resolveWorksheetOutcome({
      ...document,
      grade:
        document.grade ||
        (typeof selectedWorksheetGrade === 'number'
          ? [selectedWorksheetGrade]
          : null),
    });

  const matchingWorksheetDocuments = worksheetDocuments.filter((document) => {
    if (!matchesQuickFilter(document, quickFilter, isFavorite, isCompleted)) {
      return false;
    }

    if (
      curriculumWorksheetTopic &&
      typeof selectedWorksheetGrade === 'number'
    ) {
      return matchesCurriculumDocument(
        document,
        selectedWorksheetGrade,
        curriculumWorksheetTopic,
        'yaprak-test',
      );
    }

    if (!trimmedSearch) {
      return true;
    }

    const resolvedOutcome = resolveOutcomeForGrade(document);
    return matchesDocumentSearch(document, trimmedSearch, resolvedOutcome);
  });

  const worksheetDocumentGroups = matchingWorksheetDocuments.reduce<
    Record<string, ContentDocument[]>
  >((groups, document) => {
    const outcome = resolveOutcomeForGrade(document);
    groups[outcome] = [...(groups[outcome] || []), document];
    return groups;
  }, {});

  const worksheetCatalogOutcomes =
    selectedWorksheetGrade && typeof selectedWorksheetGrade === 'number'
      ? worksheetOutcomeCatalog[selectedWorksheetGrade] || []
      : [];
  const worksheetCatalogOutcomeMap = new Map(
    worksheetCatalogOutcomes.map((item, index) => [
      item.full,
      { ...item, index },
    ]),
  );

  const worksheetOutcomeEntries = Array.from(
    new Set([
      ...worksheetCatalogOutcomes.map((item) => item.full),
      ...Object.keys(worksheetDocumentGroups),
    ]),
  )
    .map((outcome) => ({
      catalogItem: worksheetCatalogOutcomeMap.get(outcome) || null,
      count: worksheetDocumentGroups[outcome]?.length || 0,
      documents: sortWorksheetDocuments(
        worksheetDocumentGroups[outcome] || [],
        worksheetSortBy,
      ),
      outcome,
    }))
    .filter(({ outcome, count }) =>
      curriculumWorksheetTopic
        ? count > 0
        : trimmedSearch
          ? count > 0 || matchesContentSearchText(outcome, trimmedSearch)
          : true,
    )
    .sort((left, right) => {
      if (left.catalogItem && right.catalogItem) {
        return left.catalogItem.index - right.catalogItem.index;
      }

      if (left.catalogItem || right.catalogItem) {
        return left.catalogItem ? -1 : 1;
      }

      return left.outcome.localeCompare(right.outcome, 'tr');
    });

  const filteredWorksheetTests = sortWorksheetDocuments(
    matchingWorksheetDocuments.filter((document) => {
      if (selectedWorksheetOutcome) {
        const docOutcome = resolveOutcomeForGrade(document);
        if (docOutcome !== selectedWorksheetOutcome) {
          return false;
        }
      }
      return true;
    }),
    worksheetSortBy,
  );

  const searchPlaceholder = isWorksheetBrowser
    ? selectedWorksheetGrade
      ? 'Test veya içerik ara...'
      : 'Sınıf düzeyi ara...'
    : 'İçerik ara...';

  const isLocalQuickFilter =
    quickFilter === 'favorites' || quickFilter === 'completed';
  const isSearchSyncPending =
    normalizeContentSearchText(searchTerm) !==
    normalizeContentSearchText(debouncedSearch);
  const serverTotalCount = Math.max(totalCount, documents.length);
  const hasUnloadedDocuments = documents.length < serverTotalCount;

  let resultLabel: string;
  let activeTotalResults: number;

  if (isWorksheetBrowser) {
    if (selectedWorksheetGrade) {
      activeTotalResults = filteredWorksheetTests.length;
      resultLabel = `${filteredWorksheetTests.length} içerik bulundu`;
    } else {
      activeTotalResults = visibleWorksheetGrades.length;
      resultLabel = `${visibleWorksheetGrades.length} sınıf düzeyi bulundu`;
    }
  } else if (isLocalQuickFilter || isSearchSyncPending) {
    activeTotalResults = filteredContents.length;
    resultLabel = hasUnloadedDocuments
      ? `${filteredContents.length} içerik (yüklenen ${documents.length}/${serverTotalCount} içinde)`
      : `${filteredContents.length} içerik bulundu`;
  } else {
    activeTotalResults = serverTotalCount;
    resultLabel =
      serverTotalCount > filteredContents.length
        ? `${serverTotalCount} içerik bulundu (${filteredContents.length} gösteriliyor)`
        : `${serverTotalCount} içerik bulundu`;
  }

  const worksheetGradeLabel =
    selectedWorksheetGrade === 'Mezun'
      ? 'Mezun'
      : selectedWorksheetGrade
        ? `${selectedWorksheetGrade}. Sınıf`
        : null;

  const profileHref = user?.isAdmin ? '/admin' : user ? '/profil' : '/';
  return {
    filteredContents,
    filteredWorksheetGrades,
    primaryWorksheetGrades,
    secondaryWorksheetGrades,
    visibleWorksheetGrades,
    areSecondaryWorksheetGradesVisible,
    matchingWorksheetDocuments,
    worksheetOutcomeEntries,
    filteredWorksheetTests,
    searchPlaceholder,
    resultLabel,
    activeTotalResults,
    worksheetGradeLabel,
    profileHref,
  } as const;
}
