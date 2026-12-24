import type { ContentDocument } from '@/types';
import type { Dispatch, SetStateAction } from 'react';
import { ChevronDown } from 'lucide-react';
import { matchesContentSearchText } from '@/features/content/utils';

import {
  WorksheetGradeSelection,
  splitWorksheetOutcomeHeading,
  getWorksheetOutcomeColorClass,
} from './helpers';

type WorksheetOutcomeFiltersProps = {
  setSelectedWorksheetOutcome: Dispatch<SetStateAction<string | null>>;
  updateWorksheetBrowserUrl: (
    grade: WorksheetGradeSelection | null,
    outcome?: string | null,
  ) => void;
  selectedWorksheetGrade: WorksheetGradeSelection;
  selectedWorksheetOutcome: string | null;
  matchingWorksheetDocuments: ContentDocument[];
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
  searchTerm: string;
};

export function WorksheetOutcomeFilters({
  setSelectedWorksheetOutcome,
  updateWorksheetBrowserUrl,
  selectedWorksheetGrade,
  selectedWorksheetOutcome,
  matchingWorksheetDocuments,
  worksheetOutcomeEntries,
  searchTerm,
}: WorksheetOutcomeFiltersProps) {
  return (
    <details
      open={Boolean(selectedWorksheetOutcome || searchTerm.trim())}
      className="group rounded-2xl border border-border-default bg-surface-1 shadow-xs"
    >
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm font-bold text-primary [&::-webkit-details-marker]:hidden">
        Kazanıma göre süz
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle p-3.5 sm:p-4">
        <button
          type="button"
          onClick={() => {
            setSelectedWorksheetOutcome(null);
            updateWorksheetBrowserUrl(selectedWorksheetGrade, null);
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all border ${
            !selectedWorksheetOutcome
              ? 'bg-accent-bg text-primary border-accent-fg shadow-xs'
              : 'bg-surface-2 text-secondary hover:text-primary border-border-default'
          }`}
        >
          Tüm İçerikler ({matchingWorksheetDocuments.length})
        </button>
        {worksheetOutcomeEntries
          .filter(
            (entry) =>
              entry.count > 0 ||
              (Boolean(searchTerm.trim()) &&
                matchesContentSearchText(entry.outcome, searchTerm)),
          )
          .map((entry) => {
            const isSelected = selectedWorksheetOutcome === entry.outcome;
            const heading = splitWorksheetOutcomeHeading(entry.outcome);
            const label = heading.label || entry.outcome;

            return (
              <button
                key={entry.outcome}
                type="button"
                onClick={() => {
                  const nextOutcome = isSelected ? null : entry.outcome;
                  setSelectedWorksheetOutcome(nextOutcome);
                  updateWorksheetBrowserUrl(
                    selectedWorksheetGrade,
                    nextOutcome,
                  );
                }}
                className={`w-full sm:w-auto flex items-center justify-between gap-2.5 rounded-full px-3.5 py-2 sm:py-1.5 text-xs font-semibold transition-all border ${
                  isSelected
                    ? 'bg-accent-bg border-accent-fg text-tone-success-fg dark:text-accent-fg shadow-xs font-bold'
                    : 'bg-surface-2 hover:bg-surface-3 border-border-default text-secondary hover:text-primary'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {heading.code ? (
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-black font-mono tracking-tight shrink-0 border ${getWorksheetOutcomeColorClass(
                        heading.code,
                      )}`}
                    >
                      {heading.code}
                    </span>
                  ) : null}
                  <span className="truncate min-w-0 flex-1 text-left sm:max-w-xs">
                    {label}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                    isSelected
                      ? 'bg-accent-bg text-primary'
                      : 'bg-surface-3 text-secondary'
                  }`}
                >
                  {entry.count}
                </span>
              </button>
            );
          })}
      </div>
    </details>
  );
}
