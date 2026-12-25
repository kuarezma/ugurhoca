'use client';

import type { ContentDocument } from '@/types';

import {
  useState,
  useEffect,
  useCallback,
  Suspense,
  useRef,
  startTransition,
} from 'react';

import { useToast } from '@/components/Toast';
import RouteLoadingShell from '@/components/RouteLoadingShell';
import { type ContentViewMode } from '@/features/content/components/ContentFilterBar';
import { useContentCompletion } from '@/features/content/hooks/useContentCompletion';
import { useCloudFavorites } from '@/features/content/hooks/useCloudFavorites';

import type {
  ContentComment,
  ContentFormState,
  ContentGradeFilter,
  ContentPageUser,
  ContentQuickFilter,
  ContentSortOrder,
} from '@/features/content/types';

import {
  hasWorksheetTopicOrder,
  isSecondaryContentGrade,
  isWorksheetTopicSearch,
  isWorksheetType,
  resolveContentTypeFromParams,
} from '@/features/content/worksheet-display';
import {
  WORKSHEET_OUTCOME_CATALOG,
  type WorksheetCatalogItem,
} from '@/features/content/worksheet-catalog';

import {
  WorksheetGradeSelection,
  ContentsPageProps,
  EMPTY_CONTENT_DOCUMENTS,
  buildContentFeedFilterKey,
  parseWorksheetGradeParam,
} from './ContentsPage/helpers';
import { useContentDocumentState } from './ContentsPage/useContentDocumentState';
import { useContentFeed } from './ContentsPage/useContentFeed';
import { useWorksheetNavigation } from './ContentsPage/useWorksheetNavigation';
import { useContentPreview } from './ContentsPage/useContentPreview';
import { useContentInteractions } from './ContentsPage/useContentInteractions';
import { useContentQuickAdd } from './ContentsPage/useContentQuickAdd';
import { useContentEditing } from './ContentsPage/useContentEditing';
import { getContentResults } from './ContentsPage/getContentResults';
import { ContentsView } from './ContentsPage/ContentsView';

