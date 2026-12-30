'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileCheck2,
  FileText,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { SafeLink } from '@/components/SafeLink';
import { Chip } from '@/components/ui/Chip';
import {
  CONTENT_TYPE_MAPPING,
  getContentPrimaryGradeBadgeTone,
  getContentTypeIcon,
  getContentTypeLabel,
} from '@/features/content/constants';
import { formatContentDate } from '@/features/content/utils';
import { HOME_DOCUMENTS_UPDATED_EVENT } from '@/features/home/home-documents-events';
import { fetchHomeDocuments, isNewContent } from '@/features/home/queries';
import { useHydrated } from '@/hooks/useClientPathname';
import type { AppUser, ContentDocument, GradeValue } from '@/types';

export const HomeUserContext = createContext<AppUser | null>(null);

export const useHomeUser = () => useContext(HomeUserContext);

type SupportedHomeGrade = 5 | 6 | 7 | 8;
type HomeGradeFilter = 'all' | SupportedHomeGrade;

const SUPPORTED_GRADES: readonly SupportedHomeGrade[] = [5, 6, 7, 8];
const WORKSHEET_META_PREFIX = '__WS_META__';
const MAX_VISIBLE_CARDS = 4;

const GRADE_LABELS: Record<SupportedHomeGrade, string> = {
  5: '5. Sınıf',
  6: '6. Sınıf',
  7: '7. Sınıf',
  8: '8. Sınıf (LGS)',
};

function getDocumentCardIcon(type: string) {
  const mapped = CONTENT_TYPE_MAPPING[type] || type;
  if (mapped === 'deneme-sinav') return ClipboardList;
  if (mapped === 'ders-videolari') return PlayCircle;
  if (mapped === 'yaprak-test') return FileText;
  return getContentTypeIcon(type);
}

type ParsedHomeDocMeta = {
  cleanDescription: string;
  outcome: string | null;
};

export function parseHomeDocumentMeta(
  description?: string | null,
): ParsedHomeDocMeta {
  const raw = description || '';
  if (!raw.startsWith(WORKSHEET_META_PREFIX)) {
    return {
      cleanDescription: raw.trim(),
      outcome: null,
    };
  }

  const lineBreakIndex = raw.indexOf('\n');
  const encodedMeta =
    lineBreakIndex === -1
      ? raw.slice(WORKSHEET_META_PREFIX.length)
      : raw.slice(WORKSHEET_META_PREFIX.length, lineBreakIndex);
  const cleanDescription =
    lineBreakIndex === -1 ? '' : raw.slice(lineBreakIndex + 1).trim();

  try {
    const parsed = JSON.parse(encodedMeta) as { outcome?: string };
    const outcome =
      typeof parsed.outcome === 'string' && parsed.outcome.trim().length > 0
        ? parsed.outcome.trim()
        : null;
    return {
      cleanDescription,
      outcome,
    };
  } catch {
    return {
      cleanDescription,
      outcome: null,
    };
  }
}

function getPrimarySupportedGrade(
  grades?: GradeValue[] | null,
): SupportedHomeGrade | null {
  if (!Array.isArray(grades)) {
    return null;
  }

  for (const grade of grades) {
    const num = Number(grade);
    if (num === 5 || num === 6 || num === 7 || num === 8) {
      return num;
    }
  }

  return null;
}

function matchesGradeFilter(
  doc: ContentDocument,
  filter: HomeGradeFilter,
): boolean {
  if (filter === 'all') {
    return true;
  }

  if (!Array.isArray(doc.grade)) {
    return false;
  }

  return doc.grade.some((g) => Number(g) === filter);
}

export type HomeRecentDocumentsSectionProps = {
  documents: ContentDocument[];
  userGrade?: GradeValue | null;
};

