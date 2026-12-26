export type PlanGrade = 5 | 6 | 7 | 8;

export type PlanPeriod = 'current' | 'upcoming' | 'past';

export type PlanWorksheet = { no: number; href: string };

export type PlanWeek = {
  no: number;
  dateLabel: string;
  topic: string;
  short: string;
  summary: string;
};

export type PlanTopic = {
  scene: string;
  alt: string;
};

/**
 * Anahtar `${sınıf}|${topic}`. Boş dizi: konunun testi yok.
 * Anahtar yoksa durum bilinmiyor; konu aramasına bağlanır.
 */
export type WeeklyWorksheets = Partial<Record<string, PlanWorksheet[]>>;

export type PlanQuiz = { id: string; no: number };

/** Anahtar `worksheetKey`; yalnız sitede çözülebilen testi olan konular yazılır. */
export type WeeklyQuizzes = Partial<Record<string, PlanQuiz>>;

const onlineTestTitle =
  /^([5-8])\. Sınıf Matematik - (.*?) - Çevrim İçi Test (\d+)$/;

/** Haftalık kart bir testi yalnız bu başlık biçimiyle konusuna bağlar. */
export function parseOnlineTestTitle(
  title: string,
): { grade: PlanGrade; topic: string; no: number } | null {
  const match = onlineTestTitle.exec(title);
  if (!match) return null;
  return {
    grade: Number(match[1]) as PlanGrade,
    topic: match[2],
    no: Number(match[3]),
  };
}

export function worksheetKey(grade: PlanGrade, topic: string): string {
  return `${grade}|${topic}`;
}

export type GradePlan = {
  weeks: PlanWeek[];
  /** Anahtar haftanın `topic` alanı; aynı konu birden çok haftaya yayılır. */
  topics: Record<string, PlanTopic>;
  currentNo: number;
  period: PlanPeriod;
};

export type WeeklyPlan = Record<PlanGrade, GradePlan>;
