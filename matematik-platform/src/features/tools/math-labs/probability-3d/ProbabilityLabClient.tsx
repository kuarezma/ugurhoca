'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { SafeLink as Link } from '@/components/SafeLink';
import {
  ArrowLeft,
  CheckCircle2,
  Dices,
  RefreshCw,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  bagToBuckets,
  computeTheoreticalPct,
  DIE_BUCKETS,
  generateProbabilityQuestion,
  runBatchTrials,
  type BagConfig,
  type ExperimentMode,
} from './math';

const Die3DStage = dynamic(
  () => import('./Die3DStage').then((m) => ({ default: m.Die3DStage })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[240px] sm:h-[260px] w-full items-center justify-center rounded-2xl border border-border-subtle bg-surface-2 text-xs font-bold text-secondary">
        3B Zar Sahnesi Yükleniyor...
      </div>
    ),
  },
);

export function ProbabilityLabClient() {
  const [tab, setTab] = useState<'sim' | 'quiz'>('sim');
  const [mode, setMode] = useState<ExperimentMode>('die');
  const [bag, setBag] = useState<BagConfig>({ red: 4, blue: 3, green: 2, amber: 1 });
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [totalTrials, setTotalTrials] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<string>('1');
  const [rollNonce, setRollNonce] = useState(0);

  const [quizSeed, setQuizSeed] = useState(811);
  const [picked, setPicked] = useState<number | null>(null);
  const [quizStats, setQuizStats] = useState({ ok: 0, total: 0 });

  const buckets = useMemo(
    () => (mode === 'die' ? DIE_BUCKETS : bagToBuckets(bag)),
    [mode, bag],
  );

  const quiz = useMemo(() => generateProbabilityQuestion(quizSeed), [quizSeed]);

  const resetSim = () => {
    setCounts({});
    setTotalTrials(0);
  };

  const handleRun = (n: number) => {
    const { counts: delta, lastId } = runBatchTrials(buckets, n);
    setCounts((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(delta)) {
        next[k] = (next[k] || 0) + v;
      }
      return next;
    });
    setTotalTrials((prev) => prev + n);
    if (lastId) {
      setLastOutcome(lastId);
      setRollNonce((r) => r + 1);
    }
  };

  const dieFace = Math.max(1, Math.min(6, Number(lastOutcome) || 1));

  return (
    <main className="page-surface min-h-screen gradient-bg px-4 pb-24 pt-[calc(5.25rem+env(safe-area-inset-top))] sm:px-6 sm:pt-24">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/araclar"
            className="inline-flex items-center gap-2 rounded-full border border-border-default bg-surface-1 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-secondary hover:text-primary transition"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Araçlar
          </Link>

          <div className="flex rounded-2xl border border-border-subtle bg-surface-1 p-1">
            <button
              type="button"
              onClick={() => setTab('sim')}
              className={`rounded-xl px-4 py-1.5 text-xs font-extrabold transition ${
                tab === 'sim'
                  ? 'bg-tone-info-bg text-tone-info-fg'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              Deney Simülatörü
            </button>
            <button
              type="button"
              onClick={() => {
                if (tab !== 'quiz') {
                  setTab('quiz');
                  setPicked(null);
                }
              }}
              className={`rounded-xl px-4 py-1.5 text-xs font-extrabold transition ${
                tab === 'quiz'
                  ? 'bg-tone-info-bg text-tone-info-fg'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              LGS Olasılık Testi ({quizStats.ok}/{quizStats.total})
            </button>
          </div>
        </div>

        <header className="rounded-3xl border border-border-default bg-surface-1 p-5 sm:p-6 shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-0.5 text-xs font-bold text-tone-info-fg">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            7–8. Sınıf · Basit Olayların Olma Olasılığı
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-black text-primary">
            3B Olasılık ve Veri Deney Simülatörü
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-secondary">
            3B zar atışı veya renkli top torbası ile 1, 10, 100 ve 1000 deney
            gerçekleştir; deney sayısı arttıkça deneysel olasılığın teorik
            olasılığa nasıl yakınsadığını canlı izle.
          </p>
        </header>

        {tab === 'sim' ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Sol: 3B Zar / Torba ve Deney Düğmeleri */}
            <section className="lg:col-span-5 rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('die');
                      resetSim();
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      mode === 'die'
                        ? 'border-tone-info-border bg-tone-info-bg text-tone-info-fg'
                        : 'border-border-subtle bg-surface-2 text-secondary'
                    }`}
                  >
                    3B Zar Atışı
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('bag');
                      resetSim();
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      mode === 'bag'
                        ? 'border-tone-info-border bg-tone-info-bg text-tone-info-fg'
                        : 'border-border-subtle bg-surface-2 text-secondary'
                    }`}
                  >
                    Renkli Top Torbası
                  </button>
                </div>
                <button
                  type="button"
                  onClick={resetSim}
                  className="inline-flex items-center gap-1 rounded-xl border border-border-default bg-surface-2 px-2.5 py-1.5 text-xs font-bold text-secondary hover:text-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Sıfırla
                </button>
              </div>

              {mode === 'die' ? (
                <Die3DStage face={dieFace} rollNonce={rollNonce} />
              ) : (
                <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-2 p-4">
                  <div className="flex flex-wrap gap-2 justify-center py-2">
                    {buckets.flatMap((b) =>
                      Array.from({ length: Math.min(b.weight, 10) }, (_, i) => (
                        <span
                          key={`${b.id}-${i}`}
                          className="h-6 w-6 rounded-full border border-white/80 shadow-xs"
                          style={{ backgroundColor: b.color }}
                          aria-hidden="true"
                        />
                      )),
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        ['red', 'Kırmızı'],
                        ['blue', 'Mavi'],
                        ['green', 'Yeşil'],
                        ['amber', 'Sarı'],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="rounded-xl border border-border-subtle bg-surface-1 p-2.5">
                        <div className="flex justify-between text-xs font-bold text-primary">
                          <label htmlFor={`bag-${key}`}>{label}</label>
                          <span>{bag[key]}</span>
                        </div>
                        <input
                          id={`bag-${key}`}
                          type="range"
                          min={0}
                          max={10}
                          value={bag[key]}
                          onChange={(e) => {
                            const next = { ...bag, [key]: Number(e.target.value) };
                            if (next.red + next.blue + next.green + next.amber > 0) {
                              setBag(next);
                              resetSim();
                            }
                          }}
                          className="mt-1 w-full accent-indigo-600"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Deney Tetikleyicileri */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[1, 10, 100, 1000].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleRun(n)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-3 py-2.5 text-xs font-extrabold text-white dark:text-white shadow-xs transition hover:opacity-95"
                  >
                    <Dices className="h-3.5 w-3.5" aria-hidden="true" />+{n}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-border-subtle bg-surface-2 px-4 py-2.5 text-xs font-bold text-primary">
                <span>Toplam Deney Sayısı</span>
                <span className="text-base font-black text-tone-info-fg">
                  {totalTrials.toLocaleString('tr-TR')}
                </span>
              </div>
            </section>

            {/* Sağ: Deneysel vs Teorik Karşılaştırma Grafiği */}
            <section className="lg:col-span-7 rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-primary">
                  Deneysel Olasılık vs Teorik Olasılık
                </h2>
                <span className="text-xs font-semibold text-secondary">
                  Kesikli çizgi = Teorik beklenti
                </span>
              </div>

              <div className="space-y-3">
                {buckets.map((b) => {
                  const count = counts[b.id] || 0;
                  const expPct = totalTrials > 0 ? (count / totalTrials) * 100 : 0;
                  const theoPct = computeTheoreticalPct(buckets, b.id);
                  const maxScale = Math.min(
                    100,
                    Math.max(
                      40,
                      ...buckets.map((x) => {
                        const xExp = totalTrials > 0 ? ((counts[x.id] || 0) / totalTrials) * 100 : 0;
                        return Math.max(computeTheoreticalPct(buckets, x.id) + 15, xExp + 6);
                      }),
                    ),
                  );
                  const barW = Math.min(100, (expPct / maxScale) * 100);
                  const theoW = Math.min(100, (theoPct / maxScale) * 100);

                  return (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-border-subtle bg-surface-2 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="inline-flex items-center gap-2 text-primary">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: b.color }}
                          />
                          {mode === 'die' ? `Yüz ${b.label}` : b.label}
                        </span>
                        <span className="text-secondary">
                          Deneysel:{' '}
                          <strong className="text-primary">
                            %{expPct.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                          </strong>{' '}
                          ({count}) · Teorik:{' '}
                          <strong className="text-tone-info-fg">
                            %{theoPct.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                          </strong>
                        </span>
                      </div>

                      <div className="relative h-5 w-full rounded-lg bg-surface-1 border border-border-subtle overflow-hidden">
                        <div
                          className="h-full rounded-lg transition-all duration-300"
                          style={{ width: `${barW}%`, backgroundColor: b.color }}
                        />
                        <div
                          className="absolute inset-y-0 border-l-2 border-dashed border-slate-900 dark:border-white"
                          style={{ left: `${theoW}%` }}
                          title={`Teorik: %${theoPct.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          <section className="rounded-3xl border border-border-default bg-surface-1 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-0.5 text-xs font-bold text-tone-info-fg">
                LGS Olasılık Sorusu #{quizStats.total + (picked === null ? 1 : 0)}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPicked(null);
                  setQuizSeed((s) => s + 23);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-border-default bg-surface-2 px-3 py-1.5 text-xs font-bold text-primary"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Yeni Soru
              </button>
            </div>

            <p className="text-sm sm:text-base font-bold text-primary leading-relaxed">
              {quiz.prompt}
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {quiz.options.map((opt, idx) => {
                const letter = ['A', 'B', 'C', 'D'][idx];
                let cls =
                  'border-border-default bg-surface-2 text-primary hover:border-indigo-400';
                if (picked !== null) {
                  if (idx === quiz.correctIndex) {
                    cls =
                      'border-tone-success-border bg-tone-success-bg text-tone-success-fg';
                  } else if (idx === picked) {
                    cls =
                      'border-tone-danger-border bg-tone-danger-bg text-tone-danger-fg';
                  } else {
                    cls = 'border-border-subtle bg-surface-2 text-tertiary';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => {
                      setPicked(idx);
                      setQuizStats((s) => ({
                        ok: s.ok + (idx === quiz.correctIndex ? 1 : 0),
                        total: s.total + 1,
                      }));
                    }}
                    className={`rounded-2xl border px-4 py-3 text-sm font-extrabold transition ${cls}`}
                  >
                    <span className="mr-1.5 opacity-70">{letter})</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {picked !== null ? (
              <div
                role="status"
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 text-xs sm:text-sm font-bold ${
                  picked === quiz.correctIndex
                    ? 'border-tone-success-border bg-tone-success-bg text-tone-success-fg'
                    : 'border-tone-danger-border bg-tone-danger-bg text-tone-danger-fg'
                }`}
              >
                <div className="flex items-center gap-2">
                  {picked === quiz.correctIndex ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{quiz.explanation}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPicked(null);
                    setQuizSeed((s) => s + 23);
                  }}
                  className="rounded-xl border border-border-default bg-surface-1 px-3.5 py-1.5 text-xs font-extrabold text-primary"
                >
                  Sıradaki Soru →
                </button>
              </div>
            ) : null}
          </section>
        )}
      </div>
    </main>
  );
}
export default ProbabilityLabClient;
