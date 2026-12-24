import type {
  WorksheetGradeTopics,
  WorksheetTopicStatus,
} from '@/features/content/worksheet-topics';

export const getTopicSectionDomId = (sectionId: string) => `konu-${sectionId}`;

export function getTopicStatusLabel(
  status: WorksheetTopicStatus,
  period: WorksheetGradeTopics['period'],
) {
  if (status === 'past') return 'İşlendi';
  if (status === 'upcoming') return 'Sırada';
  return period === 'upcoming' ? 'Sıradaki hafta' : 'Bu hafta';
}
