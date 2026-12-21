'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Target, Sparkles, ArrowRight, Flame } from 'lucide-react';
import { featuredExams } from '@/lib/examDates';

type ExamCountdownCardProps = {
  userGrade?: number | string | null;
  isLight?: boolean;
};

type TimeLeft = {
  days: number;
  hours: number;
  isCompleted: boolean;
  minutes: number;
};

export function getTimeRemaining(
  targetDate: string,
  referenceTime = Date.now(),
): TimeLeft {
  const total = new Date(targetDate).getTime() - referenceTime;
  if (total <= 0) {
    return { days: 0, hours: 0, isCompleted: true, minutes: 0 };
  }
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((total / (1000 * 60)) % 60);
  return { days, hours, isCompleted: false, minutes };
}

export function getMotivationMotto(
  daysLeft: number,
  examTitle: string,
  isCompleted = false,
): string {
  if (isCompleted) {
    return `${examTitle} tamamlandı. Yeni dönem sınav takvimi açıklandığında buradan takip edebilirsin.`;
  }
  if (daysLeft > 120) {
    return `Büyük hedefler sabırlı adımlarla inşa edilir. ${examTitle} yolculuğunda bugün çözdüğün her soru geleceğini şekillendirir!`;
  }
  if (daysLeft > 45) {
    return `Tempo artıyor! Düzenli tekrar ve deneme analizleriyle eksik kazanımlarını hızla kapatıyorsun.`;
  }
  return `Son düzlük! Sakin kal, stratejine güven ve soru çözme rutinini kararlılıkla sürdür.`;
}

export function ExamCountdownCard({
  userGrade,
  isLight = false,
}: ExamCountdownCardProps) {
  const defaultExamId = useMemo(() => {
    const gradeNum = Number(userGrade);
    const lgsId =
      featuredExams.find((e) => e.id.includes('lgs'))?.id || 'lgs-2027';
    const yksId =
      featuredExams.find((e) => e.id.includes('yks'))?.id || 'yks-2027';
    if (gradeNum === 8) return lgsId;
    if (gradeNum >= 10) return yksId;
    return lgsId;
  }, [userGrade]);

  const [selectedExamId, setSelectedExamId] = useState<string>(defaultExamId);
  const currentExam = useMemo(
    () =>
      featuredExams.find((e) => e.id === selectedExamId) || featuredExams[0],
    [selectedExamId],
  );

  // Sunucu ve ilk istemci renderı aynı değerleri kullanır; saat yalnız effect'te okunur.
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    isCompleted: false,
  });

  useEffect(() => {
    setTimeLeft(getTimeRemaining(currentExam.targetDate));
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(currentExam.targetDate));
    }, 60000);
    return () => clearInterval(timer);
  }, [currentExam]);

  const motto = useMemo(
    () =>
      getMotivationMotto(
        timeLeft.days,
        currentExam.title.replace("'ye Kalan Süre", ''),
        timeLeft.isCompleted,
      ),
    [timeLeft.days, timeLeft.isCompleted, currentExam.title],
  );

  const [targetNet, setTargetNet] = useState(
    currentExam.id.includes('lgs') ? 18 : 32,
  );

  useEffect(() => {
    let target = currentExam.id.includes('lgs') ? 18 : 32;
    try {
      const saved = localStorage.getItem(
        `ugurhoca_exam_target_${currentExam.id}`,
      );
      const value = saved ? parseFloat(saved) : NaN;
      if (Number.isFinite(value) && value > 0) target = value;
    } catch {
      // Depolama kapalıysa sınavın varsayılan hedefi kullanılır.
    }
    setTargetNet(target);
  }, [currentExam.id]);

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 transition-all shadow-xl backdrop-blur-xl relative overflow-hidden ${
        isLight
          ? 'border-indigo-100 bg-white/90 text-slate-900 shadow-indigo-950/5'
          : 'border-white/10 bg-slate-900/80 text-white shadow-indigo-950/30'
      }`}
    >
      {/* Background Subtle Gradient Glow */}
      <div
        className="absolute -top-24 -right-24 h-56 w-56 rounded-full blur-3xl pointer-events-none bg-brand-secondary/20"
        aria-hidden="true"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-default dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-lg shadow-indigo-500/20 bg-brand-secondary text-slate-950 dark:text-slate-950">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base sm:text-lg font-bold">
                {timeLeft.isCompleted
                  ? `${currentExam.title.replace("'ye Kalan Süre", '')} tamamlandı`
                  : currentExam.title}
              </h3>
              <span className="rounded-full bg-indigo-500/20 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:text-sky-300">
                {currentExam.provider}
              </span>
            </div>
            <p className="text-xs text-secondary mt-0.5">
              {currentExam.dateLabel}
            </p>
          </div>
        </div>

        {/* Exam Switcher Tabs */}
        <div className="flex items-center gap-1 bg-surface-2 dark:bg-white/5 border border-default dark:border-white/10 rounded-xl p-1 self-start sm:self-center">
          {featuredExams.map((exam) => (
            <button
              key={exam.id}
              type="button"
              onClick={() => setSelectedExamId(exam.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedExamId === exam.id
                  ? 'shadow-sm bg-brand-primary text-slate-950 dark:text-slate-950'
                  : 'text-secondary hover:text-primary dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {exam.id.includes('lgs') ? 'LGS' : 'YKS'}
            </button>
          ))}
        </div>
      </div>

      {timeLeft.isCompleted ? (
        <div className="my-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-900 dark:text-emerald-100">
          Bu yılın sınavı tamamlandı. Yeni tarih duyurulduğunda geri sayım
          otomatik olarak burada başlayacak.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 my-4">
          <div className="rounded-2xl border border-default dark:border-white/10 bg-surface-2/60 dark:bg-white/5 p-3 text-center">
            <div className="text-2xl sm:text-3xl font-black bg-gradient-to-br from-slate-900 to-indigo-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              {timeLeft.days}
            </div>
            <div className="text-[11px] font-semibold text-secondary uppercase tracking-wider mt-0.5">
              Gün
            </div>
          </div>
          <div className="rounded-2xl border border-default dark:border-white/10 bg-surface-2/60 dark:bg-white/5 p-3 text-center">
            <div className="text-2xl sm:text-3xl font-black bg-gradient-to-br from-slate-900 to-indigo-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              {timeLeft.hours}
            </div>
            <div className="text-[11px] font-semibold text-secondary uppercase tracking-wider mt-0.5">
              Saat
            </div>
          </div>
          <div className="rounded-2xl border border-default dark:border-white/10 bg-surface-2/60 dark:bg-white/5 p-3 text-center">
            <div className="text-2xl sm:text-3xl font-black bg-gradient-to-br from-slate-900 to-indigo-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              {timeLeft.minutes}
            </div>
            <div className="text-[11px] font-semibold text-secondary uppercase tracking-wider mt-0.5">
              Dakika
            </div>
          </div>
        </div>
      )}

      {/* Motivational Motto & Target Net Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-default dark:border-white/10">
        <div className="flex items-start gap-2 max-w-lg">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-secondary dark:text-slate-300 italic leading-relaxed">
            {motto}
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-accent-success-ink bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-xl">
            <Target className="w-3.5 h-3.5" />
            Hedef: {targetNet} Net
          </span>
          {currentExam.toolHref && (
            <Link
              href={currentExam.toolHref}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-white transition-colors"
            >
              <span>Program</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
