'use client';

import { useState } from 'react';
import { ChevronDown, Clock } from 'lucide-react';
import { ExamCountdown } from '@/components/ExamCountdown';
import { featuredExams } from '@/lib/examDates';

type HomeExamCountdownSectionProps = {
  onOpenCalculator?: (examType: 'lgs' | 'yks') => void;
  middleSchoolOnly?: boolean;
  userGrade?: number | string | null;
};

export function HomeExamCountdownSection({
  onOpenCalculator,
  middleSchoolOnly = false,
  userGrade,
}: HomeExamCountdownSectionProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const grade = String(userGrade ?? '').trim();
  const examGroup =
    middleSchoolOnly || /^[5-8]$/.test(grade)
      ? 'LGS'
      : /^(9|1[0-2]|Mezun)$/i.test(grade)
        ? 'YKS'
        : null;
  const exams = featuredExams.filter(
    (exam) =>
      exam.featured &&
      (!examGroup || exam.id.startsWith(examGroup.toLowerCase() + '-')),
  );
  const hasSingleExam = exams.length === 1;
  const mobileTitle = examGroup
    ? `${examGroup} Sayacı`
    : 'Sınav Sayaçları (LGS & YKS)';

  return (
    <section className="defer-section px-4 pt-2 pb-3 sm:py-6">
      <div
        className={`mx-auto ${hasSingleExam ? 'max-w-xl' : 'max-w-[1072px]'}`}
      >
        <div className="sm:hidden">
          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            aria-expanded={isMobileOpen}
            aria-controls="mobile-countdown-content"
            className="flex w-full items-center justify-between rounded-2xl border border-default bg-surface-1 px-4 py-3 text-left shadow-sm transition-transform active:scale-[0.99]"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-bg text-accent-fg">
                <Clock className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-xs font-bold text-primary truncate">
                  {mobileTitle}
                </div>
                <div className="text-xs text-secondary font-semibold truncate">
                  {isMobileOpen
                    ? `${hasSingleExam ? 'Sayacı' : 'Sayaçları'} gizlemek için dokunun`
                    : 'Kalan süre ve hedef netleri gör'}
                </div>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-tertiary transition-transform duration-300 ${
                isMobileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isMobileOpen && (
            <div
              id="mobile-countdown-content"
              className="mt-2.5 space-y-2 animate-fade-in"
            >
              {exams.map((exam) => (
                <ExamCountdown
                  key={exam.id}
                  exam={exam}
                  onOpenCalculator={onOpenCalculator}
                  userGrade={userGrade}
                />
              ))}
            </div>
          )}
        </div>

        <div
          className={`hidden gap-2 sm:grid ${hasSingleExam ? '' : 'sm:grid-cols-2'}`}
        >
          {exams.map((exam) => (
            <ExamCountdown
              key={exam.id}
              exam={exam}
              onOpenCalculator={onOpenCalculator}
              userGrade={userGrade}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
