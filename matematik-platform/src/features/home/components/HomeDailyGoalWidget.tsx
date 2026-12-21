'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  Flame,
  Plus,
  Minus,
  CheckCircle2,
  Settings2,
  Sparkles,
  ShieldCheck,
  Award,
  Circle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  getDailyGoal,
  setDailyTarget,
  incrementQuestionsSolved,
  decrementQuestionsSolved,
  getDailyQuestStatus,
  markDailyQuest,
  type DailyGoalData,
} from '@/lib/dailyGoalStorage';
import { fireConfetti } from '@/components/ConfettiBurst';

export function HomeDailyGoalWidget(_props: { isLight?: boolean }) {
  const [goalData, setGoalData] = useState<DailyGoalData>(() => getDailyGoal());
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [newTargetInput, setNewTargetInput] = useState('20');
  const [isQuestsExpanded, setIsQuestsExpanded] = useState(true);

  useEffect(() => {
    setGoalData(getDailyGoal());

    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<DailyGoalData>;
      if (customEvent.detail) {
        setGoalData(customEvent.detail);
      } else {
        setGoalData(getDailyGoal());
      }
    };

    window.addEventListener('ugurhoca:daily-goal-updated', handleUpdate);
    return () =>
      window.removeEventListener('ugurhoca:daily-goal-updated', handleUpdate);
  }, []);

  const progressPercent = Math.min(
    100,
    Math.round((goalData.solved / goalData.target) * 100),
  );
  const isCompleted = goalData.solved >= goalData.target;
  const remaining = Math.max(0, goalData.target - goalData.solved);

  const handleAdd = (amount: number) => {
    const prevSolved = goalData.solved;
    const updated = incrementQuestionsSolved(amount);
    setGoalData(updated);

    if (prevSolved < goalData.target && updated.solved >= updated.target) {
      void fireConfetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
      });
    }
  };

  const handleDecrement = () => {
    const updated = decrementQuestionsSolved(1);
    setGoalData(updated);
  };

  const handleSaveTarget = () => {
    const num = parseInt(newTargetInput, 10);
    if (!isNaN(num) && num >= 5 && num <= 500) {
      const updated = setDailyTarget(num);
      setGoalData(updated);
      setIsEditingTarget(false);
    }
  };

  const questStatus = getDailyQuestStatus(goalData);
  const completedQuestsCount =
    (questStatus.challengeDone ? 1 : 0) +
    (questStatus.targetProgressDone ? 1 : 0) +
    (questStatus.reviewDone ? 1 : 0);
  const allQuestsCompleted = completedQuestsCount === 3;

  const handleToggleReviewQuest = () => {
    const nextStatus = !questStatus.reviewDone;
    const updated = markDailyQuest('review', nextStatus);
    setGoalData(updated);
    if (nextStatus) {
      void fireConfetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.7 },
      });
    }
  };

  return (
    <section
      className="relative px-4 py-4 sm:py-6"
      aria-label="Günlük Soru Hedefim"
    >
      <div className="relative mx-auto max-w-[1072px]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-border-default bg-surface-1 p-5 sm:p-6 shadow-bento transition-all duration-300"
        >
          {/* Subtle Ambient Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-6 -bottom-6 h-40 w-40 rounded-full bg-tone-success-bg blur-3xl"
          />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Info & Streak */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-tone-success-border bg-tone-success-bg text-tone-success-fg font-bold shadow-sm">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm sm:text-base font-bold text-primary flex items-center gap-2">
                      Günlük Soru Hedefim
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-tone-success-border bg-tone-success-bg px-2 py-0.5 text-[11px] font-bold text-tone-success-fg">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Hedef Tamam!
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-secondary">
                      {isCompleted
                        ? 'Harika bir disiplin! Bugün hedefini aştın, çalışmaya devam edebilirsin 🚀'
                        : remaining > 0
                          ? `Bugünkü hedefe ulaşmak için ${remaining} soru kaldı.`
                          : 'Hedefine ulaştın!'}
                    </p>
                  </div>
                </div>

                {/* Streak Badge */}
                <div
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold shadow-sm ${
                    goalData.streak > 0
                      ? 'border-tone-warn-border bg-tone-warn-bg text-tone-warn-fg'
                      : 'border-border-subtle bg-surface-2 text-secondary'
                  }`}
                  title="Üst üste soru hedefini tamamladığın gün sayısı"
                >
                  <Flame
                    className={`h-4 w-4 ${
                      goalData.streak > 0
                        ? 'text-tone-warn-fg fill-current'
                        : 'text-tertiary'
                    }`}
                  />
                  <span>
                    {goalData.streak > 0
                      ? `${goalData.streak} Günlük Seri`
                      : 'Bugün Seriye Başla'}
                  </span>
                </div>
              </div>

              {/* Progress Bar & Numbers */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span className="text-secondary">
                    <strong
                      data-testid="solved-count"
                      className="text-sm font-bold text-tone-success-fg"
                    >
                      {goalData.solved}
                    </strong>{' '}
                    / {goalData.target} Soru
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-secondary">
                      %{progressPercent}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNewTargetInput(String(goalData.target));
                        setIsEditingTarget(!isEditingTarget);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary hover:text-primary underline underline-offset-2"
                      aria-label="Günlük hedefi düzenle"
                    >
                      <Settings2 className="h-3 w-3" /> Hedef: {goalData.target}
                    </button>
                  </div>
                </div>

                {/* Bar */}
                <div
                  className="h-3 w-full overflow-hidden rounded-full bg-surface-2"
                  role="progressbar"
                  aria-valuenow={goalData.solved}
                  aria-valuemin={0}
                  aria-valuemax={goalData.target}
                  aria-label={`Günlük hedef ilerlemesi: ${goalData.solved} / ${goalData.target}`}
                >
                  <motion.div
                    className="h-full rounded-full bg-brand-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </div>

            {/* Right: Quick Action Buttons & Zero Leakage badge */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2 lg:pt-0">
              <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => handleAdd(1)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95 bg-brand-primary hover:bg-brand-primary-soft text-primary shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                  aria-label="1 soru çözüldü ekle"
                >
                  <Plus className="h-3.5 w-3.5" /> +1 Soru
                </button>
                <button
                  type="button"
                  onClick={() => handleAdd(5)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 rounded-xl bg-tone-success-bg border border-tone-success-border px-3 py-2 text-xs font-bold text-tone-success-fg hover:opacity-90 transition active:scale-95"
                  aria-label="5 soru çözüldü ekle"
                >
                  <Sparkles className="h-3.5 w-3.5" /> +5 Soru
                </button>
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={goalData.solved <= 0}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-border-default bg-surface-1 text-secondary hover:bg-surface-2 disabled:opacity-40 transition"
                  aria-label="1 soru geri al"
                  title="Geri al"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                className="hidden md:flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-lg bg-surface-2 text-secondary"
                title="Soru ve seri verileriniz yalnızca tarayıcınızda güvenle saklanır, sunucuya aktarılmaz."
              >
                <ShieldCheck className="h-3.5 w-3.5 text-tone-success-fg" />
                <span>Gizli & Yerel</span>
              </div>
            </div>
          </div>

          {/* Target Editing Drawer / Expandable */}
          <AnimatePresence>
            {isEditingTarget && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 pt-3 border-t border-border-subtle overflow-hidden"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-secondary">
                    Günlük Hedef Belirle:
                  </span>
                  {[10, 20, 30, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        const updated = setDailyTarget(preset);
                        setGoalData(updated);
                        setIsEditingTarget(false);
                      }}
                      className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                        goalData.target === preset
                          ? 'bg-accent-bg text-accent-fg border border-border-strong'
                          : 'bg-surface-2 text-secondary hover:bg-surface-3 hover:text-primary'
                      }`}
                    >
                      {preset} Soru
                    </button>
                  ))}
                  <div className="flex items-center gap-1 ml-auto">
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={newTargetInput}
                      onChange={(e) => setNewTargetInput(e.target.value)}
                      className="w-16 rounded-lg border border-border-default bg-surface-2 px-2 py-1 text-xs font-bold text-primary"
                      aria-label="Özel hedef sayısı"
                    />
                    <button
                      type="button"
                      onClick={handleSaveTarget}
                      className="rounded-lg px-2.5 py-1 font-bold bg-brand-primary hover:bg-brand-primary-soft text-primary shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                    >
                      Kaydet
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Çok Aşamalı Günlük Görevler (Daily Quests) */}
          <div className="mt-5 pt-4 border-t border-border-subtle">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent-bg text-accent-fg">
                  <Award className="h-3.5 w-3.5" />
                </div>
                <h3 className="font-display text-xs sm:text-sm font-bold text-primary flex items-center gap-2">
                  Günün Çalışma Görevleri
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      allQuestsCompleted
                        ? 'bg-tone-success-bg text-tone-success-fg'
                        : 'bg-accent-bg text-accent-fg'
                    }`}
                  >
                    {completedQuestsCount}/3 Tamamlandı
                  </span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsQuestsExpanded((prev) => !prev)}
                className="p-1 rounded-lg text-xs flex items-center gap-1 text-secondary hover:text-primary transition"
                aria-label={
                  isQuestsExpanded ? 'Görevleri gizle' : 'Görevleri göster'
                }
              >
                <span className="text-[11px] hidden sm:inline">
                  {isQuestsExpanded ? 'Gizle' : 'Göster'}
                </span>
                {isQuestsExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>

            {isQuestsExpanded && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Görev 1: Günün Sorusu */}
                  <div
                    className={`p-3 rounded-2xl border transition-all flex items-start gap-2.5 ${
                      questStatus.challengeDone
                        ? 'bg-tone-success-bg border-tone-success-border'
                        : 'bg-surface-2 border-border-subtle'
                    }`}
                  >
                    <div className="mt-0.5">
                      {questStatus.challengeDone ? (
                        <CheckCircle2 className="h-4 w-4 text-tone-success-fg shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-tertiary shrink-0" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-tone-warn-fg">
                          1. Isınma · 10 XP
                        </span>
                        {questStatus.challengeDone && (
                          <span className="text-[10px] font-bold text-tone-success-fg">
                            Bitti
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold truncate text-primary">
                        Günün Sorusunu Çöz
                      </p>
                      <p className="text-[11px] mt-0.5 text-secondary">
                        Hızlı bir pratikle seriyi başlat.
                      </p>
                    </div>
                  </div>

                  {/* Görev 2: 15 Soru */}
                  <div
                    className={`p-3 rounded-2xl border transition-all flex items-start gap-2.5 ${
                      questStatus.targetProgressDone
                        ? 'bg-tone-success-bg border-tone-success-border'
                        : 'bg-surface-2 border-border-subtle'
                    }`}
                  >
                    <div className="mt-0.5">
                      {questStatus.targetProgressDone ? (
                        <CheckCircle2 className="h-4 w-4 text-tone-success-fg shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-tertiary shrink-0" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-tone-info-fg">
                          2. Pekiştirme · 25 XP
                        </span>
                        <span className="text-[10px] font-bold text-tertiary">
                          {Math.min(goalData.solved, 15)}/15
                        </span>
                      </div>
                      <p className="text-xs font-semibold truncate text-primary">
                        En Az 15 Soru Tamamla
                      </p>
                      <p className="text-[11px] mt-0.5 text-secondary">
                        Test veya serbest soru çöz.
                      </p>
                    </div>
                  </div>

                  {/* Görev 3: Formül / Hata Tekrarı */}
                  <div
                    className={`p-3 rounded-2xl border transition-all flex items-start gap-2.5 ${
                      questStatus.reviewDone
                        ? 'bg-tone-success-bg border-tone-success-border'
                        : 'bg-surface-2 border-border-subtle'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleToggleReviewQuest}
                      className="mt-0.5 focus:outline-none"
                      aria-label="Formül veya hata tekrarını tamamlandı işaretle"
                    >
                      {questStatus.reviewDone ? (
                        <CheckCircle2 className="h-4 w-4 text-tone-success-fg shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-tertiary hover:text-accent-fg shrink-0 transition" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-accent-fg">
                          3. Kalıcılık · 15 XP
                        </span>
                        {questStatus.reviewDone && (
                          <span className="text-[10px] font-bold text-tone-success-fg">
                            Bitti
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold truncate text-primary">
                        Formül veya Hata Tekrarı
                      </p>
                      <button
                        type="button"
                        onClick={handleToggleReviewQuest}
                        className="text-[11px] mt-0.5 underline text-left block text-accent-fg hover:text-primary"
                      >
                        {questStatus.reviewDone
                          ? 'Tamamlandı (Geri Al)'
                          : 'Tekrar Yapıldı İşaretle'}
                      </button>
                    </div>
                  </div>
                </div>

                {allQuestsCompleted && (
                  <div className="p-2.5 rounded-xl text-center text-xs font-bold border border-tone-success-border bg-tone-success-bg text-tone-success-fg flex items-center justify-center gap-2 animate-in fade-in">
                    <Sparkles className="h-4 w-4 text-tone-success-fg" />
                    <span>
                      Tebrikler! Bugünkü tüm görevleri tamamladın (+50 XP). Seri
                      Kalkanın güvende!
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
