'use client';

import { Suspense, use, useEffect, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  ClipboardCheck,
  Gamepad2,
  Play,
  Ruler,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { SafeLink } from '@/components/SafeLink';
import type {
  AuthenticatedHomeSummary,
  HomeSummaryStatus,
} from '@/features/home/hooks/useHomePageData';
import type { AppUser } from '@/types';
import {
  buildWeeklyCurriculumHref,
  type CurriculumCardInput,
} from './HomeWeeklyCurriculumSection';
import {
  resolveIllustrationKind,
  UnitNotebookIllustration,
} from './UnitNotebookIllustration';

type HomeHeroSectionProps = {
  user?: AppUser | null;
  activeQuizCount?: number | null;
  activeQuizCountPromise?: Promise<number | null>;
  weeklyItems?: readonly CurriculumCardInput[];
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
    <div role="group" aria-label={label} className="grid grid-cols-4 gap-2">
      {grades.map((grade) => (
        <button
          key={grade}
          type="button"
          aria-pressed={selected === grade}
          onClick={() => onSelect(grade)}
          className={`min-h-[44px] rounded-xl border px-1 text-sm font-bold active:scale-[0.98] ${
            selected === grade
              ? 'border-transparent bg-action-primary-bg text-action-primary-fg'
              : 'border-border-default bg-surface-1 text-primary hover:bg-surface-2'
          }`}
        >
          {grade}. Sınıf
        </button>
      ))}
    </div>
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
        className="surface-study-hero min-h-[268px] max-w-[720px] rounded-3xl p-5 sm:p-7"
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
  const weeklyItem = weeklyItems?.find((item) => item.grade === activeGrade);
  const curriculum = weeklyItem ?? curriculumExamples[activeGrade];
  const curriculumHref = buildWeeklyCurriculumHref(curriculum);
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
  const curriculumPeriod = !weeklyItem
    ? 'Örnek konu'
    : curriculum.period === 'upcoming'
      ? 'Sıradaki hafta'
      : curriculum.period === 'past'
        ? 'Önceki hafta'
        : 'Bu hafta';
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

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,720px)_376px] lg:items-stretch lg:gap-6">
          <div className="min-w-0 space-y-3.5">
            {!user && (
              <div className="space-y-2">
                <p className="font-display text-xl font-extrabold text-primary">
                  Sınıfını seç
                </p>
                <GradeSelector
                  label="Sınıfını seç"
                  selected={guestGrade}
                  onSelect={selectGuestGrade}
                />
              </div>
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
            <div className="surface-study-hero rounded-3xl p-5 sm:min-h-[268px] sm:p-7">
              <div className="flex items-center gap-2 sm:gap-5">
                <div className="min-w-0 flex-1">
                  <p
                    className={`inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide ${
                      assignment?.isOverdue
                        ? 'text-tone-danger-fg'
                        : 'text-[var(--study-hero-badge)]'
                    }`}
                  >
                    {assignment && (
                      <CalendarCheck
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {assignment?.badgeLabel ??
                      curriculum.periodBadgeLabel ??
                      'HAFTANIN KONUSU'}
                  </p>
                  <h1 className="mt-2 break-words font-display text-2xl font-extrabold leading-tight tracking-tight text-primary sm:text-4xl">
                    {assignment?.title ?? curriculum.topic}
                  </h1>
                  <p className="mt-2.5 break-words text-sm text-secondary sm:text-base">
                    {description}
                  </p>
                </div>
                <UnitNotebookIllustration
                  unitOrTopic={illustrationUnit || illustrationTopic}
                  kind={
                    illustrationKind === 'general'
                      ? undefined
                      : illustrationKind
                  }
                  className="h-auto w-[34%] max-w-28 shrink-0 sm:w-40 sm:max-w-none md:w-52"
                />
              </div>
              <div className="mt-5 flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:gap-x-5">
                <SafeLink
                  href={assignment?.href ?? curriculumHref}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-action-primary-bg px-5 py-3 font-display font-bold text-action-primary-fg shadow-[0_4px_0_var(--action-primary-edge)] transition-colors hover:bg-action-primary-hover sm:w-auto"
                >
                  {assignment ? 'Ödevi aç' : 'Yaprak testleri gör'}
                  <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
                </SafeLink>
                {assignment ? (
                  pendingCount > 1 && (
                    <SafeLink href="/odevler" className={secondaryLinkClass}>
                      {pendingCount} ödevin tümünü gör
                    </SafeLink>
                  )
                ) : (
                  <SafeLink href={topicsHref} className={secondaryLinkClass}>
                    Tüm konular
                  </SafeLink>
                )}
              </div>
            </div>

            {assignment && (
              <SafeLink href={curriculumHref} className={rowClass}>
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
          </div>

          <div className="flex flex-col gap-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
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
            </div>
            <div className="grid grid-cols-2 gap-3.5 lg:max-h-72 lg:flex-1">
              <SafeLink
                href="/oyunlar"
                className="card-notebook-play flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-3xl p-4 text-center sm:min-h-[96px] sm:max-lg:flex-row sm:max-lg:gap-3 sm:max-lg:text-left lg:min-h-[176px]"
              >
                <span className="relative shrink-0" aria-hidden="true">
                  <Gamepad2
                    className="size-12 -rotate-12"
                    fill="var(--tone-play-grid)"
                  />
                  <Sparkles className="absolute -right-1 -top-1 size-4 text-[var(--tone-play-muted)]" />
                </span>
                <span>
                  <span className="block font-display text-base font-extrabold leading-tight sm:text-lg">
                    Zihin oyunları
                  </span>{' '}
                  <span className="mt-1 block text-xs text-[var(--tone-play-muted)]">
                    {user ? 'Oynayarak pratik yap' : 'Giriş yaparak oyna'}
                  </span>
                </span>
              </SafeLink>
              <SafeLink
                href={user ? '/profil' : '/meydan-okuma'}
                className="card-notebook-reward flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-3xl p-4 text-center sm:min-h-[96px] sm:max-lg:flex-row sm:max-lg:gap-3 sm:max-lg:text-left lg:min-h-[176px]"
              >
                <svg
                  viewBox="0 0 48 48"
                  className="size-12 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="m15 26-5 17 9-4 5 6 4-16m3-3 7 17-9-4-5 6"
                    fill="var(--tone-play-edge)"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="24"
                    cy="18"
                    r="14"
                    fill="var(--tone-reward-bg)"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <circle
                    cx="24"
                    cy="18"
                    r="11"
                    fill="var(--tone-reward-grid)"
                    stroke="var(--tone-reward-border)"
                  />
                  <path
                    d="m24 10 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8Z"
                    fill="var(--tone-reward-border)"
                    stroke="currentColor"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>
                  <span className="block font-display text-base font-extrabold leading-tight sm:text-lg">
                    {user ? 'Rozetlerim' : 'Meydan okuma'}
                  </span>{' '}
                  <span className="mt-1 block text-xs text-[var(--tone-reward-muted)]">
                    {user ? 'Kazandığın rozetler' : 'Günlük hedef ve rozet'}
                  </span>
                </span>
              </SafeLink>
            </div>
          </div>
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
      {recentDocumentsSlot}
    </section>
  );
}
