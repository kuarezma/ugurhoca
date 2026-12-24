import 'server-only';

import { formatIstanbulDate } from '@/lib/date-format';
import { buildDocumentSlug } from '@/lib/document-slug';
import type {
  GradePlan,
  PlanGrade,
  PlanTopic,
  PlanWorksheet,
  WeeklyPlan,
  WeeklyWorksheets,
} from '@/features/home/weekly-plan-types';
import { worksheetKey } from '@/features/home/weekly-plan-types';
import curriculumRows from './weeklyCurriculumData.json';
import { resolvePeriod, toIstanbulIsoDate } from './weeklyCurriculum';
import { weeklyScenes } from './weeklyScenes';

export type WorksheetRow = {
  id: string;
  title: string;
  grade?: (number | string)[] | null;
};

const worksheetTitle = /^(\d)\. Sınıf Matematik - (.*?) - Yaprak Test (\d+)$/;

function shortDate(isoDate: string) {
  const at = `${isoDate}T12:00:00Z`;
  return {
    day: formatIstanbulDate(at, { day: 'numeric' }),
    month: formatIstanbulDate(at, { month: 'short' }),
  };
}

function formatDateLabel(weekStart: string, weekEnd: string): string {
  const start = shortDate(weekStart);
  const end = shortDate(weekEnd);
  return start.month === end.month
    ? `${start.day}–${end.day} ${end.month}`
    : `${start.day} ${start.month}–${end.day} ${end.month}`;
}

/** `rows` en yeniden eskiye gelir; aynı numara iki kez yüklendiyse yenisi kalır. */
function findWorksheets(
  rows: readonly WorksheetRow[],
  grade: PlanGrade,
  titles: readonly string[],
): PlanWorksheet[] {
  const found = new Map<number, string>();
  for (const row of rows) {
    const match = worksheetTitle.exec(row.title);
    if (!match || Number(match[1]) !== grade || !titles.includes(match[2])) {
      continue;
    }
    const no = Number(match[3]);
    if (!found.has(no)) found.set(no, `/icerikler/${buildDocumentSlug(row)}`);
  }
  return [...found]
    .sort(([a], [b]) => a - b)
    .map(([no, href]) => ({ no, href }));
}

function buildGradePlan(grade: PlanGrade, isoDate: string): GradePlan {
  const entries = curriculumRows
    .filter((entry) => entry.grade === grade)
    .sort((a, b) => a.weekStart.localeCompare(b.weekStart));
  const topics: Record<string, PlanTopic> = {};

  const weeks = entries.map((entry, index) => {
    const scene = weeklyScenes[grade][entry.topic];
    if (scene && !topics[entry.topic]) {
      topics[entry.topic] = { scene: scene.scene, alt: scene.alt };
    }
    return {
      no: index + 1,
      dateLabel: formatDateLabel(entry.weekStart, entry.weekEnd),
      topic: entry.topic,
      short: scene?.short ?? entry.topic,
      summary: entry.outcomeSummary,
    };
  });

  // İçinde bulunulan hafta; tatil/hafta sonunda sıradaki, yıl bittiyse sonuncu.
  let current = entries.findIndex((entry) => isoDate <= entry.weekEnd);
  if (current === -1) current = entries.length - 1;

  return {
    weeks,
    topics,
    currentNo: current + 1,
    period: resolvePeriod(
      isoDate,
      entries[current].weekStart,
      entries[current].weekEnd,
    ),
  };
}

export function buildWeeklyPlan(now: Date): WeeklyPlan {
  const isoDate = toIstanbulIsoDate(now);
  return {
    5: buildGradePlan(5, isoDate),
    6: buildGradePlan(6, isoDate),
    7: buildGradePlan(7, isoDate),
    8: buildGradePlan(8, isoDate),
  };
}

export function buildWeeklyWorksheets(
  rows: readonly WorksheetRow[],
): WeeklyWorksheets {
  const result: WeeklyWorksheets = {};
  for (const grade of [5, 6, 7, 8] as const) {
    for (const [topic, scene] of Object.entries(weeklyScenes[grade])) {
      const found = findWorksheets(rows, grade, scene.worksheetTitles);
      if (found.length > 0) result[worksheetKey(grade, topic)] = found;
    }
  }
  return result;
}
