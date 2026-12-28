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

/**
 * Türkçe İ/i ve I/ı dönüşümleri ile birleşik nokta (`i\u0307`) farklarını
 * gideren istemci arama normalizasyonu.
 */
export const normalizeContentSearchText = (value?: string | null): string =>
  (value || '')
    .normalize('NFC')
    .toLocaleLowerCase('tr-TR')
    .replace(/i\u0307/g, 'i')
    .trim()
    .replace(/\s+/g, ' ');

export const matchesContentSearchText = (
  haystack?: string | null,
  query?: string | null,
): boolean => {
  const normalizedQuery = normalizeContentSearchText(query);
  if (!normalizedQuery) return true;
  return normalizeContentSearchText(haystack).includes(normalizedQuery);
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

export type SelfHostedVideoSource = { poster: string | null; src: string };

/**
 * Sitenin kendi oynatıcısında açılacak MP4/WebM bağlantısını çözer. Kendi alan
 * adımız yola indirgenir ki önizleme ve yerel ortam da kendi dosyasını oynatsın.
 * Kapak görseli, `public/` altında videoyla aynı adı taşıyan `.webp` dosyasıdır.
 */
export const getSelfHostedVideo = (
  url?: string | null,
): SelfHostedVideoSource | null => {
  if (typeof url !== 'string' || !url.trim()) return null;

  try {
    const parsed = new URL(url.trim(), 'https://www.ugurhoca.com');
    if (parsed.protocol !== 'https:') return null;
    if (!/\.(mp4|webm)$/i.test(parsed.pathname)) return null;

    const host = parsed.hostname;
    if (host === 'ugurhoca.com' || host === 'www.ugurhoca.com') {
      return {
        poster: parsed.pathname.replace(/\.(mp4|webm)$/i, '.webp'),
        src: parsed.pathname,
      };
    }
    return host.endsWith('.supabase.co')
      ? { poster: null, src: parsed.href }
      : null;
  } catch {
    return null;
  }
};

/**
 * Yalnızca CSP `frame-src` tarafından izin verilen güvenilir kaynaklardaki
 * (yerel `/...`, `ugurhoca.com`, `*.supabase.co`) PDF'ler `<iframe>` içinde
 * gömülebilir. Üçüncü taraf harici PDF linkleri iframe yerine yeni sekmede açılır.
 */
export const isEmbeddablePdfUrl = (url?: string | null): boolean => {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  const looksLikePdf =
    lower.includes('.pdf') || lower.includes('application/pdf');
  if (!looksLikePdf) return false;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'ugurhoca.com' ||
      host === 'www.ugurhoca.com' ||
      host.endsWith('.supabase.co')
    );
  } catch {
    return false;
  }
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
      return 'Yazılı';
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
    return selectedType === 'yaprak-test'
      ? 'Sınıfını seç ya da bütün testlerde konu ara'
      : 'Seçili kategoride, tüm sınıflardaki içerikler';
  }

  return selectedGrade === 'Mezun'
    ? 'Mezun öğrenciler için seçili kategorideki içerikler'
    : `${selectedGrade}. sınıf için seçili kategorideki içerikler`;
};
