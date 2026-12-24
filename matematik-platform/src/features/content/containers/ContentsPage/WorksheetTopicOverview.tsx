import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import type {
  WorksheetGradeTopics,
  WorksheetTopicSection,
} from '@/features/content/worksheet-topics';
import { getTopicSectionDomId, getTopicStatusLabel } from './topic-section';

type WorksheetTopicOverviewProps = {
  sections: WorksheetTopicSection[];
  gradeTopics: WorksheetGradeTopics;
};

function goToSection(sectionId: string) {
  const section = document.getElementById(getTopicSectionDomId(sectionId));
  if (!section) return;
  // Kaydırma hızı ve üst boşluk globals.css'teki kök ayarlardan gelir.
  section.scrollIntoView({ block: 'start' });
  section.querySelector('h2')?.focus({ preventScroll: true });
}

/** Sayfanın başındaki özet: bu haftanın konusu ve bütün konular sırayla. */
export function WorksheetTopicOverview({
  sections,
  gradeTopics,
}: WorksheetTopicOverviewProps) {
  const pathRef = useRef<HTMLOListElement>(null);
  const currentRef = useRef<HTMLLIElement>(null);
  const current = sections.find(
    (section) => section.topic?.status === 'current',
  );
  const currentId = current?.id;

  useEffect(() => {
    const path = pathRef.current;
    const item = currentRef.current;
    if (!path || !item) return;
    // Yalnız konu şeridi kayar; sayfanın kendisi yerinden oynamaz.
    path.scrollLeft =
      item.offsetLeft - (path.clientWidth - item.clientWidth) / 2;
  }, [currentId]);

  return (
    <div className="study-panel overflow-hidden">
      {current && (
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
          <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
            {current.topic?.scene && (
              <Image
                src={`/images/konular/${current.topic.scene}.webp`}
                alt=""
                width={1200}
                height={960}
                sizes="(min-width: 640px) 176px, 104px"
                priority
                className="h-auto w-[104px] shrink-0 sm:w-44"
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-accent-fg">
                {gradeTopics.period === 'upcoming'
                  ? 'Sıradaki haftanın konusu'
                  : 'Bu haftanın konusu'}
                <span className="block font-semibold text-secondary sm:ml-2 sm:inline">
                  {gradeTopics.currentWeekLabel}
                </span>
              </p>
              <p className="mt-1 break-words font-display text-xl font-bold leading-tight text-primary sm:text-3xl">
                {current.title}
              </p>
            </div>
          </div>
          {current.documents.length > 0 ? (
            <Button
              variant="action"
              className="w-full shrink-0 sm:w-auto"
              onClick={() => goToSection(current.id)}
            >
              Bu konunun {current.documents.length} testine git
            </Button>
          ) : (
            <p className="shrink-0 text-sm font-semibold text-secondary">
              Bu konunun testi henüz eklenmedi.
            </p>
          )}
        </div>
      )}

      <nav
        aria-label="Konu sırası"
        className={current ? 'border-t border-border-subtle' : undefined}
      >
        <ol
          ref={pathRef}
          className="relative flex overflow-x-auto px-2 py-4 sm:px-4"
        >
          {sections.map((section, index) => {
            const status = section.topic?.status;
            const isCurrent = status === 'current';
            return (
              <li
                key={section.id}
                ref={isCurrent ? currentRef : undefined}
                className="relative w-36 shrink-0 sm:w-40"
              >
                {/* Konuları birbirine bağlayan çizgi */}
                <span
                  aria-hidden="true"
                  className={`absolute top-[1.1875rem] h-0.5 bg-border-default ${
                    index === 0 ? 'left-1/2' : 'left-0'
                  } ${index === sections.length - 1 ? 'right-1/2' : 'right-0'}`}
                />
                <button
                  type="button"
                  onClick={() => goToSection(section.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="group relative flex h-full w-full flex-col items-center rounded-xl px-2 pb-2 pt-2 text-center transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-fg"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-6 items-center justify-center"
                  >
                    <span
                      className={`block rounded-full ${
                        isCurrent
                          ? 'size-6 border-[6px] border-accent-fg bg-surface-1'
                          : status === 'past'
                            ? 'size-3.5 bg-border-default'
                            : 'size-3.5 border-2 border-border-default bg-surface-1'
                      }`}
                    />
                  </span>
                  <span
                    className={`mt-2 line-clamp-3 text-sm leading-snug ${
                      isCurrent
                        ? 'font-bold text-accent-fg'
                        : 'font-semibold text-primary'
                    }`}
                  >
                    {section.title}
                  </span>
                  <span className="mt-1 text-xs text-secondary">
                    {status && (
                      <span className="sr-only">
                        {getTopicStatusLabel(status, gradeTopics.period)},{' '}
                      </span>
                    )}
                    {section.documents.length} test
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
