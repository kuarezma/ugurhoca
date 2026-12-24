import type { AppUser, ContentDocument } from '@/types';
import type { Dispatch, SetStateAction } from 'react';
import { FolderOpen } from 'lucide-react';
import ContentCard from '@/features/content/components/ContentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

import { type ContentViewMode } from '@/features/content/components/ContentFilterBar';
import ContentTopicPacks from '@/features/content/components/ContentTopicPacks';
import { useContentCompletion } from '@/features/content/hooks/useContentCompletion';
import { useCloudFavorites } from '@/features/content/hooks/useCloudFavorites';

import type {
  ContentQuickFilter,
  ContentSortOrder,
} from '@/features/content/types';
import {
  groupWorksheetsByTopic,
  type WorksheetTopicPlan,
} from '@/features/content/worksheet-topics';

import { WorksheetGradeSelection } from './helpers';
import { WorksheetOutcomeFilters } from './WorksheetOutcomeFilters';
import { WorksheetTopicOverview } from './WorksheetTopicOverview';
import { WorksheetTopicSections } from './WorksheetTopicSections';
type WorksheetResultsProps = {
  worksheetOutcomeEntries: {
    catalogItem: {
      index: number;
      code: string;
      full: string;
      label: string;
    } | null;
    count: number;
    documents: ContentDocument[];
    outcome: string;
  }[];
  setSelectedWorksheetOutcome: Dispatch<SetStateAction<string | null>>;
  updateWorksheetBrowserUrl: (
    grade: WorksheetGradeSelection | null,
    outcome?: string | null,
  ) => void;
  selectedWorksheetGrade: WorksheetGradeSelection;
  selectedWorksheetOutcome: string | null;
  matchingWorksheetDocuments: ContentDocument[];
  searchTerm: string;
  filteredWorksheetTests: ContentDocument[];
  viewMode: ContentViewMode;
  isCompleted: ReturnType<typeof useContentCompletion>['isCompleted'];
  isFavorite: ReturnType<typeof useCloudFavorites>['isFavorite'];
  likedDocs: Set<string>;
  handleDeleteDocument: (content: ContentDocument) => void;
  handleDownloadDocument: (content: ContentDocument) => Promise<void>;
  handleOpenEdit: (content: ContentDocument) => void;
  handleOpenComments: (content: ContentDocument) => Promise<void>;
  handleOpenPreview: (content: ContentDocument) => void;
  toggleCompleted: ReturnType<typeof useContentCompletion>['toggleCompleted'];
  toggleFavorite: ReturnType<typeof useCloudFavorites>['toggleFavorite'];
  handleToggleLike: (content: ContentDocument) => Promise<void>;
  worksheetSortBy: ContentSortOrder;
  user: AppUser | null;
  worksheetGradeLabel: string | null;
  handleClearTopicFilter: () => void;
  quickFilter: ContentQuickFilter;
  worksheetTopicPlan?: WorksheetTopicPlan;
};

