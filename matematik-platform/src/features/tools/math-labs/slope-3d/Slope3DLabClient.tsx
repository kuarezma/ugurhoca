'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { SafeLink as Link } from '@/components/SafeLink';
import {
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  computeSlope,
  formatLinearEquation,
  generateSlopeQuestion,
} from './math';

const Ramp3DStage = dynamic(
  () => import('./Ramp3DStage').then((m) => ({ default: m.Ramp3DStage })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[290px] sm:h-[330px] w-full items-center justify-center rounded-2xl border border-border-subtle bg-surface-2 text-xs font-bold text-secondary">
        3B Rampa Sahnesi Yükleniyor...
      </div>
    ),
  },
);

const SVG_W = 340;
const SVG_H = 300;
const RANGE = 6;
const PAD = 26;

const mapX = (x: number) =>
  PAD + ((x + RANGE) / (RANGE * 2)) * (SVG_W - PAD * 2);
const mapY = (y: number) =>
  SVG_H - PAD - ((y + RANGE) / (RANGE * 2)) * (SVG_H - PAD * 2);

const REAL_PRESETS = [
  { label: 'Engelli Rampası (%10)', rise: 1, run: 10, intercept: 0 },
  { label: 'Otopark Rampası (%25)', rise: 1, run: 4, intercept: 0 },
  { label: 'Dik Çatı (m = 3/4)', rise: 3, run: 4, intercept: 1 },
  { label: 'İniş Yolu (m = −2/3)', rise: -2, run: 3, intercept: 2 },
];