export function HomeRecentDocumentsSection({
  documents: initialDocuments,
  userGrade,
}: HomeRecentDocumentsSectionProps) {
  const headingId = useId();
  const hydrated = useHydrated();
  const contextUser = useHomeUser();
  const [documents, setDocuments] =
    useState<ContentDocument[]>(initialDocuments);
  const [selectedGrade, setSelectedGrade] = useState<HomeGradeFilter>('all');
  const [hasManualSelection, setHasManualSelection] = useState(false);
  const [gradeDocuments, setGradeDocuments] = useState<
    Partial<Record<SupportedHomeGrade, ContentDocument[]>>
  >({});
  const [loadingGrade, setLoadingGrade] = useState(false);
  const [gradeError, setGradeError] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [retryVersion, setRetryVersion] = useState(0);

  useEffect(() => {
    setDocuments(initialDocuments);
    setGradeDocuments({});
  }, [initialDocuments]);

  const resolvedUserGrade = useMemo((): SupportedHomeGrade | null => {
    const raw = userGrade ?? contextUser?.grade;
    const num = Number(raw);
    if (num === 5 || num === 6 || num === 7 || num === 8) {
      return num;
    }
    return null;
  }, [contextUser?.grade, userGrade]);

  useEffect(() => {
    if (hasManualSelection || !resolvedUserGrade) {
      return;
    }

    setSelectedGrade(resolvedUserGrade);
  }, [hasManualSelection, resolvedUserGrade]);

  useEffect(() => {
    const handleUpdated = () => {
      setGradeDocuments({});
      setRefreshVersion((version) => version + 1);
    };
    window.addEventListener(HOME_DOCUMENTS_UPDATED_EVENT, handleUpdated);
    return () =>
      window.removeEventListener(HOME_DOCUMENTS_UPDATED_EVENT, handleUpdated);
  }, []);

  useEffect(() => {
    if (refreshVersion === 0) return;
    let cancelled = false;
    void fetchHomeDocuments(16)
      .then((fresh) => {
        if (!cancelled) setDocuments(fresh);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [refreshVersion]);

  useEffect(() => {
    if (
      selectedGrade === 'all' ||
      gradeDocuments[selectedGrade] !== undefined
    ) {
      setLoadingGrade(false);
      setGradeError(false);
      return;
    }
    let cancelled = false;
    setLoadingGrade(true);
    setGradeError(false);
    void fetchHomeDocuments(MAX_VISIBLE_CARDS, selectedGrade)
      .then((fresh) => {
        if (!cancelled) {
          setLoadingGrade(false);
          setGradeDocuments((previous) => ({
            ...previous,
            [selectedGrade]: fresh,
          }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGradeError(true);
          setLoadingGrade(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedGrade, gradeDocuments, refreshVersion, retryVersion]);

  const filteredDocuments = useMemo(() => {
    const source =
      selectedGrade === 'all'
        ? documents
        : (gradeDocuments[selectedGrade] ??
          documents.filter((doc) => matchesGradeFilter(doc, selectedGrade)));
    return source
      .filter((doc) => !doc.is_admin_only)
      .slice(0, MAX_VISIBLE_CARDS);
  }, [documents, gradeDocuments, selectedGrade]);

  const highlightSummary = useMemo(() => {
    const solvedCount = filteredDocuments.filter((doc) =>
      Boolean(doc.solution_url?.trim()),
    ).length;
    const answerKeyCount = filteredDocuments.filter(
      (doc) =>
        !doc.solution_url?.trim() && Boolean(doc.answer_key_text?.trim()),
    ).length;
    const typeCounts = new Map<string, number>();
    for (const doc of filteredDocuments) {
      const label = getContentTypeLabel(doc.type);
      typeCounts.set(label, (typeCounts.get(label) ?? 0) + 1);
    }
    const types = [...typeCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([label, count]) => `${count} ${label}`);
    return { solvedCount, answerKeyCount, types };
  }, [filteredDocuments]);

  const filterOptions: readonly HomeGradeFilter[] = ['all', ...SUPPORTED_GRADES];
  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % filterOptions.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex =
        (currentIndex - 1 + filterOptions.length) % filterOptions.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = filterOptions.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextGrade = filterOptions[nextIndex];
    setHasManualSelection(true);
    setSelectedGrade(nextGrade);
    const tabs = event.currentTarget
      .closest('[role="tablist"]')
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs?.[nextIndex]?.focus();
  };

  if (documents.length === 0 && selectedGrade === 'all') {
    return null;
  }

  const allLibraryHref =
    selectedGrade === 'all'
      ? '/icerikler?type=yaprak-test'
      : `/icerikler?type=yaprak-test&grade=${selectedGrade}`;
  const allContentHref =
    selectedGrade === 'all'
      ? '/icerikler'
      : `/icerikler?grade=${selectedGrade}`;

  return (
    <section
      aria-labelledby={headingId}
      data-testid="home-recent-documents-section"
      className="recent-docs-showcase font-sans mt-6 p-4 sm:p-6"
    >
      {/* Başlık ve Sınıf Filtre Sekmeleri */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-border-subtle">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-tone-warn-border bg-tone-warn-bg px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-tone-warn-fg">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-current animate-pulse motion-reduce:animate-none"
              />
              <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
              Yeni İçerik Vitrini
            </span>
            {highlightSummary.solvedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-tone-success-border bg-tone-success-bg px-2.5 py-1 text-[11px] font-bold text-tone-success-fg">
                <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
                {highlightSummary.solvedCount} çözümlü materyal
              </span>
            )}
            {highlightSummary.answerKeyCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-2 px-2.5 py-1 text-[11px] font-bold text-secondary">
                {highlightSummary.answerKeyCount} cevap anahtarlı
              </span>
            )}
            {highlightSummary.types.length > 0 && (
              <span className="hidden sm:inline-flex items-center rounded-full border border-border-subtle bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-secondary">
                {highlightSummary.types.join(' · ')}
              </span>
            )}
          </div>
          <h2
            id={headingId}
            className="font-display text-xl sm:text-2xl font-extrabold text-primary tracking-tight"
          >
            Son Eklenen Yaprak Testler ve Çalışma Kağıtları
          </h2>
          <p className="text-sm text-secondary max-w-[60ch]">
            Sınıfını seç, en son yüklenen yazılı, yaprak test ve çözümlü
            çalışma kağıtlarını tek tıkla aç veya indir.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Sınıf düzeyine göre yeni içerikleri filtrele"
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-border-subtle bg-surface-2/70 p-1.5 xl:shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedGrade === 'all'}
            tabIndex={selectedGrade === 'all' ? 0 : -1}
            onKeyDown={(event) => handleTabKeyDown(event, 0)}
            onClick={() => {
              setHasManualSelection(true);
              setSelectedGrade('all');
            }}
            className={`inline-flex min-h-10 items-center rounded-xl px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1 ${
              selectedGrade === 'all'
                ? 'bg-action-primary-bg text-action-primary-fg shadow-sm'
                : 'text-secondary hover:bg-surface-1 hover:text-primary'
            }`}
          >
            <span>Tümü</span>
          </button>

          {SUPPORTED_GRADES.map((grade, gradeIndex) => {
            const isSelected = selectedGrade === grade;
            const isUserGrade = resolvedUserGrade === grade;

            return (
              <button
                key={grade}
                type="button"
                role="tab"
                data-grade={grade}
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onKeyDown={(event) => handleTabKeyDown(event, gradeIndex + 1)}
                onClick={() => {
                  setHasManualSelection(true);
                  setSelectedGrade(grade);
                }}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1 ${
                  isSelected
                    ? 'bg-action-primary-bg text-action-primary-fg shadow-sm'
                    : 'text-secondary hover:bg-surface-1 hover:text-primary'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${
                    isSelected
                      ? 'bg-current opacity-85'
                      : 'week-grade-mark'
                  }`}
                />
                <span>{GRADE_LABELS[grade]}</span>
                {isUserGrade && (
                  <span className="rounded-full border border-border-subtle bg-surface-1 px-1.5 py-0.5 text-[11px] font-bold text-primary">
                    Sınıfın
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* İçerik Kartları */}
      {filteredDocuments.length === 0 && loadingGrade ? (
        <p className="py-10 text-center text-sm text-secondary" role="status">
          İçerikler yükleniyor...
        </p>
      ) : filteredDocuments.length === 0 && gradeError ? (
        <div className="py-10 text-center space-y-3" role="alert">
          <p className="text-sm text-secondary">İçerikler yüklenemedi.</p>
          <button
            type="button"
            className="rounded-xl border border-border-subtle bg-accent-bg text-accent-fg px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
            onClick={() => setRetryVersion((version) => version + 1)}
          >
            Tekrar dene
          </button>
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="py-10 text-center space-y-3">
          <p className="text-sm font-medium text-secondary">
            Bu sınıf düzeyi için son eklenenler listesinde içerik bulunamadı.
          </p>
          <SafeLink
            href={allLibraryHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle bg-accent-bg px-4 py-2 text-xs font-semibold text-accent-fg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
          >
            <span>Tüm Kütüphaneyi Aç</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </SafeLink>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredDocuments.map((doc, index) => {
            const primaryGrade = getPrimarySupportedGrade(doc.grade);
            const gradeLabel = primaryGrade
              ? GRADE_LABELS[primaryGrade]
              : Array.isArray(doc.grade) && doc.grade.length > 0
                ? `${doc.grade[0]}. Sınıf`
                : 'Tüm Sınıflar';
            const { cleanDescription, outcome } = parseHomeDocumentMeta(
              doc.description,
            );
            const hasSolutionPdf = Boolean(doc.solution_url?.trim());
            const hasAnswerKey = Boolean(doc.answer_key_text?.trim());
            const isHandwrittenSolution =
              hasSolutionPdf &&
              /el yazısı|el yazisi|çözümlü|cozumlu/i.test(
                `${doc.title} ${cleanDescription}`,
              );
            const hasStudentPdf = Boolean(doc.file_url?.trim());
            const hasSeparateSolutionPdf = Boolean(
              hasSolutionPdf && doc.solution_url !== doc.file_url,
            );
            const isFresh =
              Boolean(doc.isNew) ||
              Boolean(doc.is_new) ||
              (hydrated && isNewContent(doc.created_at));
            const isFeatured = index === 0 && Boolean(doc.created_at);
            const hasDetails = Boolean(outcome || cleanDescription);
            const detailsSummary =
              outcome && cleanDescription
                ? 'Belge açıklaması ve kazanım'
                : outcome
                  ? 'Kazanım kodu'
                  : 'Belge açıklaması';
            const TypeIcon = getDocumentCardIcon(doc.type);
            const downloadCount =
              typeof doc.downloads === 'number' && doc.downloads > 0
                ? doc.downloads
                : null;
            const viewCount =
              typeof doc.views === 'number' && doc.views > 0 ? doc.views : null;

            return (
              <article
                key={doc.id}
                data-grade={primaryGrade ?? undefined}
                aria-labelledby={`doc-title-${doc.id}`}
                className={`recent-doc-card group flex min-w-0 flex-col justify-between p-4 sm:p-5 ${
                  isFeatured ? 'recent-doc-card-featured' : ''
                }`}
              >
                <div className="space-y-3">
                  {/* Üst Bilgi Satırı */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Chip
                        tone={getContentPrimaryGradeBadgeTone({
                          grade: primaryGrade ? [primaryGrade] : doc.grade,
                        })}
                        className="px-2.5 py-0.5"
                      >
                        {gradeLabel}
                      </Chip>
                      <span className="font-semibold text-secondary">
                        {getContentTypeLabel(doc.type)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {isFresh && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-tone-warn-border bg-tone-warn-bg px-2.5 py-0.5 font-bold text-tone-warn-fg">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-current"
                          />
                          Yeni
                        </span>
                      )}

                      {(hasSolutionPdf || hasAnswerKey) && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-tone-success-border bg-tone-success-bg px-2.5 py-0.5 font-semibold text-tone-success-fg">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {isHandwrittenSolution
                              ? 'El Yazısı Çözümlü'
                              : hasSolutionPdf
                                ? 'Çözüm PDF'
                                : 'Cevap Anahtarlı'}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Tür İkonu + Başlık */}
                  <div className="flex items-start gap-3">
                    <div
                      aria-hidden="true"
                      className="recent-doc-icon grid size-10 sm:size-11 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                    >
                      <TypeIcon className="size-5 sm:size-5.5" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <SafeLink
                        href={`/icerikler?id=${doc.id}`}
                        className="block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
                      >
                        <h3
                          id={`doc-title-${doc.id}`}
                          className="font-display text-[0.95rem] sm:text-base lg:text-[1.0625rem] font-extrabold text-primary line-clamp-3 leading-snug group-hover:text-accent-fg transition-colors"
                        >
                          {doc.title}
                        </h3>
                      </SafeLink>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-secondary">
                        <span className="inline-flex items-center gap-1">
                          <Calendar
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{formatContentDate(doc.created_at)}</span>
                        </span>
                        {isFeatured && (
                          <span className="inline-flex items-center rounded-full border border-border-subtle bg-surface-2 px-2 py-0.5 text-[11px] font-bold week-accent-text">
                            En Son Eklenen
                          </span>
                        )}
                        {downloadCount !== null && (
                          <span className="inline-flex items-center gap-1">
                            <Download
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{downloadCount} indirme</span>
                          </span>
                        )}
                        {viewCount !== null && (
                          <span className="inline-flex items-center gap-1">
                            <Eye
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{viewCount} görüntülenme</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {hasDetails && (
                    <details className="rounded-xl border border-border-subtle bg-surface-2/50 px-3 py-1.5 text-sm text-secondary">
                      <summary className="cursor-pointer select-none font-semibold text-accent-fg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1 rounded">
                        {detailsSummary}
                      </summary>
                      <div className="mt-2 space-y-1.5 border-t border-border-subtle pt-2 pb-1">
                        {outcome && (
                          <p className="text-primary leading-relaxed">
                            <span className="font-semibold text-secondary">
                              Kazanım:{' '}
                            </span>
                            <span>{outcome}</span>
                          </p>
                        )}
                        {cleanDescription && (
                          <p className="text-secondary leading-relaxed">
                            {cleanDescription}
                          </p>
                        )}
                      </div>
                    </details>
                  )}
                </div>

                {/* Eylem Butonları */}
                <div className="mt-4 pt-3 border-t border-border-subtle flex flex-wrap md:flex-nowrap items-center gap-2 md:gap-1.5">
                  {hasStudentPdf && doc.file_url && (
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 md:flex-none items-center justify-center gap-1 rounded-xl bg-action-primary-bg hover:bg-action-primary-hover min-h-11 px-2.5 lg:px-3.5 py-2 text-xs font-bold whitespace-nowrap text-action-primary-fg shadow-[0_3px_0_var(--action-primary-edge)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
                    >
                      <FileText
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Öğrenci PDF</span>
                    </a>
                  )}

                  {hasSeparateSolutionPdf && doc.solution_url && (
                    <a
                      href={doc.solution_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 md:flex-none items-center justify-center gap-1 rounded-xl border border-tone-success-border bg-tone-success-bg hover:opacity-90 min-h-11 px-2.5 lg:px-3 py-2 text-xs font-bold whitespace-nowrap text-tone-success-fg transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
                    >
                      <FileCheck2
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Çözüm PDF</span>
                    </a>
                  )}

                  <SafeLink
                    href={`/icerikler?id=${doc.id}`}
                    className="inline-flex w-full md:w-auto items-center justify-center gap-1 rounded-xl border border-border-default bg-surface-1 hover:bg-surface-2 min-h-11 px-2.5 lg:px-3 py-2 text-xs font-bold whitespace-nowrap text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1 md:ml-auto"
                  >
                    <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>İncele</span>
                  </SafeLink>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Alt Tümünü Gör Bağlantısı */}
      <div className="mt-5 pt-4 border-t border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-secondary">
          Daha fazla yaprak test, yazılı sınav ve ders notu kütüphanede hazır.
        </p>
        <SafeLink
          href={allContentHref}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-subtle bg-accent-bg px-4 py-2 text-xs sm:text-sm font-bold text-accent-fg transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1 shrink-0"
        >
          <span>
            {selectedGrade === 'all'
              ? 'Tüm İçerikleri ve Yaprak Testleri Gör'
              : `${GRADE_LABELS[selectedGrade]} Tüm İçerikleri Gör`}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </SafeLink>
      </div>
    </section>
  );
}
