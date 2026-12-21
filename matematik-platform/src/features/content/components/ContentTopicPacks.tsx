'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  FolderTree,
  Video,
} from 'lucide-react';
import ContentCard from '@/features/content/components/ContentCard';
import { getWorksheetTitleTopic } from '@/features/content/worksheet';
import {
  getWorksheetGradeValue,
  getWorksheetOutcomeCatalogIndex,
  getWorksheetOutcomeLabel,
  sortWorksheetDocuments,
} from '@/features/content/worksheet-display';
import type {
  ContentPageUser,
  ContentSortOrder,
} from '@/features/content/types';
import type { ContentDocument } from '@/types';

type ContentTopicPacksProps = {
  documents: ContentDocument[];
  isCompleted: (docId: string) => boolean;
  isFavorite: (docId: string) => boolean;
  isLiked: (docId: string) => boolean;
  onDelete: (content: ContentDocument) => void | Promise<void>;
  onDownload: (content: ContentDocument) => void | Promise<void>;
  onEdit: (content: ContentDocument) => void;
  onOpenComments: (content: ContentDocument) => void | Promise<void>;
  onPreview: (content: ContentDocument) => void;
  onToggleCompleted: (content: ContentDocument) => void | Promise<void>;
  onToggleFavorite: (docId: string) => void;
  onToggleLike: (content: ContentDocument) => void | Promise<void>;
  sortBy?: ContentSortOrder;
  user: ContentPageUser | null;
};

type TopicGroup = {
  catalogIndex: number;
  completedCount: number;
  documents: ContentDocument[];
  latestTime: number;
  testsCount: number;
  topicName: string;
  videosCount: number;
  worksheetsCount: number;
};