export function WorksheetResults({
  worksheetOutcomeEntries,
  setSelectedWorksheetOutcome,
  updateWorksheetBrowserUrl,
  selectedWorksheetGrade,
  selectedWorksheetOutcome,
  matchingWorksheetDocuments,
  searchTerm,
  filteredWorksheetTests,
  viewMode,
  isCompleted,
  isFavorite,
  likedDocs,
  handleDeleteDocument,
  handleDownloadDocument,
  handleOpenEdit,
  handleOpenComments,
  handleOpenPreview,
  toggleCompleted,
  toggleFavorite,
  handleToggleLike,
  worksheetSortBy,
  user,
  worksheetGradeLabel,
  handleClearTopicFilter,
  quickFilter,
  worksheetTopicPlan,
}: WorksheetResultsProps) {
  const hasTopicOrSearchFilter = Boolean(
    searchTerm.trim() || selectedWorksheetOutcome,
  );
  const clearTopicLabel =
    selectedWorksheetGrade === 'Mezun'
      ? 'Konu filtresini kaldır (Mezun içeriklerini gör)'
      : `Konu filtresini kaldır (${selectedWorksheetGrade}. sınıf içeriklerini gör)`;
  const gradeTopics =
    worksheetSortBy === 'curriculum' &&
    viewMode !== 'packs' &&
    typeof selectedWorksheetGrade === 'number'
      ? worksheetTopicPlan?.[selectedWorksheetGrade]
      : undefined;
  const isUnfiltered = !hasTopicOrSearchFilter && quickFilter === 'all';
  const topicSections =
    gradeTopics && typeof selectedWorksheetGrade === 'number'
      ? groupWorksheetsByTopic(
          filteredWorksheetTests,
          selectedWorksheetGrade,
          gradeTopics.topics,
          { keepEmptyCurrent: isUnfiltered && gradeTopics.period !== 'past' },
        )
      : [];

  const renderDocuments = (documents: ContentDocument[]) => (
    <div
      className={
        viewMode === 'list'
          ? 'space-y-4'
          : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7'
      }
    >
      {documents.map((content, index) => (
        <ContentCard
          key={content.id}
          content={content}
          index={index}
          isCompleted={isCompleted(content.id)}
          isFavorite={isFavorite(content.id)}
          isLiked={likedDocs.has(content.id)}
          onDelete={handleDeleteDocument}
          onDownload={handleDownloadDocument}
          onEdit={handleOpenEdit}
          onOpenComments={handleOpenComments}
          onPreview={handleOpenPreview}
          onToggleCompleted={toggleCompleted}
          onToggleFavorite={toggleFavorite}
          onToggleLike={handleToggleLike}
          user={user}
          viewMode={viewMode === 'list' ? 'list' : 'grid'}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {gradeTopics && isUnfiltered && filteredWorksheetTests.length > 0 && (
        <WorksheetTopicOverview
          sections={topicSections}
          gradeTopics={gradeTopics}
        />
      )}

      {/* Kazanım Hızlı Filtre Çipleri */}
      {worksheetOutcomeEntries.length > 0 && (
        <WorksheetOutcomeFilters
          setSelectedWorksheetOutcome={setSelectedWorksheetOutcome}
          updateWorksheetBrowserUrl={updateWorksheetBrowserUrl}
          selectedWorksheetGrade={selectedWorksheetGrade}
          selectedWorksheetOutcome={selectedWorksheetOutcome}
          matchingWorksheetDocuments={matchingWorksheetDocuments}
          worksheetOutcomeEntries={worksheetOutcomeEntries}
          searchTerm={searchTerm}
        />
      )}

      {/* İçerik Listesi */}
      {filteredWorksheetTests.length > 0 ? (
        viewMode === 'packs' ? (
          <ContentTopicPacks
            documents={filteredWorksheetTests}
            isCompleted={isCompleted}
            isFavorite={isFavorite}
            isLiked={(id) => likedDocs.has(id)}
            onDelete={handleDeleteDocument}
            onDownload={handleDownloadDocument}
            onEdit={handleOpenEdit}
            onOpenComments={handleOpenComments}
            onPreview={handleOpenPreview}
            onToggleCompleted={toggleCompleted}
            onToggleFavorite={toggleFavorite}
            onToggleLike={handleToggleLike}
            sortBy={worksheetSortBy}
            user={user}
          />
        ) : gradeTopics ? (
          <WorksheetTopicSections
            sections={topicSections}
            period={gradeTopics.period}
            isCompleted={isCompleted}
            renderDocuments={renderDocuments}
          />
        ) : (
          renderDocuments(filteredWorksheetTests)
        )
      ) : (
        <EmptyState
          tone="soft"
          icon={<FolderOpen className="h-6 w-6" aria-hidden="true" />}
          title={
            selectedWorksheetOutcome
              ? 'Bu kazanımda test bulunamadı'
              : searchTerm.trim()
                ? 'Aradığın konuda yaprak test bulunamadı'
                : `${worksheetGradeLabel} için içerik bulunamadı`
          }
          description={
            hasTopicOrSearchFilter
              ? 'Konu veya arama filtresini kaldırarak bu sınıf düzeyindeki tüm içerikleri görebilirsin.'
              : 'Bu sınıf düzeyine henüz yaprak test yüklenmemiş.'
          }
          action={
            hasTopicOrSearchFilter ? (
              <Button variant="secondary" onClick={handleClearTopicFilter}>
                {clearTopicLabel}
              </Button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