function ContentsPageInner({
  initialDocuments = EMPTY_CONTENT_DOCUMENTS,
  initialLoadSucceeded = true,
  initialGrade = 'all',
  initialTotalCount = 0,
  initialType = 'all',
  initialSearchParams = '',
  initialWorksheetDocuments = EMPTY_CONTENT_DOCUMENTS,
  initialWorksheetLoadSucceeded = false,
  worksheetTopicPlan,
}: ContentsPageProps) {
  const [searchParams, setSearchParams] = useState(
    () => new URLSearchParams(initialSearchParams),
  );
  const [urlFiltersReady, setUrlFiltersReady] = useState(false);
  const handleUrlFiltersChange = useCallback(
    (action: React.SetStateAction<URLSearchParams>) => {
      setUrlFiltersReady(true);
      setSearchParams((prev) => {
        const nextParams = typeof action === 'function' ? action(prev) : action;
        return prev.toString() === nextParams.toString() ? prev : nextParams;
      });
    },
    [],
  );
  const { showToast } = useToast();
  const hasTypeInUrl = searchParams.has('type') || searchParams.has('category');
  const typeFromUrl =
    hasTypeInUrl || urlFiltersReady
      ? resolveContentTypeFromParams(searchParams)
      : initialType;
  const worksheetGradeFromUrl =
    searchParams.get('grade') ||
    (!urlFiltersReady && initialGrade !== 'all' ? String(initialGrade) : null);
  const worksheetOutcomeFromUrl = searchParams.get('outcome');
  const searchFromUrl = searchParams.get('q') || '';
  const [user, setUser] = useState<ContentPageUser | null>(null);
  const [documents, setDocuments] =
    useState<ContentDocument[]>(initialDocuments);
  const [searchTerm, setSearchTerm] = useState(searchFromUrl);
  const [debouncedSearch, setDebouncedSearch] = useState(searchFromUrl);
  const appliedSearchRef = useRef(searchFromUrl);
  useEffect(() => {
    // Yalnız adres değişince uygulanır; ilk açılışta çalışırsa sayfa hazır olur
    // olmaz yazılan metni siler.
    if (appliedSearchRef.current === searchFromUrl) return;
    appliedSearchRef.current = searchFromUrl;
    // URL'den gelen q geciktirilmez; 300 ms fark boş durum düğmesini söküp ilk tıklamayı yutar.
    setSearchTerm(searchFromUrl);
    setDebouncedSearch(searchFromUrl);
  }, [searchFromUrl]);
  const [sortBy, setSortBy] = useState<ContentSortOrder>('newest');
  const [worksheetSortBy, setWorksheetSortBy] =
    useState<ContentSortOrder>('curriculum');
  const [quickFilter, setQuickFilter] = useState<ContentQuickFilter>('all');
  const [selectedGrade, setSelectedGrade] =
    useState<ContentGradeFilter>(initialGrade);
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [viewMode, setViewMode] = useState<ContentViewMode>('grid');
  const [likedDocs, setLikedDocs] = useState<Set<string>>(new Set());
  const { isFavorite, toggleFavorite } = useCloudFavorites(user?.id);
  const {
    completedDocIds: _completedDocIds,
    isCompleted,
    toggleCompleted,
  } = useContentCompletion(user?.id);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const [showComments, setShowComments] = useState<string | null>(null);
  const [comments, setComments] = useState<ContentComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<ContentFormState>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<ContentDocument | null>(null);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [editDoc, setEditDoc] = useState<ContentDocument | null>(null);
  const [editFormData, setEditFormData] = useState<ContentFormState>({});
  const [isEditing, setIsEditing] = useState(false);
  const [editSuccess, setEditSuccess] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [contentLoadError, setContentLoadError] = useState<string | null>(null);
  const [worksheetDocuments, setWorksheetDocuments] = useState<
    ContentDocument[]
  >(initialWorksheetDocuments);
  const [worksheetOutcomeCatalog, setWorksheetOutcomeCatalog] = useState<
    Record<number, WorksheetCatalogItem[]>
  >(WORKSHEET_OUTCOME_CATALOG);
  const initialWorksheetGrade = isWorksheetType(initialType)
    ? parseWorksheetGradeParam(
        initialGrade === 'all' ? null : String(initialGrade),
      )
    : null;
  const [worksheetCatalogLoading, setWorksheetCatalogLoading] = useState(false);
  const [worksheetLoading, setWorksheetLoading] = useState(
    Boolean(initialWorksheetGrade) && !initialWorksheetLoadSucceeded,
  );
  const [selectedWorksheetGrade, setSelectedWorksheetGrade] =
    useState<WorksheetGradeSelection | null>(initialWorksheetGrade);
  const [selectedWorksheetOutcome, setSelectedWorksheetOutcome] = useState<
    string | null
  >(new URLSearchParams(initialSearchParams).get('outcome'));
  const [showSecondaryWorksheetGrades, setShowSecondaryWorksheetGrades] =
    useState(false);
  const [loadedFeedKey, setLoadedFeedKey] = useState<string>(() =>
    initialLoadSucceeded && !isWorksheetType(initialType)
      ? buildContentFeedFilterKey({
          grade: initialGrade,
          type: initialType,
          quickFilter: 'all',
          searchTerm: '',
          sortBy: 'newest',
        })
      : '',
  );
  const [hasMore, setHasMore] = useState(
    initialDocuments.length < initialTotalCount,
  );
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [deleteCandidate, setDeleteCandidate] =
    useState<ContentDocument | null>(null);
  const [deleting, setDeleting] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const loadRequestIdRef = useRef(0);
  const worksheetRequestIdRef = useRef(0);
  const appliedWorksheetLinkRef = useRef<string | null>(
    initialWorksheetLoadSucceeded && initialWorksheetGrade
      ? `${initialWorksheetGrade}:${new URLSearchParams(initialSearchParams).get('outcome')?.trim() || ''}`
      : null,
  );
  const isWorksheetBrowser = isWorksheetType(selectedType);
  const isWorksheetSearch =
    isWorksheetBrowser &&
    !selectedWorksheetGrade &&
    isWorksheetTopicSearch(searchTerm);
  // Konu araması sonuçları genel liste görünümünde, bütün sınıflardan gelir.
  const showsWorksheetHierarchy = isWorksheetBrowser && !isWorksheetSearch;
  const feedGrade = isWorksheetSearch ? 'all' : selectedGrade;
  useEffect(() => {
    if (!isWorksheetSearch) setContentLoadError(null);
  }, [isWorksheetSearch]);

  const {
    ensureWorksheetOutcomeCatalog,
    applyDocumentPatch,
    removeDocumentFromState,
  } = useContentDocumentState({
    worksheetOutcomeCatalog,
    setWorksheetCatalogLoading,
    setWorksheetOutcomeCatalog,
    setDocuments,
    setWorksheetDocuments,
    setPreviewDoc,
    setEditDoc,
  });

  const { loadDocuments } = useContentFeed({
    loadRequestIdRef,
    setLoading,
    setContentLoadError,
    setDocuments,
    setHasMore,
    setTotalCount,
    setLoadedFeedKey,
    initialLoadSucceeded,
    initialGrade,
    initialType,
    initialTotalCount,
    initialDocuments,
    worksheetGradeFromUrl,
    setSelectedGrade,
    typeFromUrl,
    selectedType,
    setSelectedType,
    // Yazım sürerken aramasız bütün testler istenmesin.
    isWorksheetBrowser:
      isWorksheetBrowser &&
      !(isWorksheetSearch && isWorksheetTopicSearch(debouncedSearch)),
    quickFilter,
    debouncedSearch,
    sortBy,
    selectedGrade: feedGrade,
    setPage,
    hasMore,
    loading,
    page,
    loadMoreRef,
    setUser,
  });

  const {
    resetWorksheetHierarchy,
    loadWorksheetGradeDocuments,
    refreshSelectedWorksheetGrade,
    handleTypeChange,
    updateWorksheetBrowserUrl,
  } = useWorksheetNavigation({
    worksheetRequestIdRef,
    setSelectedWorksheetGrade,
    setSelectedWorksheetOutcome,
    setWorksheetDocuments,
    setWorksheetLoading,
    isWorksheetBrowser,
    setContentLoadError,
    ensureWorksheetOutcomeCatalog,
    selectedWorksheetGrade,
    setSelectedType,
    appliedWorksheetLinkRef,
    worksheetGradeFromUrl,
    worksheetOutcomeFromUrl,
    worksheetLoading,
    onUrlFiltersChange: handleUrlFiltersChange,
  });

  const handledRequestedDocIdRef = useRef<string | null>(null);
  // Önizlemenin geçmiş yönetimi tek noktadan yürür: URL tek doğruluk kaynağıdır.
  // `previewHistoryRef` bizim pushState ile eklediğimiz kaydın doc id'sini tutar;
  // `previewUrlSyncedRef` ise `?id=` parametresinin router'a yansıdığını doğrular.
  // İkincisi olmadan, açılış ile useSearchParams güncellemesi arasındaki boşlukta
  // "URL'de id yok" görünüp modal daha açılır açılmaz kapanırdı.
  const previewHistoryRef = useRef<string | null>(null);
  const previewUrlSyncedRef = useRef(false);
  const previewDocRef = useRef<ContentDocument | null>(null);

  const { handleOpenPreview, handleClosePreview, retryPreview } =
    useContentPreview({
      previewDocRef,
      previewDoc,
      setShowAnswerKey,
      handledRequestedDocIdRef,
      setPreviewDoc,
      applyDocumentPatch,
      user,
      previewHistoryRef,
      previewUrlSyncedRef,
      searchParams,
      documents,
      worksheetDocuments,
      setContentLoadError,
    });

  const {
    handleDownloadDocument,
    handleToggleLike,
    handleOpenComments,
    handleCloseComments,
    handleCommentSubmit,
  } = useContentInteractions({
    applyDocumentPatch,
    setPreviewDoc,
    user,
    likedDocs,
    setLikedDocs,
    setShowComments,
    setNewComment,
    setComments,
    newComment,
    showComments,
    documents,
    worksheetDocuments,
  });

  const {
    handleQuickAddOpen,
    handleQuickAddChange,
    handleQuickAddFileUpload,
    handleQuickAddSubmit,
  } = useContentQuickAdd({
    ensureWorksheetOutcomeCatalog,
    selectedWorksheetGrade,
    selectedGrade,
    user,
    setFormData,
    selectedType,
    isWorksheetBrowser,
    selectedWorksheetOutcome,
    setShowModal,
    setIsSubmitting,
    showToast,
    isSubmitting,
    formData,
    setDocuments,
    refreshSelectedWorksheetGrade,
    setSuccess,
  });

  const {
    handleOpenEdit,
    handleEditChange,
    handleEditFileUpload,
    handleEditSubmit,
    handleDeleteDocument,
    confirmDeleteDocument,
  } = useContentEditing({
    setEditDoc,
    setEditFormData,
    setEditSuccess,
    setIsEditing,
    showToast,
    editDoc,
    editFormData,
    applyDocumentPatch,
    selectedWorksheetGrade,
    refreshSelectedWorksheetGrade,
    setDeleteCandidate,
    deleteCandidate,
    setDeleting,
    removeDocumentFromState,
  });

  const handleClearTopicFilter = useCallback(() => {
    setSearchTerm('');
    setDebouncedSearch('');
    setSelectedWorksheetOutcome(null);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('q');
      url.searchParams.delete('outcome');
      if (isWorksheetBrowser && selectedWorksheetGrade) {
        url.searchParams.set('type', 'yaprak-test');
        url.searchParams.set('grade', String(selectedWorksheetGrade));
        appliedWorksheetLinkRef.current = `${String(selectedWorksheetGrade)}:`;
      }
      window.history.pushState({}, '', url.toString());
      handleUrlFiltersChange(new URLSearchParams(url.searchParams.toString()));
    }
  }, [handleUrlFiltersChange, isWorksheetBrowser, selectedWorksheetGrade]);

  const handleGradeChange = useCallback(
    (nextGrade: string) => {
      if (isWorksheetBrowser) {
        if (nextGrade === 'all') {
          resetWorksheetHierarchy();
          updateWorksheetBrowserUrl(null);
        } else {
          const parsedGrade =
            nextGrade === 'Mezun'
              ? 'Mezun'
              : (Number(nextGrade) as WorksheetGradeSelection);
          // Sınıf adı araması kartı bulmak içindi; testleri süzmesin.
          if (!isWorksheetTopicSearch(searchTerm)) setSearchTerm('');
          updateWorksheetBrowserUrl(parsedGrade);
          void loadWorksheetGradeDocuments(parsedGrade);
        }
        return;
      }

      const url = new URL(window.location.href);
      const isTopicGrade =
        selectedType === 'all' && hasWorksheetTopicOrder(nextGrade);
      const choseAllTypes = url.searchParams.get('type') === 'all';
      if (isTopicGrade && !choseAllTypes && !searchTerm.trim()) {
        const parsedGrade = Number(nextGrade);
        url.searchParams.set('type', 'yaprak-test');
        url.searchParams.set('grade', nextGrade);
        // Kutudan silinen arama adreste kalmasın.
        url.searchParams.delete('q');
        url.searchParams.delete('outcome');
        appliedWorksheetLinkRef.current = `${nextGrade}:`;
        window.history.pushState({}, '', url.toString());
        // Adres ve seçim aynı anda değişmezse arada sınıf kartları görünür.
        handleUrlFiltersChange(new URLSearchParams(url.search));
        setSelectedType('yaprak-test');
        void loadWorksheetGradeDocuments(parsedGrade);
        return;
      }

      startTransition(() => {
        if (nextGrade === 'all') setSelectedGrade('all');
        else if (nextGrade === 'Mezun') setSelectedGrade('Mezun');
        else setSelectedGrade(Number(nextGrade));
      });

      if (nextGrade === 'all') {
        url.searchParams.delete('grade');
        // Türsüz ve sınıfsız adres yaprak testleri açar.
        url.searchParams.set('type', selectedType);
      } else {
        url.searchParams.set('grade', nextGrade);
        // Arama sürerken bütün türlerde kalınır.
        if (isTopicGrade) url.searchParams.set('type', 'all');
      }
      window.history.pushState({}, '', url.toString());
    },
    [
      handleUrlFiltersChange,
      isWorksheetBrowser,
      loadWorksheetGradeDocuments,
      resetWorksheetHierarchy,
      searchTerm,
      selectedType,
      updateWorksheetBrowserUrl,
    ],
  );

  const hasSecondaryGradeContent = documents.some(
    (doc) =>
      Array.isArray(doc.grade) &&
      doc.grade.some((grade) => isSecondaryContentGrade(grade)),
  );

  const {
    filteredContents,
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
  } = getContentResults({
    documents,
    totalCount,
    debouncedSearch,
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
    isWorksheetBrowser: showsWorksheetHierarchy,
    showSecondaryWorksheetGrades,
    user,
  });

  const currentFeedKey = buildContentFeedFilterKey({
    grade: feedGrade,
    type: selectedType,
    quickFilter,
    searchTerm: debouncedSearch,
    sortBy,
  });
  const isFeedSwitching =
    !showsWorksheetHierarchy &&
    !contentLoadError &&
    currentFeedKey !== loadedFeedKey;

  return (
    <ContentsView
      setSearchParams={handleUrlFiltersChange}
      isFeedSwitching={isFeedSwitching}
      profileHref={profileHref}
      user={user}
      selectedType={selectedType}
      selectedGrade={feedGrade}
      handleQuickAddOpen={handleQuickAddOpen}
      contentLoadError={contentLoadError}
      isWorksheetBrowser={showsWorksheetHierarchy}
      selectedWorksheetGrade={selectedWorksheetGrade}
      loadWorksheetGradeDocuments={loadWorksheetGradeDocuments}
      loadDocuments={loadDocuments}
      quickFilter={quickFilter}
      debouncedSearch={debouncedSearch}
      sortBy={sortBy}
      setSearchTerm={setSearchTerm}
      setQuickFilter={setQuickFilter}
      setWorksheetSortBy={setWorksheetSortBy}
      setSortBy={setSortBy}
      setViewMode={setViewMode}
      searchPlaceholder={searchPlaceholder}
      searchTerm={searchTerm}
      worksheetSortBy={worksheetSortBy}
      activeTotalResults={activeTotalResults}
      hasSecondaryGradeContent={hasSecondaryGradeContent}
      viewMode={viewMode}
      resetWorksheetHierarchy={resetWorksheetHierarchy}
      updateWorksheetBrowserUrl={updateWorksheetBrowserUrl}
      handleGradeChange={handleGradeChange}
      handleClearTopicFilter={handleClearTopicFilter}
      handleTypeChange={handleTypeChange}
      worksheetGradeLabel={worksheetGradeLabel}
      worksheetTopicPlan={worksheetTopicPlan}
      setSelectedWorksheetOutcome={setSelectedWorksheetOutcome}
      selectedWorksheetOutcome={selectedWorksheetOutcome}
      loading={loading}
      worksheetLoading={worksheetLoading}
      worksheetCatalogLoading={worksheetCatalogLoading}
      resultLabel={resultLabel}
      primaryWorksheetGrades={primaryWorksheetGrades}
      secondaryWorksheetGrades={secondaryWorksheetGrades}
      visibleWorksheetGrades={visibleWorksheetGrades}
      areSecondaryWorksheetGradesVisible={areSecondaryWorksheetGradesVisible}
      showSecondaryWorksheetGrades={showSecondaryWorksheetGrades}
      setShowSecondaryWorksheetGrades={setShowSecondaryWorksheetGrades}
      worksheetOutcomeEntries={worksheetOutcomeEntries}
      matchingWorksheetDocuments={matchingWorksheetDocuments}
      filteredWorksheetTests={filteredWorksheetTests}
      isCompleted={isCompleted}
      isFavorite={isFavorite}
      likedDocs={likedDocs}
      handleDeleteDocument={handleDeleteDocument}
      handleDownloadDocument={handleDownloadDocument}
      handleOpenEdit={handleOpenEdit}
      handleOpenComments={handleOpenComments}
      handleOpenPreview={handleOpenPreview}
      retryPreview={
        searchParams.has('id') || searchParams.has('doc')
          ? retryPreview
          : undefined
      }
      toggleCompleted={toggleCompleted}
      toggleFavorite={toggleFavorite}
      handleToggleLike={handleToggleLike}
      documents={documents}
      filteredContents={filteredContents}
      hasMore={hasMore}
      totalCount={totalCount}
      loadMoreRef={loadMoreRef}
      previewDoc={previewDoc}
      handleClosePreview={handleClosePreview}
      setShowAnswerKey={setShowAnswerKey}
      showAnswerKey={showAnswerKey}
      editDoc={editDoc}
      editFormData={editFormData}
      editSuccess={editSuccess}
      isEditing={isEditing}
      handleEditChange={handleEditChange}
      setEditDoc={setEditDoc}
      setEditSuccess={setEditSuccess}
      handleEditFileUpload={handleEditFileUpload}
      handleEditSubmit={handleEditSubmit}
      showModal={showModal}
      formData={formData}
      isSubmitting={isSubmitting}
      handleQuickAddChange={handleQuickAddChange}
      setShowModal={setShowModal}
      setSuccess={setSuccess}
      handleQuickAddFileUpload={handleQuickAddFileUpload}
      handleQuickAddSubmit={handleQuickAddSubmit}
      success={success}
      showComments={showComments}
      comments={comments}
      newComment={newComment}
      handleCloseComments={handleCloseComments}
      setNewComment={setNewComment}
      handleCommentSubmit={handleCommentSubmit}
      deleteCandidate={deleteCandidate}
      deleting={deleting}
      setDeleteCandidate={setDeleteCandidate}
      confirmDeleteDocument={confirmDeleteDocument}
    />
  );
}

export default function ContentsPage(props: ContentsPageProps) {
  return (
    <Suspense fallback={<RouteLoadingShell />}>
      <ContentsPageInner {...props} />
    </Suspense>
  );
}
