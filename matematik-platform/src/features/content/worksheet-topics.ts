import { WORKSHEET_OUTCOME_CATALOG } from '@/features/content/worksheet-catalog';
import { resolveWorksheetOutcome } from '@/features/content/worksheet-display';
import type { ContentDocument } from '@/types';

export type WorksheetTopicStatus = 'past' | 'current' | 'upcoming';

export type WorksheetTopic = {
  id: string;
  title: string;
  /** Sonda nokta olmadan kazanım kodları. */
  codes: readonly string[];
  /** Bu yılın planında yer almayan konularda null. */
  status: WorksheetTopicStatus | null;
  /** Konunun yıllık plandaki tarih aralığı; planda yoksa null. */
  dateLabel: string | null;
  /** public/images/konular/<scene>.webp */
  scene: string | null;
};

export type WorksheetGradeTopics = {
  topics: WorksheetTopic[];
  /** `upcoming`: tatildeyiz, `current` konu sıradaki haftanındır. `past`: yıl bitti. */
  period: 'current' | 'upcoming' | 'past';
  currentWeekLabel: string;
};

export type WorksheetTopicPlan = Partial<Record<number, WorksheetGradeTopics>>;

export type WorksheetTopicSection = {
  id: string;
  title: string;
  documents: ContentDocument[];
  /** Yazılıya hazırlık ve sınıflanamayan testlerde null. */
  topic: WorksheetTopic | null;
};

const OUTCOME_CODE = /MAT\.\d+\.\d+\.\d+|M\.\d+\.\d+\.\d+\.\d+/i;

const lower = (value: string) => value.trim().toLocaleLowerCase('tr');

/** Birden çok konuyu kapsayan testler tek bir konunun altında gösterilmez. */
const isReviewWorksheet = (document: ContentDocument) =>
  /yazılı|genel tekrar/.test(lower(document.title));

function getOutcomeCode(document: ContentDocument, grade: number) {
  const outcome = resolveWorksheetOutcome({ ...document, grade: [grade] });
  const code = outcome.match(OUTCOME_CODE)?.[0].toUpperCase();
  if (code) return code;

  const text = lower(outcome);
  return WORKSHEET_OUTCOME_CATALOG[grade]
    ?.find((item) => lower(item.label) === text)
    ?.code.replace(/\.$/, '');
}

/** Testleri konu sırasına göre bölümler; bölüm içindeki sırayı değiştirmez. */
export function groupWorksheetsByTopic(
  documents: readonly ContentDocument[],
  grade: number,
  topics: readonly WorksheetTopic[],
  { keepEmptyCurrent = false }: { keepEmptyCurrent?: boolean } = {},
): WorksheetTopicSection[] {
  const topicByCode = new Map(
    topics.flatMap((topic) => topic.codes.map((code) => [code, topic.id])),
  );
  const byTopic = new Map<string, ContentDocument[]>();
  const review: ContentDocument[] = [];
  const other: ContentDocument[] = [];

  for (const document of documents) {
    if (isReviewWorksheet(document)) {
      review.push(document);
      continue;
    }
    const code = getOutcomeCode(document, grade);
    const topicId = code && topicByCode.get(code);
    if (!topicId) {
      other.push(document);
      continue;
    }
    const group = byTopic.get(topicId);
    if (group) group.push(document);
    else byTopic.set(topicId, [document]);
  }

  const sections: WorksheetTopicSection[] = topics
    .filter(
      (topic) =>
        byTopic.has(topic.id) ||
        (keepEmptyCurrent && topic.status === 'current'),
    )
    .map((topic) => ({
      id: topic.id,
      title: topic.title,
      documents: byTopic.get(topic.id) ?? [],
      topic,
    }));

  if (review.length > 0) {
    sections.push({
      id: 'yaziliya-hazirlik',
      title: 'Yazılıya hazırlık ve genel tekrar',
      documents: review,
      topic: null,
    });
  }
  if (other.length > 0) {
    sections.push({
      id: 'diger',
      title: 'Diğer testler',
      documents: other,
      topic: null,
    });
  }
  return sections;
}
