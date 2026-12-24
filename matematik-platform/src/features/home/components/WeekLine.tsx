'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PlanPeriod, PlanWeek } from '@/features/home/weekly-plan-types';

const visibleWeeks = 6;
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** Tatil ve hafta sonunda vurgulanan hafta henüz (ya da artık) "bu hafta" değil. */
const highlightLabels: Record<PlanPeriod, string> = {
  current: 'bu hafta',
  upcoming: 'sıradaki',
  past: 'son hafta',
};

const arrowClass =
  'grid h-11 w-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary transition-colors hover:bg-surface-3 disabled:cursor-default disabled:opacity-30 sm:w-11 sm:rounded-full';

/** Ders haftaları sayı doğrusu: geniş ekranda altı, telefonda üç hafta görünür. */
export function WeekLine({
  weeks,
  selectedNo,
  currentNo,
  period,
  onSelect,
}: {
  weeks: readonly PlanWeek[];
  selectedNo: number;
  currentNo: number;
  period: PlanPeriod;
  onSelect: (no: number) => void;
}) {
  const total = weeks.length;
  const first = clamp(selectedNo - 3, 0, Math.max(total - visibleWeeks, 0));
  // Dar ekranda görünen üç haftanın ortası; uçlarda da üç hafta kalır.
  const middle = clamp(selectedNo, 2, total - 1);

  return (
    <div className="week-line relative mx-2 -mt-11 flex items-center gap-1 rounded-3xl border border-border-subtle bg-surface-1 px-2 py-3 shadow-lg sm:mx-8 sm:gap-2 sm:px-5">
      <button
        type="button"
        aria-label="Önceki hafta"
        disabled={selectedNo <= 1}
        onClick={() => onSelect(selectedNo - 1)}
        className={arrowClass}
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
      </button>
      <div
        role="group"
        aria-label="Ders haftaları"
        className="grid min-w-0 flex-1 grid-cols-3 sm:grid-cols-6"
      >
        {weeks.slice(first, first + visibleWeeks).map((week) => (
          <button
            key={week.no}
            type="button"
            aria-pressed={week.no === selectedNo}
            aria-current={
              week.no === currentNo && period === 'current' ? 'date' : undefined
            }
            data-state={
              week.no === currentNo
                ? 'current'
                : week.no < currentNo
                  ? 'past'
                  : 'next'
            }
            onClick={() => onSelect(week.no)}
            className={`week-dot min-w-0 flex-col items-center text-center ${
              Math.abs(week.no - middle) > 1 ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <span className="week-dot-name flex h-9 items-end justify-center px-1 text-xs font-medium leading-tight sm:text-[13px]">
              {week.short}
            </span>
            <span aria-hidden="true" className="week-dot-track">
              <span className="week-dot-mark" />
            </span>
            <span className="week-dot-no font-display text-xl font-bold leading-tight">
              {week.no}
              <span className="sr-only">. hafta</span>
            </span>
            <span className="week-dot-date text-xs">
              {week.no === currentNo ? highlightLabels[period] : week.dateLabel}
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-label="Sonraki hafta"
        disabled={selectedNo >= total}
        onClick={() => onSelect(selectedNo + 1)}
        className={arrowClass}
      >
        <ChevronRight aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
