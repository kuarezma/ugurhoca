import Image from 'next/image';
import type { ReactNode } from 'react';
import type {
  WorksheetGradeTopics,
  WorksheetTopicSection,
} from '@/features/content/worksheet-topics';
import type { ContentDocument } from '@/types';
import { getTopicSectionDomId, getTopicStatusLabel } from './topic-section';

type WorksheetTopicSectionsProps = {
  sections: WorksheetTopicSection[];
  period: WorksheetGradeTopics['period'];
  isCompleted: (documentId: string) => boolean;
  renderDocuments: (documents: ContentDocument[]) => ReactNode;
};

/** Testler konu konu, çizgiyle ayrılmış bölümler halinde. */
export function WorksheetTopicSections({
  sections,
  period,
  isCompleted,
  renderDocuments,
}: WorksheetTopicSectionsProps) {
  return (
    <div className="space-y-10">
      {sections.map(({ id, title, documents, topic }) => {
        const domId = getTopicSectionDomId(id);
        const isCurrent = topic?.status === 'current';
        const completedCount = documents.filter((document) =>
          isCompleted(document.id),
        ).length;
        const statusLabel =
          topic?.status && getTopicStatusLabel(topic.status, period);

        return (
          <section
            key={id}
            id={domId}
            aria-labelledby={`${domId}-baslik`}
            className={`scroll-mt-6 ${
              isCurrent
                ? 'rounded-3xl border-2 border-accent-fg bg-accent-bg p-3 sm:p-6'
                : 'border-t-2 border-border-default pt-5'
            }`}
          >
            <header className="mb-5 flex items-center gap-3 sm:gap-4">
              {topic?.scene && (
                <Image
                  src={`/images/konular/${topic.scene}.webp`}
                  alt=""
                  width={1200}
                  height={960}
                  sizes="(min-width: 640px) 96px, 72px"
                  className="h-auto w-[72px] shrink-0 sm:w-24"
                />
              )}
              <div className="min-w-0 flex-1">
                <h2
                  id={`${domId}-baslik`}
                  tabIndex={-1}
                  className="break-words font-display text-xl font-bold leading-tight text-primary outline-none sm:text-2xl"
                >
                  {title}
                </h2>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm font-semibold text-secondary">
                  {topic?.dateLabel && <span>{topic.dateLabel}</span>}
                  {documents.length > 0 && <span>{documents.length} test</span>}
                  {completedCount > 0 && (
                    <span className="text-tone-success-fg">
                      {completedCount} çözüldü
                    </span>
                  )}
                </p>
              </div>
              {statusLabel && (
                <span
                  className={`shrink-0 self-start rounded-full px-3 py-1 text-xs font-bold sm:self-center sm:text-sm ${
                    isCurrent
                      ? 'bg-action-primary-bg text-action-primary-fg'
                      : 'bg-surface-2 text-secondary'
                  }`}
                >
                  {statusLabel}
                </span>
              )}
            </header>
            {documents.length > 0 ? (
              renderDocuments(documents)
            ) : (
              <p className="text-secondary">
                Bu konunun testi henüz eklenmedi. Önceki konuların testleriyle
                tekrar yapabilirsin.
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
