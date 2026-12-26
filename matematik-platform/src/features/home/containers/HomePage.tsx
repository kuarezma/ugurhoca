'use client';

import {
  useDeferredValue,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from 'react';
import dynamic from 'next/dynamic';
import { ChevronDown } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { HomeDailyQuote } from '@/features/home/components/HomeDailyQuote';
import { HomeExamCountdownSection } from '@/features/home/components/HomeExamCountdownSection';
import { HomeFooter } from '@/features/home/components/HomeFooter';
import { HomeHowItWorksSection } from '@/features/home/components/HomeHowItWorksSection';
import { HomeHeroSection } from '@/features/home/components/HomeHeroSection';
import { HomeNavbar } from '@/features/home/components/HomeNavbar';
import {
  HomeWeeklyCurriculumSection,
  type CurriculumCardInput,
} from '@/features/home/components/HomeWeeklyCurriculumSection';
import { HomeUserContext } from '@/features/home/components/HomeRecentDocumentsSection';
import { HomeSupportSection } from '@/features/home/components/HomeSupportSection';
import { useHomePageData } from '@/features/home/hooks/useHomePageData';
import type {
  WeeklyPlan,
  WeeklyQuizzes,
  WeeklyWorksheets,
} from '@/features/home/weekly-plan-types';
import { ActiveLiveLessonBadge } from '@/features/live-lessons/components/ActiveLiveLessonBadge';

const ExamScoreCalculatorModal = dynamic(
  () =>
    import('@/components/ExamScoreCalculatorModal').then((m) => ({
      default: m.ExamScoreCalculatorModal,
    })),
  { ssr: false },
);

const FocusPomodoroModal = dynamic(
  () =>
    import('@/components/FocusPomodoroModal').then((m) => ({
      default: m.FocusPomodoroModal,
    })),
  { ssr: false },
);

const TopicChecklistModal = dynamic(
  () =>
    import('@/features/programs/components/TopicChecklistModal').then((m) => ({
      default: m.TopicChecklistModal,
    })),
  { ssr: false },
);

const MathGraphVisualizerModal = dynamic(
  () =>
    import('@/components/MathGraphVisualizerModal').then((m) => ({
      default: m.MathGraphVisualizerModal,
    })),
  { ssr: false },
);

const VisualMathProofsModal = dynamic(
  () =>
    import('@/components/VisualMathProofsModal').then((m) => ({
      default: m.VisualMathProofsModal,
    })),
  { ssr: false },
);

const QuickFormulaCheatSheetModal = dynamic(
  () =>
    import('@/components/QuickFormulaCheatSheetModal').then((m) => ({
      default: m.QuickFormulaCheatSheetModal,
    })),
  { ssr: false },
);

const MathGlossaryModal = dynamic(
  () =>
    import('@/features/programs/components/MathGlossaryModal').then((m) => ({
      default: m.MathGlossaryModal,
    })),
  { ssr: false },
);

const FormulaFlashcardsModal = dynamic(
  () =>
    import('@/features/programs/components/FormulaFlashcardsModal').then(
      (m) => ({
        default: m.FormulaFlashcardsModal,
      }),
    ),
  { ssr: false },
);

const ScratchpadModal = dynamic(() => import('@/components/ScratchpadModal'), {
  ssr: false,
});

const ExamTopicWeightMatrixModal = dynamic(
  () =>
    import('@/features/programs/components/ExamTopicWeightMatrixModal').then(
      (m) => ({
        default: m.ExamTopicWeightMatrixModal,
      }),
    ),
  { ssr: false },
);

const PrintableWeeklyPlannerModal = dynamic(
  () =>
    import('@/features/programs/components/PrintableWeeklyPlannerModal').then(
      (m) => ({
        default: m.PrintableWeeklyPlannerModal,
      }),
    ),
  { ssr: false },
);

const FormulaSpeedDrillModal = dynamic(
  () => import('@/features/programs/components/FormulaSpeedDrillModal'),
  { ssr: false },
);

type HomePageProps = {
  /** Yayındaki etkin test sayısı (0 ise yaprak testlere yönlendirilir, null ise varsayılan davranış korunur). */
  activeQuizCount?: number | null;
  /** İlk HTML'i bekletmemek için sunucudan akışla iletilen etkin test sayısı sözü. */
  activeQuizCountPromise?: Promise<number | null>;
  /** Duyurular kendi Suspense sınırında stream edilir; hero bu sorguyu beklemez. */
  announcementsSlot?: ReactNode;
  /** Son eklenen içerikler; düzen kaymasın diye sayfayla birlikte gelir. */
  recentDocumentsSlot?: ReactNode;
  /** Resmi 2026-2027 yıllık planından sunucuda çözümlenen haftalık müfredat kartları. */
  weeklyCurriculumSlot?: ReactNode;
  weeklyItems?: readonly CurriculumCardInput[];
  weeklyPlan?: WeeklyPlan;
  /** Haftalık konuların yaprak test bağlantıları; ilk HTML bunu beklemez. */
  worksheetsPromise?: Promise<WeeklyWorksheets>;
  quizzesPromise?: Promise<WeeklyQuizzes>;
};

export default function HomePage({
  activeQuizCount,
  activeQuizCountPromise,
  announcementsSlot,
  recentDocumentsSlot,
  weeklyCurriculumSlot,
  weeklyItems,
  weeklyPlan,
  worksheetsPromise,
  quizzesPromise,
}: HomePageProps) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const guideId = useId();
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false);
  const [flashcardSubject, setFlashcardSubject] = useState<
    string | undefined
  >();
  const [isSpeedDrillOpen, setIsSpeedDrillOpen] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [calculatorState, setCalculatorState] = useState<{
    isOpen: boolean;
    hasOpened: boolean;
    tab: 'lgs' | 'yks';
  }>({ isOpen: false, hasOpened: false, tab: 'lgs' });
  const [isPomodoroOpen, setIsPomodoroOpen] = useState(false);
  const [isChecklistOpen, setIsChecklistOpen] = useState(false);
  const [isGraphOpen, setIsGraphOpen] = useState(false);
  const [isProofsOpen, setIsProofsOpen] = useState(false);
  const [isCheatSheetOpen, setIsCheatSheetOpen] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [isTopicWeightsOpen, setIsTopicWeightsOpen] = useState(false);
  const [isWeeklyPlannerOpen, setIsWeeklyPlannerOpen] = useState(false);

  useEffect(() => {
    const openTool = (tool: string | null | undefined, tab?: string | null) => {
      if (tool === 'calculator') {
        const nextTab = tab === 'yks' ? 'yks' : 'lgs';
        setCalculatorState({
          isOpen: true,
          hasOpened: true,
          tab: nextTab,
        });
      } else if (tool === 'pomodoro') {
        setIsPomodoroOpen(true);
      } else if (tool === 'checklist') {
        setIsChecklistOpen(true);
      } else if (tool === 'graph') {
        setIsGraphOpen(true);
      } else if (tool === 'proofs') {
        setIsProofsOpen(true);
      } else if (tool === 'flashcards') {
        setIsFlashcardsOpen(true);
      } else if (tool === 'scratchpad') {
        setIsScratchpadOpen(true);
      } else if (tool === 'cheat-sheet' || tool === 'formulas') {
        setIsCheatSheetOpen(true);
      } else if (tool === 'glossary') {
        setIsGlossaryOpen(true);
      } else if (tool === 'topic-weights' || tool === 'weights') {
        setIsTopicWeightsOpen(true);
      } else if (tool === 'weekly-planner' || tool === 'planner') {
        setIsWeeklyPlannerOpen(true);
      } else if (tool === 'speed-drill' || tool === 'drill') {
        setIsSpeedDrillOpen(true);
      }
    };

    const handleToolEvent = (event: Event) => {
      const { detail } = event as CustomEvent<{
        tool: string;
        tab?: 'lgs' | 'yks';
      }>;
      openTool(detail?.tool, detail?.tab);
    };

    window.addEventListener('ugurhoca:open-tool', handleToolEvent);

    const params = new URLSearchParams(window.location.search);
    openTool(params.get('tool'), params.get('tab'));

    return () =>
      window.removeEventListener('ugurhoca:open-tool', handleToolEvent);
  }, []);

  const {
    handleLogout,
    user,
    hasAuthHint = false,
    summary = null,
    summaryStatus = 'idle',
    reloadSummary,
  } = useHomePageData();
  // Profil erken gelirse, akıştaki belge bölümü önce sunucu HTML'iyle eşleşsin.
  const documentsUser = useDeferredValue(user);

  return (
    <HomeUserContext.Provider value={documentsUser}>
      <main className="home-page relative min-h-screen overflow-x-clip bg-transparent light-atmosphere">
        <HomeNavbar user={user} onLogout={handleLogout} />
        <ActiveLiveLessonBadge userId={user?.id} />
        <div className="pt-[calc(5.25rem+env(safe-area-inset-top))] md:pt-24">
          <HomeHeroSection
            user={user}
            activeQuizCount={activeQuizCount}
            activeQuizCountPromise={activeQuizCountPromise}
            weeklyItems={weeklyItems}
            weeklyPlan={weeklyPlan}
            worksheetsPromise={worksheetsPromise}
            quizzesPromise={quizzesPromise}
            summary={summary}
            summaryStatus={summaryStatus}
            hasAuthHint={hasAuthHint}
            onReloadSummary={reloadSummary}
            recentDocumentsSlot={recentDocumentsSlot}
            onOpenFlashcards={() => setIsFlashcardsOpen(true)}
            onOpenScratchpad={() => setIsScratchpadOpen(true)}
            onOpenCalculator={(tab) =>
              setCalculatorState({
                isOpen: true,
                hasOpened: true,
                tab: tab === 'yks' ? 'yks' : 'lgs',
              })
            }
            onOpenPomodoro={() => setIsPomodoroOpen(true)}
            onOpenChecklist={() => setIsChecklistOpen(true)}
            onOpenGraph={() => setIsGraphOpen(true)}
            onOpenProofs={() => setIsProofsOpen(true)}
            onOpenCheatSheet={() => setIsCheatSheetOpen(true)}
            onOpenGlossary={() => setIsGlossaryOpen(true)}
            onOpenTopicWeights={() => setIsTopicWeightsOpen(true)}
            onOpenWeeklyPlanner={() => setIsWeeklyPlannerOpen(true)}
            onOpenSpeedDrill={() => setIsSpeedDrillOpen(true)}
          />

          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            <details className="study-panel group/topics px-4 sm:px-6">
              <summary className="flex items-center justify-between gap-2 list-none cursor-pointer py-4 font-display text-lg font-bold text-primary">
                Tüm sınıfların haftalık konuları{' '}
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 group-open/topics:rotate-180"
                />
              </summary>
              {weeklyCurriculumSlot ?? (
                <HomeWeeklyCurriculumSection items={weeklyItems} />
              )}
            </details>
            <section className="study-panel my-4 px-4 py-2 sm:px-6">
              <button
                type="button"
                aria-expanded={isGuideOpen}
                aria-controls={guideId}
                onClick={() => setIsGuideOpen((open) => !open)}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg text-left font-display text-lg font-bold text-primary"
              >
                Duyurular ve kullanım rehberi
                <ChevronDown
                  aria-hidden="true"
                  className={`size-5 shrink-0 transition-transform ${isGuideOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <div id={guideId} hidden={!isGuideOpen}>
                {isGuideOpen && (
                  <>
                    <HomeHowItWorksSection
                      activeQuizCount={activeQuizCount}
                      activeQuizCountPromise={activeQuizCountPromise}
                    />
                    {announcementsSlot}
                  </>
                )}
              </div>
            </section>
          </div>
          {/* 3. LGS ve YKS Sayacı */}
          <HomeExamCountdownSection
            onOpenCalculator={(tab) =>
              setCalculatorState({
                isOpen: true,
                hasOpened: true,
                tab: tab === 'yks' ? 'yks' : 'lgs',
              })
            }
            middleSchoolOnly={!user}
            userGrade={user?.grade}
          />

          {/* 4. Günün Sözü */}
          <div className="defer-section">
            <HomeDailyQuote />
          </div>

          {/* 5. Uğur Hoca'ya Yaz */}
          <div className="defer-section">
            <HomeSupportSection user={user} />
          </div>

          {/* 6. Footer */}
          <div className="defer-section">
            <HomeFooter
              activeQuizCount={activeQuizCount}
              activeQuizCountPromise={activeQuizCountPromise}
            />
          </div>
        </div>
        {isFlashcardsOpen ? (
          <FormulaFlashcardsModal
            isOpen={isFlashcardsOpen}
            initialSubject={flashcardSubject}
            onClose={() => {
              setIsFlashcardsOpen(false);
              setFlashcardSubject(undefined);
            }}
          />
        ) : null}
        {isScratchpadOpen ? (
          <ScratchpadModal
            isOpen={isScratchpadOpen}
            onClose={() => setIsScratchpadOpen(false)}
          />
        ) : null}
        {calculatorState.hasOpened ? (
          <ExamScoreCalculatorModal
            isOpen={calculatorState.isOpen}
            initialTab={calculatorState.tab}
            onClose={() =>
              setCalculatorState((prev) => ({ ...prev, isOpen: false }))
            }
          />
        ) : null}
        {isPomodoroOpen ? (
          <FocusPomodoroModal
            isOpen={isPomodoroOpen}
            onClose={() => setIsPomodoroOpen(false)}
          />
        ) : null}
        {isChecklistOpen ? (
          <TopicChecklistModal
            isOpen={isChecklistOpen}
            onClose={() => setIsChecklistOpen(false)}
          />
        ) : null}
        {isGraphOpen ? (
          <MathGraphVisualizerModal
            isOpen={isGraphOpen}
            onClose={() => setIsGraphOpen(false)}
            isLight={isLight}
          />
        ) : null}
        {isProofsOpen ? (
          <VisualMathProofsModal
            isOpen={isProofsOpen}
            onClose={() => setIsProofsOpen(false)}
            isLight={isLight}
          />
        ) : null}
        {isCheatSheetOpen ? (
          <QuickFormulaCheatSheetModal
            isOpen={isCheatSheetOpen}
            onClose={() => setIsCheatSheetOpen(false)}
            isLight={isLight}
          />
        ) : null}
        {isGlossaryOpen ? (
          <MathGlossaryModal
            isOpen={isGlossaryOpen}
            onClose={() => setIsGlossaryOpen(false)}
            isLight={isLight}
          />
        ) : null}
        {isTopicWeightsOpen ? (
          <ExamTopicWeightMatrixModal
            isOpen={isTopicWeightsOpen}
            onClose={() => setIsTopicWeightsOpen(false)}
          />
        ) : null}
        {isWeeklyPlannerOpen ? (
          <PrintableWeeklyPlannerModal
            isOpen={isWeeklyPlannerOpen}
            onClose={() => setIsWeeklyPlannerOpen(false)}
          />
        ) : null}
        {isSpeedDrillOpen ? (
          <FormulaSpeedDrillModal
            isOpen={isSpeedDrillOpen}
            onClose={() => setIsSpeedDrillOpen(false)}
            onOpenFlashcards={() => {
              setIsSpeedDrillOpen(false);
              setIsFlashcardsOpen(true);
            }}
          />
        ) : null}
      </main>
    </HomeUserContext.Provider>
  );
}