function resolvePackTopicName(doc: ContentDocument): string {
  const outcome = getWorksheetOutcomeLabel(doc);
  if (outcome) {
    return getWorksheetTitleTopic({ outcome });
  }
  if (doc.learning_outcome?.trim()) {
    return getWorksheetTitleTopic({ outcome: doc.learning_outcome });
  }

  const rawDesc = doc.description?.trim().replace(/\s+/g, ' ') || '';
  const isShortTopicLabel =
    rawDesc.length > 0 &&
    rawDesc.length <= 68 &&
    !/^\d{4}\s*-\s*\d{4}/.test(rawDesc) &&
    !/[.,;].*[.,;]/.test(rawDesc);

  if (isShortTopicLabel) {
    return getWorksheetTitleTopic({ subject: rawDesc });
  }

  if (
    doc.type === 'deneme-sinav' ||
    /yazılı|ortak sınav|senaryo/i.test(doc.title)
  ) {
    return 'Yazılı Hazırlık ve Ortak Sınavlar';
  }

  const titleSegments = doc.title
    .split(/\s+-\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (titleSegments.length >= 2) {
    const candidate = titleSegments[1]
      .replace(/\s*\(Test-\d+\)\s*$/i, '')
      .trim();
    if (
      candidate &&
      candidate.length <= 68 &&
      !/^yaprak test/i.test(candidate)
    ) {
      return candidate;
    }
  }

  return 'Genel Matematik';
}

export default function ContentTopicPacks({
  documents,
  isCompleted,
  isFavorite,
  isLiked,
  onDelete,
  onDownload,
  onEdit,
  onOpenComments,
  onPreview,
  onToggleCompleted,
  onToggleFavorite,
  onToggleLike,
  sortBy = 'curriculum',
  user,
}: ContentTopicPacksProps) {
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());

  // Group documents by topic
  const topicGroups = useMemo<TopicGroup[]>(() => {
    const map = new Map<string, ContentDocument[]>();

    for (const doc of documents) {
      const topic = resolvePackTopicName(doc);

      const existing = map.get(topic) || [];
      existing.push(doc);
      map.set(topic, existing);
    }

    const groups = Array.from(map.entries()).map(([topicName, docs]) => {
      const sortedDocs = sortWorksheetDocuments(docs, sortBy);
      const worksheetsCount = sortedDocs.filter(
        (d) => d.type === 'yaprak-test' || d.type === 'ders-notlari',
      ).length;
      const videosCount = sortedDocs.filter(
        (d) => d.type === 'ders-videolari' || Boolean(d.video_url),
      ).length;
      const testsCount = sortedDocs.filter((d) =>
        ['deneme-sinav', 'deneme', 'sinav', 'test'].includes(d.type),
      ).length;
      const completedCount = sortedDocs.filter((d) => isCompleted(d.id)).length;
      const catalogIndex = sortedDocs.reduce((minIdx, d) => {
        const g = getWorksheetGradeValue(d.grade);
        const out = getWorksheetOutcomeLabel(d);
        return Math.min(minIdx, getWorksheetOutcomeCatalogIndex(g, out));
      }, 9999);
      const latestTime = sortedDocs.reduce((maxT, d) => {
        const t = d.created_at ? new Date(d.created_at).getTime() : 0;
        return Math.max(maxT, t);
      }, 0);

      return {
        catalogIndex,
        completedCount,
        documents: sortedDocs,
        latestTime,
        testsCount,
        topicName,
        videosCount,
        worksheetsCount,
      };
    });

    return groups.sort((left, right) => {
      if (sortBy === 'newest') {
        if (Math.abs(right.latestTime - left.latestTime) > 60_000) {
          return right.latestTime - left.latestTime;
        }
        if (left.catalogIndex !== right.catalogIndex) {
          return right.catalogIndex - left.catalogIndex;
        }
      }

      if (left.catalogIndex !== right.catalogIndex) {
        return left.catalogIndex - right.catalogIndex;
      }

      return left.topicName.localeCompare(right.topicName, 'tr');
    });
  }, [documents, isCompleted, sortBy]);

  const toggleExpand = (topicName: string) => {
    setExpandedTopics((current) => {
      const next = new Set(current);
      if (next.has(topicName)) {
        next.delete(topicName);
      } else {
        next.add(topicName);
      }
      return next;
    });
  };

  if (topicGroups.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-900/60 p-12 text-center backdrop-blur-md">
        <FolderTree className="mx-auto h-12 w-12 text-slate-500 mb-3" />
        <p className="text-slate-700 dark:text-slate-300 font-semibold">
          Bu filtrelere uygun konu seti bulunamadı.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {topicGroups.map((group, groupIdx) => {
        const isExpanded =
          expandedTopics.has(group.topicName) || groupIdx === 0;
        const totalDocs = group.documents.length;
        const progressPercent =
          totalDocs > 0
            ? Math.round((group.completedCount / totalDocs) * 100)
            : 0;

        return (
          <div
            key={group.topicName}
            className="overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-slate-900/60 shadow-xl backdrop-blur-xl transition-all"
          >
            {/* Header / Click to expand */}
            <button
              type="button"
              onClick={() => toggleExpand(group.topicName)}
              className="flex w-full flex-col gap-4 p-5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg shadow-purple-500/20 bg-brand-secondary text-slate-950 dark:text-slate-950">
                  <FolderTree className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h3 className="font-display min-w-0 break-words line-clamp-2 text-base sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-300">
                      {group.topicName}
                    </h3>
                    <span className="shrink-0 rounded-full border border-purple-400/30 bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-200 px-2.5 py-0.5 text-xs font-semibold">
                      {totalDocs} Doküman
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    {group.worksheetsCount > 0 && (
                      <span className="flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-cyan-500 dark:text-cyan-400" />
                        {group.worksheetsCount} Test / Not
                      </span>
                    )}
                    {group.videosCount > 0 && (
                      <span className="flex items-center gap-1">
                        <Video className="h-3.5 w-3.5 text-red-500 dark:text-red-400" />
                        {group.videosCount} Video
                      </span>
                    )}
                    {group.testsCount > 0 && (
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-accent-success-ink dark:text-emerald-400" />
                        {group.testsCount} Deneme
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress & Toggle */}
              <div className="flex items-center justify-between sm:justify-end gap-5">
                <div className="min-w-[140px] text-right">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    <span className="flex items-center gap-1 text-accent-success-ink dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {group.completedCount} / {totalDocs}
                    </span>
                    <span>%{progressPercent}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800/80 p-2 text-slate-600 dark:text-slate-300 transition-transform">
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </div>
              </div>
            </button>

            {/* Pack contents accordion */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="border-t border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-950/30 p-4 sm:p-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {group.documents.map((doc, idx) => (
                      <ContentCard
                        key={doc.id}
                        content={doc}
                        index={idx}
                        isFavorite={isFavorite(doc.id)}
                        isLiked={isLiked(doc.id)}
                        isCompleted={isCompleted(doc.id)}
                        onToggleCompleted={onToggleCompleted}
                        onDelete={onDelete}
                        onDownload={onDownload}
                        onEdit={onEdit}
                        onOpenComments={onOpenComments}
                        onPreview={onPreview}
                        onToggleFavorite={onToggleFavorite}
                        onToggleLike={onToggleLike}
                        user={user}
                        viewMode="grid"
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
