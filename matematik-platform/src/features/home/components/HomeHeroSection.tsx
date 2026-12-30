'use client';

import { Suspense, use, useEffect, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  ClipboardCheck,
  Play,
  Ruler,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import { SafeLink } from '@/components/SafeLink';
import type {
  AuthenticatedHomeSummary,
  HomeSummaryStatus,
} from '@/features/home/hooks/useHomePageData';
import {
  worksheetKey,
  type PlanPeriod,
  type PlanWorksheet,
  type WeeklyPlan,
  type WeeklyQuizzes,
  type WeeklyWorksheets,
} from '@/features/home/weekly-plan-types';
import type { AppUser } from '@/types';
import {
  buildWeeklyCurriculumHref,
  type CurriculumCardInput,
} from './HomeWeeklyCurriculumSection';
import {
  resolveIllustrationKind,
  UnitNotebookIllustration,
} from './UnitNotebookIllustration';
import { WeekLine } from './WeekLine';
import { WeekVisual } from './WeekVisual';

type HomeHeroSectionProps = {
  user?: AppUser | null;
  activeQuizCount?: number | null;
  activeQuizCountPromise?: Promise<number | null>;
  weeklyItems?: readonly CurriculumCardInput[];
  /** Verilirse kart, hafta çizgisiyle bütün ders haftalarını gezdirir. */
  weeklyPlan?: WeeklyPlan;
  worksheetsPromise?: Promise<WeeklyWorksheets>;
  quizzesPromise?: Promise<WeeklyQuizzes>;
  summary?: AuthenticatedHomeSummary | null;
  summaryStatus?: HomeSummaryStatus;
  hasAuthHint?: boolean;
  onReloadSummary?: () => void;
  recentDocumentsSlot?: ReactNode;
  onOpenFlashcards?: () => void;
  onOpenScratchpad?: () => void;
  onOpenCalculator?: (tab?: 'lgs' | 'yks') => void;
  onOpenPomodoro?: () => void;
  onOpenChecklist?: () => void;
  onOpenGraph?: () => void;
  onOpenProofs?: () => void;
  onOpenCheatSheet?: () => void;
  onOpenGlossary?: () => void;
  onOpenTopicWeights?: () => void;
  onOpenWeeklyPlanner?: () => void;
  onOpenSpeedDrill?: () => void;
};

const grades = [5, 6, 7, 8] as const;
type Grade = (typeof grades)[number];
const guestGradeKey = 'ugurhoca-guest-grade';
const defaultGrade = 6;
const exampleBadge = 'ÖRNEK KONU';
const curriculumExamples: Record<Grade, CurriculumCardInput> = {
  5: {
    grade: 5,
    unit: 'Sayılar ve Nicelikler',
    topic: 'Çok basamaklı doğal sayılar',
    outcomeCode: 'MAT.5.1.1',
    outcomeSummary: 'Doğal sayıları bölüklerine ayır, oku ve yaz.',
    periodBadgeLabel: exampleBadge,
  },
  6: {
    grade: 6,
    unit: 'Sayılar ve Nicelikler',
    topic: 'Uzunluk Ölçme',
    outcomeCode: 'MAT.6.1.8',
    outcomeSummary: 'Metreyi santimetreye çevir.',
    periodBadgeLabel: exampleBadge,
  },
  7: {
    grade: 7,
    unit: 'Geometrik Nicelikler',
    topic: 'Dikdörtgenler prizmasının yüzey alanı',
    outcomeCode: 'MAT.7.4.2',
    outcomeSummary: 'Prizmanın açınımını kullanarak yüzey alanını bul.',
    periodBadgeLabel: exampleBadge,
  },
  8: {
    grade: 8,
    unit: 'Sayılar ve İşlemler',
    topic: 'Kareköklü ifadelerde toplama ve çıkarma',
    outcomeCode: 'M.8.1.3.5',
    outcomeSummary: 'Kareköklü ifadelerde katsayıları düzenleyerek işlem yap.',
    periodBadgeLabel: exampleBadge,
  },
};

const rowClass =
  'flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-1 px-4 py-3.5 transition-colors hover:bg-surface-2';
const secondaryLinkClass =
  'inline-flex min-h-11 items-center justify-center text-sm font-bold text-accent-fg hover:underline';
const primaryLinkClass =
  'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-action-primary-bg px-5 py-3 font-display font-bold text-action-primary-fg shadow-[0_4px_0_var(--action-primary-edge)] transition-colors hover:bg-action-primary-hover sm:w-auto';
const chipLinkClass =
  'inline-flex min-h-11 flex-1 sm:flex-none items-center justify-center rounded-2xl border border-border-default bg-surface-1 px-4 text-sm font-bold text-primary transition-colors hover:bg-surface-2';
const onlineTestClass =
  'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-border-strong bg-surface-1 px-5 py-3 font-display font-bold text-accent-fg transition-colors hover:bg-surface-2 sm:w-auto';
const returnLabels: Record<PlanPeriod, string> = {
  current: 'Bu haftaya dön',
  upcoming: 'Sıradaki haftaya dön',
  past: 'Son haftaya dön',
};
const periodLabels: Record<PlanPeriod, string> = {
  current: 'Bu hafta',
  upcoming: 'Sıradaki hafta',
  past: 'Son ders haftası',
};
/** Bundan fazla yaprak testi olan konuda kalanlar listeye yönlendirilir. */
const worksheetButtonLimit = 4;
const numberSuffixes: Record<number, string> = {
  1: 'i',
  2: 'yi',
  3: 'ü',
  4: 'ü',
  5: 'i',
  6: 'yı',
  7: 'yi',
  8: 'i',
  9: 'u',
  10: 'u',
};

function isGrade(value: unknown): value is Grade {
  return grades.some((grade) => grade === value);
}

function GradeSelector({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected: Grade;
  onSelect: (grade: Grade) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid w-full grid-cols-4 gap-1.5 rounded-[18px] border border-border-subtle bg-surface-1 p-1.5 shadow-sm sm:w-fit sm:grid-cols-[repeat(4,7.5rem)]"
    >
      {grades.map((grade) => (
        <button
          key={grade}
          type="button"
          data-grade={grade}
          aria-pressed={selected === grade}
          onClick={() => onSelect(grade)}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-1 text-sm font-bold active:scale-[0.98] ${
            selected === grade
              ? 'bg-action-primary-bg text-action-primary-fg'
              : 'text-primary hover:bg-surface-2'
          }`}
        >
          <span
            aria-hidden="true"
            className="week-grade-mark hidden size-2.5 rounded-full sm:block"
          />
          {grade}. Sınıf
        </button>
      ))}
    </div>
  );
}

function SearchWorksheetsLink({ href }: { href: string }) {
  return (
    <SafeLink href={href} className={primaryLinkClass}>
      Yaprak testleri gör
      <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
    </SafeLink>
  );
}

/** `recorded`: sınıfı uyan hesap, sonucu kaydeden testler sayfasına gider. */
function OnlineTestLink({
  promise,
  topicKey,
  recorded,
}: {
  promise: Promise<WeeklyQuizzes>;
  topicKey: string;
  recorded: boolean;
}) {
  const quiz = use(promise)[topicKey];
  if (!quiz) return null;
  const href = recorded ? `/testler?quizId=${quiz.id}` : `/test-coz/${quiz.id}`;

  return (
    <SafeLink href={href} className={onlineTestClass}>
      <ClipboardCheck className="size-5 shrink-0" aria-hidden="true" />
      Sitede çöz
    </SafeLink>
  );
}

function WorksheetLinks({
  worksheets,
  searchHref,
  onlineTest,
}: {
  worksheets?: readonly PlanWorksheet[];
  searchHref: string;
  onlineTest?: ReactNode;
}) {
  if (!worksheets) {
    return (
      <>
        <SearchWorksheetsLink href={searchHref} />
        {onlineTest}
      </>
    );
  }
  const [first, ...rest] = worksheets;
  if (!first) {
    return (
      <>
        {onlineTest}
        <p className="inline-flex min-h-[48px] items-center font-bold text-secondary">
          Bu konunun testi hazırlanıyor
        </p>
      </>
    );
  }
  const shown = rest.slice(0, worksheetButtonLimit - 1);

  return (
    <>
      <SafeLink href={first.href} className={primaryLinkClass}>
        Yaprak test {first.no}’{numberSuffixes[first.no] ?? 'i'} aç
        <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
      </SafeLink>
      {onlineTest}
      {shown.map((item) => (
        <SafeLink key={item.no} href={item.href} className={chipLinkClass}>
          Test {item.no}
        </SafeLink>
      ))}
      {rest.length > shown.length && (
        <SafeLink href={searchHref} className={secondaryLinkClass}>
          Tümü
        </SafeLink>
      )}
    </>
  );
}

function ResolvedWorksheetLinks({
  promise,
  topicKey,
  searchHref,
  onlineTest,
}: {
  promise: Promise<WeeklyWorksheets>;
  topicKey: string;
  searchHref: string;
  onlineTest?: ReactNode;
}) {
  return (
    <WorksheetLinks
      worksheets={use(promise)[topicKey]}
      searchHref={searchHref}
      onlineTest={onlineTest}
    />
  );
}

function FeatureCard({
  title,
  subtitle,
  href,
  image,
}: {
  title: string;
  subtitle: string;
  href: string;
  image: 'yazili' | 'soru' | 'oyun';
}) {
  return (
    <SafeLink
      href={href}
      className="study-panel grid grid-cols-[88px_1fr] items-center gap-3 p-4 transition-colors hover:border-accent-fg sm:grid-cols-[104px_1fr]"
    >
      <Image
        src={`/images/konular/${image}.webp`}
        alt=""
        width={480}
        height={420}
        sizes="(min-width: 640px) 104px, 88px"
        className="h-auto w-full"
      />
      <span className="min-w-0">
        <span className="block font-display text-lg font-extrabold leading-tight text-primary">
          {title}
        </span>{' '}
        <span className="mt-1 block text-sm text-secondary">{subtitle}</span>
      </span>
    </SafeLink>
  );
}

function AccessLink({
  title,
  subtitle,
  href,
  icon: Icon,
  tone = 'accent',
}: {
  title: string;
  subtitle: string;
  href: string;
  icon: LucideIcon;
  tone?: 'accent' | 'success';
}) {
  return (
    <SafeLink href={href} className={`${rowClass} shadow-sm`}>
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl ${
          tone === 'success'
            ? 'bg-tone-success-bg text-tone-success-fg'
            : 'bg-accent-bg text-accent-fg'
        }`}
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-extrabold leading-tight text-primary sm:text-lg">
          {title}
        </span>{' '}
        <span className="mt-0.5 block text-sm text-secondary">{subtitle}</span>
      </span>
      <ChevronRight
        className="size-5 shrink-0 text-secondary"
        aria-hidden="true"
      />
    </SafeLink>
  );
}

function StudyHeroSkeleton({ visible }: { visible: boolean }) {
  return (
    <div
      className={visible ? 'block' : "hidden [[data-auth='1']_&]:block"}
      role="status"
    >
      <span className="sr-only">Çalışma ekranı hazırlanıyor</span>
      <div
        aria-hidden="true"
        className="surface-study-hero min-h-[520px] rounded-[2rem] p-5 sm:p-7 lg:min-h-[470px]"
      >
        <div className="mt-2 h-3 w-24 rounded-full bg-surface-3" />
        <div className="mt-5 h-8 w-3/5 rounded-lg bg-surface-3" />
        <div className="mt-3 h-4 w-2/5 rounded-lg bg-surface-3" />
        <div className="mt-6 h-12 w-full rounded-2xl bg-surface-3 sm:w-44" />
      </div>
    </div>
  );
}

function OnlineTestsAccessLink({
  user,
  activeQuizCount,
}: {
  user?: AppUser | null;
  activeQuizCount?: number | null;
}) {
  return (
    <AccessLink
      title="Çevrim içi testler"
      subtitle={
        activeQuizCount === 0
          ? 'Yakında · Yeni testler hazırlanıyor'
          : user
            ? 'Kendini dene'
            : 'Giriş yaparak çöz'
      }
      href={activeQuizCount === 0 ? '/icerikler?type=yaprak-test' : '/testler'}
      icon={ClipboardCheck}
      tone="success"
    />
  );
}

function ResolvedOnlineTestsAccessLink({
  user,
  activeQuizCountPromise,
}: {
  user?: AppUser | null;
  activeQuizCountPromise: Promise<number | null>;
}) {
  const resolvedCount = use(activeQuizCountPromise);
  return <OnlineTestsAccessLink user={user} activeQuizCount={resolvedCount} />;
}

export function HomeHeroSection({
  user,
  activeQuizCount,
  activeQuizCountPromise,
  weeklyItems,
  weeklyPlan,
  worksheetsPromise,
  quizzesPromise,
  summary,
  summaryStatus,
  hasAuthHint,
  onReloadSummary,
  recentDocumentsSlot,
  onOpenCalculator,
  onOpenPomodoro,
  onOpenFlashcards,
  onOpenScratchpad,
}: HomeHeroSectionProps) {
  const [guestGrade, setGuestGrade] = useState<Grade>(defaultGrade);
  const [previewGrade, setPreviewGrade] = useState<Grade>(defaultGrade);
  // null: içinde bulunulan hafta. Sınıf değişince seçilen hafta numarası korunur.
  const [weekNo, setWeekNo] = useState<number | null>(null);

  useEffect(() => {
    try {
      const storedGrade = Number(window.localStorage.getItem(guestGradeKey));
      if (isGrade(storedGrade)) setGuestGrade(storedGrade);
    } catch {
      // Tarayıcı depolamayı kısıtlasa da sınıf seçimi kullanılabilir.
    }
  }, []);

  const selectGuestGrade = (grade: Grade) => {
    setGuestGrade(grade);
    try {
      window.localStorage.setItem(guestGradeKey, String(grade));
    } catch {
      // Seçim bu ziyaret boyunca bellekte kalır.
    }
  };

  const studentSummary = user && summary?.userId === user.id ? summary : null;
  const isAdmin = Boolean(
    user &&
    (user.role === 'admin' || user.isAdmin || studentSummary?.role === 'admin'),
  );
  const profileGrade = studentSummary?.grade ?? user?.grade;
  const studentGrade = isGrade(profileGrade) ? profileGrade : null;
  const activeGrade = isAdmin
    ? previewGrade
    : user
      ? (studentGrade ?? defaultGrade)
      : guestGrade;
  const gradePlan = weeklyPlan?.[activeGrade];
  const selectedNo = weekNo ?? gradePlan?.currentNo ?? 1;
  const planWeek = gradePlan?.weeks[selectedNo - 1];
  const planScene = planWeek ? gradePlan?.topics[planWeek.topic] : undefined;
  const isCurrentWeek = selectedNo === gradePlan?.currentNo;
  const weeklyItem = weeklyItems?.find((item) => item.grade === activeGrade);
  const curriculum: CurriculumCardInput = planWeek
    ? {
        grade: activeGrade,
        unit: '',
        topic: planWeek.topic,
        outcomeCode: '',
        outcomeSummary: planWeek.summary,
        shortDateLabel: planWeek.dateLabel,
        period: isCurrentWeek ? gradePlan?.period : undefined,
      }
    : (weeklyItem ?? curriculumExamples[activeGrade]);
  // Veri konusunun test başlıkları farklı adlandırılmış (bkz. buildWeeklyCurriculumHref).
  const curriculumHref = buildWeeklyCurriculumHref(
    planWeek && activeGrade === 6 && planWeek.short === 'Veri dağılımları'
      ? { ...curriculum, outcomeCode: 'MAT.6.5.1' }
      : curriculum,
  );
  const topicsHref = `/icerikler?grade=${activeGrade}`;

  const isError = Boolean(user && summaryStatus === 'error');
  // Yalnız oturum ipucu varken beklenir; aksi hâlde her ziyaretçide kart bir an
  // iskelete dönüp geri geliyor ve sayfa zıplıyordu.
  const waitingForUser =
    !user && summaryStatus !== 'error' && hasAuthHint === true;
  const assignment = isError ? null : studentSummary?.primaryAssignment;
  const pendingCount = studentSummary?.activePendingCount ?? 0;
  const returnedAssignment = studentSummary?.returnedAssignment;
  const unreadCount = studentSummary?.unreadSharedDocsCount ?? 0;
  const description = assignment
    ? assignment.description ||
      assignment.unitOrTopic ||
      (studentGrade
        ? `${studentGrade}. sınıf matematik ödevi`
        : 'Matematik ödevi')
    : curriculum.outcomeSummary;
  const illustrationTopic = assignment?.title ?? curriculum.topic;
  const illustrationUnit = assignment
    ? assignment.unitOrTopic
    : curriculum.unit;
  const illustrationKind = resolveIllustrationKind(illustrationTopic);
  const curriculumPeriod = planWeek
    ? curriculum.period
      ? periodLabels[curriculum.period]
      : `${planWeek.no}. ders haftası`
    : !weeklyItem
      ? 'Örnek konu'
      : curriculum.period === 'upcoming'
        ? 'Sıradaki hafta'
        : curriculum.period === 'past'
          ? 'Önceki hafta'
          : 'Bu hafta';
  const weekHeading = planWeek
    ? `${planWeek.no}. ders haftası, ${planWeek.dateLabel}${
        curriculum.period ? ` · ${periodLabels[curriculum.period]}` : ''
      }`
    : (curriculum.periodBadgeLabel ?? 'HAFTANIN KONUSU');
  const worksheetTopicKey = worksheetKey(activeGrade, curriculum.topic);
  const examHref = `/icerikler?type=sinav&grade=${activeGrade}`;
  // Görüntüleme varsayılanı (5) değil doğrulanmış sınıf: kayıtlı sayfa ona göre süzer.
  const verifiedGrade = studentSummary ? studentSummary.grade : user?.grade;
  const onlineTest = quizzesPromise ? (
    <Suspense fallback={null}>
      <OnlineTestLink
        promise={quizzesPromise}
        topicKey={worksheetTopicKey}
        recorded={isAdmin || (Boolean(user) && verifiedGrade === activeGrade)}
      />
    </Suspense>
  ) : null;
  const tools = [
    {
      label: 'LGS Puan',
      open: onOpenCalculator && (() => onOpenCalculator('lgs')),
    },
    { label: 'Pomodoro', open: onOpenPomodoro },
    { label: 'Formül Kartları', open: onOpenFlashcards },
    { label: 'İşlem Tahtası', open: onOpenScratchpad },
  ];

  return (
    <section className="mx-auto max-w-[1120px] px-4 pb-8 pt-3 sm:px-6">
      {!user && <StudyHeroSkeleton visible={waitingForUser} />}
      <div
        hidden={waitingForUser}
        className={!user ? "[[data-auth='1']_&]:hidden" : undefined}
      >
        {user ? (
          <div className="mb-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-xl font-extrabold text-primary sm:text-2xl">
                {isAdmin ? 'Öğretmen görünümü' : 'Bugünkü çalışman'}
              </p>
              {isAdmin ? (
                <SafeLink href="/admin" className={secondaryLinkClass}>
                  Yönetim paneli
                </SafeLink>
              ) : studentGrade ? (
                <span className="text-sm font-bold text-secondary">
                  {studentGrade}. sınıf
                </span>
              ) : (
                <SafeLink href="/profil" className={secondaryLinkClass}>
                  Sınıfını seç
                </SafeLink>
              )}
            </div>
            {isAdmin && (
              <GradeSelector
                label="Sınıf önizlemesi"
                selected={previewGrade}
                onSelect={setPreviewGrade}
              />
            )}
          </div>
        ) : null}

        <div className="space-y-4">
          {!user && (
            <GradeSelector
              label="Sınıfını seç"
              selected={guestGrade}
              onSelect={selectGuestGrade}
            />
          )}
          {isError && (
            <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-2xl border border-tone-danger-border bg-tone-danger-bg px-4 py-2 text-sm text-tone-danger-fg">
              <p role="status" className="font-bold">
                Ödevlerini getiremedik
              </p>
              {onReloadSummary && (
                <button
                  type="button"
                  onClick={onReloadSummary}
                  className="min-h-11 font-bold underline"
                >
                  Yeniden dene
                </button>
              )}
            </div>
          )}

          <div data-grade={activeGrade}>
            <div
              className={`week-stage grid items-center gap-x-4 gap-y-1 rounded-3xl p-5 sm:rounded-[2rem] sm:p-8 lg:min-h-[430px] lg:grid-cols-[1fr_1.02fr] lg:pl-12 ${
                gradePlan ? 'pb-16 sm:pb-20 lg:pb-20' : ''
              }`}
            >
              <div className="min-w-0">
                <p
                  className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-bold ${
                    assignment?.isOverdue
                      ? 'text-tone-danger-fg'
                      : 'week-accent-text'
                  }`}
                >
                  {assignment && (
                    <CalendarCheck
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{assignment?.badgeLabel ?? weekHeading}</span>
                  {!assignment && gradePlan && !isCurrentWeek && (
                    <button
                      type="button"
                      onClick={() => setWeekNo(null)}
                      className="min-h-11 text-sm font-bold underline underline-offset-4"
                    >
                      {returnLabels[gradePlan.period]}
                    </button>
                  )}
                </p>
                <h1 className="mt-2 text-balance break-words font-display text-3xl font-extrabold leading-tight tracking-tight text-primary sm:text-4xl lg:text-5xl">
                  {assignment?.title ?? curriculum.topic}
                </h1>
                <p className="mt-3 max-w-[44ch] break-words text-base text-secondary sm:text-lg">
                  {description}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:justify-start">
                  {assignment ? (
                    <>
                      <SafeLink
                        href={assignment.href}
                        className={primaryLinkClass}
                      >
                        Ödevi aç
                        <ArrowRight
                          className="size-5 shrink-0"
                          aria-hidden="true"
                        />
                      </SafeLink>
                      {pendingCount > 1 && (
                        <SafeLink
                          href="/odevler"
                          className={secondaryLinkClass}
                        >
                          {pendingCount} ödevin tümünü gör
                        </SafeLink>
                      )}
                    </>
                  ) : (
                    <>
                      {worksheetsPromise && planWeek ? (
                        <Suspense
                          fallback={
                            <SearchWorksheetsLink href={curriculumHref} />
                          }
                        >
                          <ResolvedWorksheetLinks
                            promise={worksheetsPromise}
                            topicKey={worksheetTopicKey}
                            searchHref={curriculumHref}
                            onlineTest={onlineTest}
                          />
                        </Suspense>
                      ) : (
                        <>
                          <SearchWorksheetsLink href={curriculumHref} />
                          {onlineTest}
                        </>
                      )}
                      <SafeLink
                        href={topicsHref}
                        className={secondaryLinkClass}
                      >
                        Tüm konular
                      </SafeLink>
                    </>
                  )}
                </div>
              </div>
              <div className="order-first flex justify-center lg:order-none">
                {planScene && !assignment ? (
                  <WeekVisual scene={planScene.scene} alt={planScene.alt} />
                ) : (
                  <UnitNotebookIllustration
                    unitOrTopic={illustrationUnit || illustrationTopic}
                    kind={
                      illustrationKind === 'general'
                        ? undefined
                        : illustrationKind
                    }
                    className="h-auto w-40 md:w-52"
                  />
                )}
              </div>
            </div>
            {gradePlan && (
              <WeekLine
                weeks={gradePlan.weeks}
                selectedNo={selectedNo}
                currentNo={gradePlan.currentNo}
                period={gradePlan.period}
                onSelect={setWeekNo}
              />
            )}
          </div>

          {assignment && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SafeLink
                href={curriculumHref}
                className={`${rowClass} sm:min-w-0 sm:flex-1`}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-bg text-accent-fg">
                  <Ruler className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-secondary">
                    {curriculumPeriod}
                    {curriculum.shortDateLabel &&
                      ` · ${curriculum.shortDateLabel}`}
                  </span>{' '}
                  <span className="block break-words font-display text-base font-bold text-primary">
                    {curriculum.topic}
                  </span>
                </span>
                <ArrowRight
                  className="size-5 shrink-0 text-accent-fg"
                  aria-hidden="true"
                />
              </SafeLink>
              {onlineTest}
            </div>
          )}
          {returnedAssignment && (
            <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-2xl border border-border-subtle bg-surface-1 px-4 py-2">
              <p className="min-w-0 break-words text-sm text-secondary">
                Öğretmen teslimini inceledi: {returnedAssignment.title}
              </p>
              <SafeLink
                href={returnedAssignment.href}
                className={secondaryLinkClass}
              >
                Teslimi incele
              </SafeLink>
            </div>
          )}
          {unreadCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-2xl border border-border-subtle bg-surface-1 px-4 py-2">
              <p className="text-sm text-secondary">
                Uğur Hoca sana {unreadCount} yeni belge gönderdi
              </p>
              <SafeLink href="/profil" className={secondaryLinkClass}>
                Profilde aç
              </SafeLink>
            </div>
          )}
          {!user && (
            <SafeLink href="/deneme-salonu" className={rowClass}>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-bg text-accent-fg">
                <Play className="size-4" aria-hidden="true" />
              </span>
              <span className="flex-1 font-display text-sm font-bold text-primary sm:text-base">
                Giriş yapmadan soru ve oyun dene
              </span>
              <ArrowRight
                className="size-5 shrink-0 text-accent-fg"
                aria-hidden="true"
              />
            </SafeLink>
          )}
        </div>
      </div>

      {recentDocumentsSlot}

      <div
        hidden={waitingForUser}
        className={
          !user
            ? "mt-6 space-y-4 [[data-auth='1']_&]:hidden"
            : 'mt-6 space-y-4'
        }
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <FeatureCard
            title="Yazılıya hazırlık"
            subtitle={`${activeGrade}. sınıf örnek yazılı sınavları`}
            href={examHref}
            image="yazili"
          />
          <FeatureCard
            title="Takıldın mı?"
            subtitle="Sorunu Uğur Hoca'ya yaz"
            href="#hocaya-yaz"
            image="soru"
          />
          <FeatureCard
            title="Zihin oyunları"
            subtitle={user ? 'Oynayarak pratik yap' : 'Giriş yaparak oyna'}
            href="/oyunlar"
            image="oyun"
          />
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <AccessLink
            title="Konu anlatımları"
            subtitle="Örneklerle öğren"
            href={topicsHref}
            icon={BookOpen}
          />
          {activeQuizCountPromise ? (
            <Suspense
              fallback={
                <OnlineTestsAccessLink
                  user={user}
                  activeQuizCount={activeQuizCount ?? null}
                />
              }
            >
              <ResolvedOnlineTestsAccessLink
                user={user}
                activeQuizCountPromise={activeQuizCountPromise}
              />
            </Suspense>
          ) : (
            <OnlineTestsAccessLink
              user={user}
              activeQuizCount={activeQuizCount}
            />
          )}
          <AccessLink
            title={user ? 'Rozetlerim' : 'Meydan okuma'}
            subtitle={user ? 'Kazandığın rozetler' : 'Günlük hedef ve rozet'}
            href={user ? '/profil' : '/meydan-okuma'}
            icon={Award}
          />
        </div>
      </div>
      <nav
        aria-label="Hızlı araçlar"
        className="my-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary"
      >
        <SafeLink href="/araclar" className={secondaryLinkClass}>
          Hızlı araçlar
        </SafeLink>
        {tools.map(
          ({ label, open }) =>
            open && (
              <button
                key={label}
                type="button"
                onClick={open}
                className="min-h-11 rounded-full border border-border-default bg-surface-1 px-3 font-semibold text-primary transition-colors hover:bg-surface-2"
              >
                {label}
              </button>
            ),
        )}
      </nav>
    </section>
  );
}