export function Slope3DLabClient() {
  const [tab, setTab] = useState<'explore' | 'quiz'>('explore');
  const [rise, setRise] = useState<number>(3);
  const [run, setRun] = useState<number>(4);
  const [intercept, setIntercept] = useState<number>(1);
  const [styleMode, setStyleMode] = useState<'ramp' | 'stairs'>('ramp');

  const [quizSeed, setQuizSeed] = useState<number>(701);
  const [picked, setPicked] = useState<number | null>(null);
  const [stats, setStats] = useState({ ok: 0, total: 0 });

  const quiz = useMemo(() => generateSlopeQuestion(quizSeed), [quizSeed]);

  const activeRise = tab === 'quiz' ? quiz.rise : rise;
  const activeRun = tab === 'quiz' ? quiz.run : run;
  const activeIntercept = tab === 'quiz' ? quiz.intercept : intercept;

  const slope = useMemo(
    () => computeSlope(activeRise, activeRun),
    [activeRise, activeRun],
  );
  const equation = useMemo(
    () => formatLinearEquation(activeRise, activeRun, activeIntercept),
    [activeRise, activeRun, activeIntercept],
  );

  // Doğru çizgisi için iki uç nokta
  const linePts = useMemo(() => {
    const m = slope.decimal;
    const x1 = -RANGE;
    const y1 = m * x1 + activeIntercept;
    const x2 = RANGE;
    const y2 = m * x2 + activeIntercept;
    return { x1, y1, x2, y2 };
  }, [slope.decimal, activeIntercept]);

  const gridVals = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];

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
              onClick={() => setTab('explore')}
              className={`rounded-xl px-4 py-1.5 text-xs font-extrabold transition ${
                tab === 'explore'
                  ? 'bg-tone-info-bg text-tone-info-fg'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              3B Rampa & Grafik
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
              LGS Eğim Testi ({stats.ok}/{stats.total})
            </button>
          </div>
        </div>

        <header className="rounded-3xl border border-border-default bg-surface-1 p-5 sm:p-6 shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-tone-warn-border bg-tone-warn-bg px-3 py-0.5 text-xs font-bold text-tone-warn-fg">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            8. Sınıf & LGS · Doğrusal İlişkiler ve Eğim
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-black text-primary">
            3B Eğim ve Doğrusal İlişkiler Laboratuvarı
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-secondary">
            3B rampa ve merdiven modelini sürükleyerek çevir; dikey/yatay
            oranının <code className="font-bold text-primary">y = mx + n</code>{' '}
            doğrusuna nasıl yansıdığını eşzamanlı gözlemle.
          </p>
        </header>

        {/* Üst Görsel İkilisi: 3B Rampa + Koordinat Grafiği */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="lg:col-span-7 rounded-3xl border border-border-default bg-surface-1 p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-primary">
                3B Rampa / Merdiven Modeli (Sürükleyip Çevir)
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setStyleMode('ramp')}
                  className={`rounded-xl border px-3 py-1 text-xs font-bold transition ${
                    styleMode === 'ramp'
                      ? 'border-tone-warn-border bg-tone-warn-bg text-tone-warn-fg'
                      : 'border-border-subtle bg-surface-2 text-secondary'
                  }`}
                >
                  Rampa
                </button>
                <button
                  type="button"
                  onClick={() => setStyleMode('stairs')}
                  className={`rounded-xl border px-3 py-1 text-xs font-bold transition ${
                    styleMode === 'stairs'
                      ? 'border-tone-info-border bg-tone-info-bg text-tone-info-fg'
                      : 'border-border-subtle bg-surface-2 text-secondary'
                  }`}
                >
                  Merdiven
                </button>
              </div>
            </div>

            <Ramp3DStage
              rise={activeRise}
              run={activeRun}
              styleMode={styleMode}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                Dikey (Δy): {activeRise} br
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                Yatay (Δx): {activeRun} br
              </span>
              <span className="rounded-full border border-border-default bg-surface-2 px-3 py-0.5 text-primary">
                Açı ≈ {slope.angleDeg.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}° · %
                {slope.percent.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
              </span>
            </div>
          </section>

          {/* Sağ: Canlı Doğrusal Grafik */}
          <section className="lg:col-span-5 rounded-3xl border border-border-default bg-surface-1 p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-primary">
                Doğrusal Grafik
              </h2>
              <span className="rounded-xl border border-tone-info-border bg-tone-info-bg px-3 py-1 text-xs font-black text-tone-info-fg">
                {tab === 'quiz' && picked === null && quiz.hideEquationBeforeAnswer
                  ? 'y = ?x + n'
                  : equation}
              </span>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-white p-2">
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                className="w-full h-auto max-h-[300px] mx-auto"
                role="img"
                aria-label={`${equation} doğrusunun koordinat grafiği`}
              >
                <defs>
                  <clipPath id="slope-plot-clip">
                    <rect
                      x={PAD}
                      y={PAD}
                      width={SVG_W - PAD * 2}
                      height={SVG_H - PAD * 2}
                    />
                  </clipPath>
                </defs>
                {gridVals.map((v) => (
                  <g key={v}>
                    <line
                      x1={mapX(v)}
                      y1={PAD}
                      x2={mapX(v)}
                      y2={SVG_H - PAD}
                      stroke={v === 0 ? '#0f172a' : v % 2 === 0 ? '#cbd5e1' : '#f1f5f9'}
                      strokeWidth={v === 0 ? 1.8 : 1}
                    />
                    <line
                      x1={PAD}
                      y1={mapY(v)}
                      x2={SVG_W - PAD}
                      y2={mapY(v)}
                      stroke={v === 0 ? '#0f172a' : v % 2 === 0 ? '#cbd5e1' : '#f1f5f9'}
                      strokeWidth={v === 0 ? 1.8 : 1}
                    />
                    {v !== 0 && v % 2 === 0 ? (
                      <>
                        <text
                          x={mapX(v)}
                          y={mapY(0) + 12}
                          textAnchor="middle"
                          fontSize="9"
                          fill="#475569"
                          fontWeight="600"
                        >
                          {v}
                        </text>
                        <text
                          x={mapX(0) - 6}
                          y={mapY(v) + 3}
                          textAnchor="end"
                          fontSize="9"
                          fill="#475569"
                          fontWeight="600"
                        >
                          {v}
                        </text>
                      </>
                    ) : null}
                  </g>
                ))}
                <g clipPath="url(#slope-plot-clip)">
                  {/* Eğim dik üçgeni */}
                  <polygon
                    points={`${mapX(0)},${mapY(activeIntercept)} ${mapX(Math.min(activeRun, 5))},${mapY(activeIntercept)} ${mapX(Math.min(activeRun, 5))},${mapY(activeIntercept + slope.decimal * Math.min(activeRun, 5))}`}
                    fill="rgba(245, 158, 11, 0.24)"
                    stroke="#d97706"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  {/* Ana doğru */}
                  <line
                    x1={mapX(linePts.x1)}
                    y1={mapY(linePts.y1)}
                    x2={mapX(linePts.x2)}
                    y2={mapY(linePts.y2)}
                    stroke="#4f46e5"
                    strokeWidth="3"
                  />
                  {/* y-kesim noktası */}
                  <circle
                    cx={mapX(0)}
                    cy={mapY(activeIntercept)}
                    r="5"
                    fill="#e11d48"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                </g>
                <text
                  x={SVG_W - PAD + 6}
                  y={mapY(0) + 4}
                  fontSize="12"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  x
                </text>
                <text
                  x={mapX(0) + 6}
                  y={PAD - 6}
                  fontSize="12"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  y
                </text>
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-border-subtle bg-surface-2 p-2.5">
                <div className="text-[11px] font-bold text-tertiary">Eğim (m)</div>
                <div className="mt-0.5 text-base font-black text-primary">
                  {tab === 'quiz' && picked === null ? '?' : slope.text}
                </div>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface-2 p-2.5">
                <div className="text-[11px] font-bold text-tertiary">y-Kesimi</div>
                <div className="mt-0.5 text-base font-black text-primary">
                  (0, {activeIntercept})
                </div>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface-2 p-2.5">
                <div className="text-[11px] font-bold text-tertiary">Yön</div>
                <div className="mt-0.5 text-xs font-extrabold text-tone-info-fg">
                  {slope.num > 0 ? 'Yükselen' : slope.num < 0 ? 'Alçalan' : 'Yatay'}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Alt Kontrol Paneli veya LGS Testi */}
        {tab === 'explore' ? (
          <section className="rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-primary">
                <TrendingUp className="h-4 w-4 text-tone-info-fg" aria-hidden="true" />
                Parametreleri Ayarla · {slope.signLabel}
              </h2>
              <div className="flex flex-wrap gap-2">
                {REAL_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setRise(p.rise);
                      setRun(p.run);
                      setIntercept(p.intercept);
                    }}
                    className="rounded-xl border border-border-subtle bg-surface-2 px-3 py-1 text-xs font-bold text-secondary hover:text-primary transition"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3.5">
                <div className="flex justify-between text-xs font-bold text-primary">
                  <label htmlFor="slope-rise">Dikey Uzunluk (Δy)</label>
                  <span>{rise}</span>
                </div>
                <input
                  id="slope-rise"
                  type="range"
                  min={-6}
                  max={6}
                  step={1}
                  value={rise}
                  onChange={(e) => setRise(Number(e.target.value))}
                  className="mt-2 w-full accent-rose-600"
                />
              </div>

              <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3.5">
                <div className="flex justify-between text-xs font-bold text-primary">
                  <label htmlFor="slope-run">Yatay Uzunluk (Δx)</label>
                  <span>{run}</span>
                </div>
                <input
                  id="slope-run"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={run}
                  onChange={(e) => setRun(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600"
                />
              </div>

              <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3.5">
                <div className="flex justify-between text-xs font-bold text-primary">
                  <label htmlFor="slope-intercept">Sabit Terim (n)</label>
                  <span>{intercept}</span>
                </div>
                <input
                  id="slope-intercept"
                  type="range"
                  min={-4}
                  max={4}
                  step={1}
                  value={intercept}
                  onChange={(e) => setIntercept(Number(e.target.value))}
                  className="mt-2 w-full accent-indigo-600"
                />
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-tone-warn-border bg-tone-warn-bg px-3 py-0.5 text-xs font-bold text-tone-warn-fg">
                LGS Eğim Sorusu #{stats.total + (picked === null ? 1 : 0)}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPicked(null);
                  setQuizSeed((s) => s + 19);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-border-default bg-surface-2 px-3 py-1.5 text-xs font-bold text-primary"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Yeni Soru
              </button>
            </div>

            <p className="text-sm sm:text-base font-bold text-primary">
              {quiz.prompt}
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {quiz.options.map((opt, idx) => {
                const letter = ['A', 'B', 'C', 'D'][idx];
                let cls =
                  'border-border-default bg-surface-2 text-primary hover:border-amber-400';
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
                      setStats((s) => ({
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
                    setQuizSeed((s) => s + 19);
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
export default Slope3DLabClient;
