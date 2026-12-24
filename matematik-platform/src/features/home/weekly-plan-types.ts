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
