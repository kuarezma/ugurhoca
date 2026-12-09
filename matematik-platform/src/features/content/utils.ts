import type { ContentGradeFilter } from '@/features/content/types';
import type { ContentDocument } from '@/types';
import { formatIstanbulDate } from '@/lib/date-format';

export const normalizeContentGrade = (
  value: number | string | null | undefined,
): ContentGradeFilter => {
  if (value === 'Mezun') return 'Mezun';
  const nextValue = Number(value);
  return Number.isFinite(nextValue) && nextValue > 0 ? nextValue : 'all';
};

/** Mezun öğrenciler YKS/12. sınıf materyallerini kullanır; documents.grade bir integer[] sütunudur. */
export const getContentDatabaseGrade = (grade: ContentGradeFilter) =>
  grade === 'Mezun' ? 12 : grade;

export const getYouTubeId = (url: string) => {
  const pattern =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(pattern);
  return match && match[2].length === 11 ? match[2] : null;
};

export const getDriveId = (url: string) => {
  if (!url) return null;

  const patterns = [
    /drive\.google\.com\/file\/d\/([^/?]+)/,
    /drive\.google\.com\/open\?id=([^&]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
};

export const formatContentDate = (value?: string | null) => {
  if (!value) return '-';

  return formatIstanbulDate(value, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const getContentPrimaryGradeLabel = (content: ContentDocument) => {
  if (Array.isArray(content.grade) && content.grade.length > 0) {
    return `${content.grade[0]}. Sınıf`;
  }

  return 'Tüm Sınıflar';
};

export const getContentAuthorLabel = (content: ContentDocument) =>
  content.author || content.owner_name || 'Uğur Hoca';

export const sortContentDocumentsByNewest = (documents: ContentDocument[]) =>
  [...documents].sort((left, right) => {
    const leftTime = left.created_at ? new Date(left.created_at).getTime() : 0;
    const rightTime = right.created_at
      ? new Date(right.created_at).getTime()
      : 0;

    if (leftTime !== rightTime) {
      return rightTime - leftTime;
    }

    return right.title.localeCompare(left.title, 'tr');
  });

export const getContentPageTitle = (selectedType: string) => {
  switch (selectedType) {
    case 'yaprak-test':
      return 'Yaprak Test';
    case 'deneme-sinav':
    case 'deneme':
    case 'sinav':
      return 'Deneme-Sınav';
    case 'oyunlar':
      return 'Oyunlar';
    case 'ders-notlari':
      return 'Ders Notları';
    case 'kitaplar':
      return 'Kitaplar';
    case 'ders-videolari':
      return 'Ders Videoları';
    case 'programlar':
      return 'Programlar';
    default:
      return 'İçerikler';
  }
};

export const getContentPageDescription = (
  selectedType: string,
  selectedGrade: ContentGradeFilter,
) => {
  if (selectedType === 'all') {
    return selectedGrade === 'all'
      ? 'Tüm sınıflar için içerikler'
      : selectedGrade === 'Mezun'
        ? 'Mezun öğrenciler için tüm içerikler'
        : `${selectedGrade}. sınıf için tüm içerikler`;
  }

  if (selectedGrade === 'all') {
    return 'Seçili kategoride, tüm sınıflardaki içerikler';
  }

  return selectedGrade === 'Mezun'
    ? 'Mezun öğrenciler için seçili kategorideki içerikler'
    : `${selectedGrade}. sınıf için seçili kategorideki içerikler`;
};
