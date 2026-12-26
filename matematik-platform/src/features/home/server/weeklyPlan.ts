import 'server-only';

import { formatIstanbulDate } from '@/lib/date-format';
import { buildDocumentSlug } from '@/lib/document-slug';
import type {
  GradePlan,
  PlanGrade,
  PlanTopic,
  PlanWorksheet,
  WeeklyQuizzes,
  WeeklyPlan,
  WeeklyWorksheets,
} from '@/features/home/weekly-plan-types';
import {
  isCurriculumTopic,
  matchesCurriculumDocument,
  type CurriculumDocument,
} from '@/features/content/curriculum-coverage';
import {
  parseOnlineTestTitle,
  worksheetKey,
} from '@/features/home/weekly-plan-types';
import curriculumRows from './weeklyCurriculumData.json';
import { resolvePeriod, toIstanbulIsoDate } from './weeklyCurriculum';
import { weeklyScenes } from './weeklyScenes';

export type WorksheetRow = CurriculumDocument;

const worksheetTitle = /^(\d)\. Sınıf Matematik - (.*?) - Yaprak Test (\d+)$/;

function shortDate(isoDate: string) {
  const at = `${isoDate}T12:00:00Z`;
  return {
    day: formatIstanbulDate(at, { day: 'numeric' }),
    month: formatIstanbulDate(at, { month: 'short' }),
  };
}

export function formatDateLabel(weekStart: string, weekEnd: string): string {
  const start = shortDate(weekStart);
  const end = shortDate(weekEnd);
  return start.month === end.month
    ? `${start.day}–${end.day} ${end.month}`
    : `${start.day} ${start.month}–${end.day} ${end.month}`;
}

/**
 * `rows` en yeniden eskiye gelir; aynı başlık ve numara iki kez yüklendiyse
 * yenisi kalır. Farklı başlıkların numaraları çakışırsa testler baştan numaralanır.
 */
function findWorksheets(
  rows: readonly WorksheetRow[],
  grade: PlanGrade,
  titles: readonly string[],
): PlanWorksheet[] {
  const found = new Map<string, PlanWorksheet & { titleIndex: number }>();
  for (const row of rows) {
    const match = worksheetTitle.exec(row.title);
    if (!match || Number(match[1]) !== grade) continue;
    const titleIndex = titles.indexOf(match[2]);
    if (titleIndex === -1) continue;
    const no = Number(match[3]);
    const key = `${titleIndex}|${no}`;
    if (!found.has(key)) {
      found.set(key, {
        no,
        titleIndex,
        href: `/icerikler/${buildDocumentSlug(row)}`,
      });
    }
  }
  const items = [...found.values()];
  const hasCollision =
    new Set(items.map((item) => item.no)).size < items.length;
  return items
    .sort((a, b) =>
      hasCollision ? a.titleIndex - b.titleIndex || a.no - b.no : a.no - b.no,
    )
    .map(({ no, href }, index) => ({
      no: hasCollision ? index + 1 : no,
      href,
    }));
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
      // Konu araması da boş dönecekse bunu bildir; sonuç verecekse anahtar yazılmaz.
      const isKnownEmpty =
        isCurriculumTopic(grade, topic) &&
        !rows.some((row) =>
          matchesCurriculumDocument(row, grade, topic, 'yaprak-test'),
        );
      if (found.length > 0 || isKnownEmpty) {
        result[worksheetKey(grade, topic)] = found;
      }
    }
  }
  return result;
}

export type OnlineTestRow = { id: string; title: string; grade: number };

/** `rows` en yeniden eskiye gelir; konu başına en küçük numaralı test kalır. */
export function buildWeeklyQuizzes(
  rows: readonly OnlineTestRow[],
): WeeklyQuizzes {
  const result: WeeklyQuizzes = {};
  for (const row of rows) {
    const parsed = parseOnlineTestTitle(row.title);
    if (!parsed || parsed.grade !== row.grade) continue;
    const isPlanTopic = curriculumRows.some(
      (entry) => entry.grade === parsed.grade && entry.topic === parsed.topic,
    );
    if (!isPlanTopic) continue;
    const key = worksheetKey(parsed.grade, parsed.topic);
    const current = result[key];
    if (!current || parsed.no < current.no) {
      result[key] = { id: row.id, no: parsed.no };
    }
  }
  return result;
}
