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
  Eye,
  FileCheck2,
  FileText,
} from 'lucide-react';
import { SafeLink } from '@/components/SafeLink';
import { Chip } from '@/components/ui/Chip';
import {
  getContentPrimaryGradeBadgeTone,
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

  if (documents.length === 0 && selectedGrade === 'all') {
    return null;
  }

  const allLibraryHref =
    selectedGrade === 'all'
      ? '/icerikler?type=yaprak-test'
      : `/icerikler?type=yaprak-test&grade=${selectedGrade}`;

  return (
    <section
      aria-labelledby={headingId}
      data-testid="home-recent-documents-section"
      className="font-sans mt-8"
    >
      {/* Başlık ve Sınıf Filtre Sekmeleri */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-border-subtle">
        <h2
          id={headingId}
          className="font-display text-xl sm:text-2xl font-bold text-primary tracking-tight"
        >
          Son Eklenen Yaprak Testler ve Çalışma Kağıtları
        </h2>

        <div
          role="tablist"
          aria-label="Sınıf düzeyine göre yeni içerikleri filtrele"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedGrade === 'all'}
            onClick={() => {
              setHasManualSelection(true);
              setSelectedGrade('all');
            }}
            className={`inline-flex items-center rounded-full px-3 py-2 text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              selectedGrade === 'all'
                ? 'bg-action-primary-bg text-action-primary-fg border-transparent'
                : 'bg-surface-1 text-secondary border-border-default hover:text-primary'
            }`}
          >
            <span>Tümü</span>
          </button>

          {SUPPORTED_GRADES.map((grade) => {
            const isSelected = selectedGrade === grade;
            const isUserGrade = resolvedUserGrade === grade;

            return (
              <button
                key={grade}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setHasManualSelection(true);
                  setSelectedGrade(grade);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isSelected
                    ? 'bg-action-primary-bg text-action-primary-fg border-transparent'
                    : 'bg-surface-1 text-secondary border-border-default hover:text-primary'
                }`}
              >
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
            className="rounded-xl border border-border-subtle bg-accent-bg text-accent-fg px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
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
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle bg-accent-bg px-4 py-2 text-xs font-semibold text-accent-fg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <span>Tüm Kütüphaneyi Aç</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </SafeLink>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredDocuments.map((doc) => {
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
            const hasDetails = Boolean(outcome || cleanDescription);
            const detailsSummary =
              outcome && cleanDescription
                ? 'Belge açıklaması ve kazanım'
                : outcome
                  ? 'Kazanım kodu'
                  : 'Belge açıklaması';

            return (
              <article
                key={doc.id}
                aria-labelledby={`doc-title-${doc.id}`}
                className="study-panel group flex min-w-0 flex-col justify-between p-4 transition-colors hover:border-blue-300 dark:hover:border-sky-700"
              >
                <div className="space-y-2">
                  {/* Üst Bilgi Satırı */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Chip
                        tone={getContentPrimaryGradeBadgeTone({
                          grade: primaryGrade ? [primaryGrade] : doc.grade,
                        })}
                        className="px-2 py-0.5"
                      >
                        {gradeLabel}
                      </Chip>
                      <span className="font-medium text-secondary">
                        {getContentTypeLabel(doc.type)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {isFresh && (
                        <span className="inline-flex items-center rounded-full border border-border-subtle bg-accent-bg px-2.5 py-0.5 font-semibold text-accent-fg">
                          Yeni
                        </span>
                      )}

                      {(hasSolutionPdf || hasAnswerKey) && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-1 px-2.5 py-0.5 font-medium text-secondary">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-accent-fg"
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
                  <SafeLink
                    href={`/icerikler?id=${doc.id}`}
                    className="block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <h3
                      id={`doc-title-${doc.id}`}
                      className="font-display text-base sm:text-lg font-bold text-primary line-clamp-2 leading-snug hover:text-accent-fg transition-colors"
                    >
                      {doc.title}
                    </h3>
                  </SafeLink>
                  <div className="flex items-center gap-1.5 text-xs text-secondary">
                    <Calendar
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{formatContentDate(doc.created_at)}</span>
                  </div>
                  {hasDetails && (
                    <details className="text-sm text-secondary">
                      <summary className="cursor-pointer select-none font-medium text-accent-fg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded">
                        {detailsSummary}
                      </summary>
                      <div className="mt-2 space-y-1.5 border-t border-border-subtle pt-2">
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
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {hasStudentPdf && doc.file_url && (
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-action-primary-bg hover:bg-action-primary-hover min-h-11 px-2.5 lg:px-3 py-2 text-xs font-semibold whitespace-nowrap text-action-primary-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <FileText
                        className="hidden xl:block h-4 w-4 shrink-0"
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
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-1 hover:bg-accent-bg min-h-11 px-2.5 lg:px-3 py-2 text-xs font-semibold whitespace-nowrap text-primary hover:text-accent-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <FileCheck2
                        className="hidden xl:block h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Çözüm PDF</span>
                    </a>
                  )}

                  <SafeLink
                    href={`/icerikler?id=${doc.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-1 hover:bg-accent-bg min-h-11 px-2.5 lg:px-3 py-2 text-xs font-semibold whitespace-nowrap text-secondary hover:text-accent-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <Eye
                      className="hidden xl:block h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>İncele</span>
                  </SafeLink>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Alt Tümünü Gör Bağlantısı */}
      <div className="mt-5 pt-4 border-t border-border-subtle flex justify-end">
        <SafeLink
          href={allLibraryHref}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle bg-accent-bg px-4 py-2 text-xs sm:text-sm font-semibold text-accent-fg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span>
            {selectedGrade === 'all'
              ? 'Tüm İçerikleri ve Yaprak Testleri Gör'
              : `${GRADE_LABELS[selectedGrade]} Tüm Testleri Gör`}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </SafeLink>
      </div>
    </section>
  );
}
