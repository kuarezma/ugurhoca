import 'server-only';

import { formatIstanbulDate } from '@/lib/date-format';
import type { CurriculumCardInput } from '@/features/home/components/HomeWeeklyCurriculumSection';
import curriculumRows from './weeklyCurriculumData.json';

type RawCurriculumEntry = {
  grade: number;
  weekStart: string;
  weekEnd: string;
  topic: string;
  outcomeCode: string;
  outcomeSummary: string;
  unit: string;
};

type CurriculumPeriod = 'current' | 'upcoming' | 'past';

const entries = curriculumRows as RawCurriculumEntry[];

export function toIstanbulIsoDate(now: Date): string {
  const formatted = formatIstanbulDate(now, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatted.split('.');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return '2026-11-10';
}

export function resolvePeriod(
  isoDate: string,
  weekStart: string,
  weekEnd: string,
): CurriculumPeriod {
  if (isoDate < weekStart) return 'upcoming';
  if (isoDate > weekEnd) return 'past';
  return 'current';
}

function formatWeekLabels(
  weekStart: string,
  weekEnd: string,
): {
  weekLabel: string;
  shortDateLabel: string;
} {
  const startDay = formatIstanbulDate(`${weekStart}T12:00:00Z`, {
    day: 'numeric',
  });
  const startMonth = formatIstanbulDate(`${weekStart}T12:00:00Z`, {
    month: 'long',
  });
  const endDay = formatIstanbulDate(`${weekEnd}T12:00:00Z`, {
    day: 'numeric',
  });
  const endMonth = formatIstanbulDate(`${weekEnd}T12:00:00Z`, {
    month: 'long',
  });
  const endYear = formatIstanbulDate(`${weekEnd}T12:00:00Z`, {
    year: 'numeric',
  });

  const weekLabel = `${startDay} ${startMonth} – ${endDay} ${endMonth} ${endYear}`;
  const shortDateLabel =
    startMonth === endMonth
      ? `${startDay}–${endDay} ${startMonth}`
      : `${startDay} ${startMonth} – ${endDay} ${endMonth}`;

  return { weekLabel, shortDateLabel };
}

function formatPeriodBadgeLabel(
  period: CurriculumPeriod,
  shortDateLabel: string,
): string {
  const upperDate = shortDateLabel.toLocaleUpperCase('tr-TR');
  if (period === 'upcoming') return `SIRADAKİ HAFTA · ${upperDate}`;
  if (period === 'past') return `DÖNEM ÖZETİ · ${upperDate}`;
  return `BU HAFTA · ${upperDate}`;
}

export function resolveWeeklyCurriculumForDate(now: Date = new Date()): {
  weekLabel: string | null;
  items: CurriculumCardInput[];
  period: CurriculumPeriod;
} {
  const isoDate = toIstanbulIsoDate(now);
  const grades: Array<5 | 6 | 7 | 8> = [5, 6, 7, 8];
  const resolved: CurriculumCardInput[] = [];
  let matchedRange: { weekStart: string; weekEnd: string } | null = null;

  for (const grade of grades) {
    const gradeEntries = entries
      .filter((item) => item.grade === grade)
      .sort((a, b) => a.weekStart.localeCompare(b.weekStart));

    if (gradeEntries.length === 0) continue;

    // 1) İçinde bulunulan ders haftası (Pazartesi–Cuma aralığı: weekStart <= isoDate <= weekEnd)
    let chosen = gradeEntries.find(
      (item) => isoDate >= item.weekStart && isoDate <= item.weekEnd,
    );

    // 2) Hafta sonu (Cumartesi–Pazar) veya ara tatildeysek sıradaki ilk haftayı, dönem sonrasındaysak son haftayı seç
    if (!chosen) {
      chosen =
        gradeEntries.find((item) => item.weekStart >= isoDate) ??
        gradeEntries[gradeEntries.length - 1];
    }

    if (chosen) {
      if (!matchedRange) {
        matchedRange = {
          weekStart: chosen.weekStart,
          weekEnd: chosen.weekEnd,
        };
      }
      const itemPeriod = resolvePeriod(
        isoDate,
        chosen.weekStart,
        chosen.weekEnd,
      );
      const { weekLabel: itemWeekLabel, shortDateLabel } = formatWeekLabels(
        chosen.weekStart,
        chosen.weekEnd,
      );
      resolved.push({
        grade,
        unit: chosen.unit,
        topic: chosen.topic,
        outcomeCode: chosen.outcomeCode,
        outcomeSummary: chosen.outcomeSummary,
        weekStart: chosen.weekStart,
        weekEnd: chosen.weekEnd,
        period: itemPeriod,
        weekLabel: itemWeekLabel,
        shortDateLabel,
        periodBadgeLabel: formatPeriodBadgeLabel(itemPeriod, shortDateLabel),
      });
    }
  }

  const weekLabel = matchedRange
    ? formatWeekLabels(matchedRange.weekStart, matchedRange.weekEnd).weekLabel
    : null;

  const period: CurriculumPeriod = matchedRange
    ? resolvePeriod(isoDate, matchedRange.weekStart, matchedRange.weekEnd)
    : 'current';

  return { weekLabel, items: resolved, period };
}
