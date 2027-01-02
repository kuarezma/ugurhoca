'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SafeLink as Link } from '@/components/SafeLink';
import {
  ArrowLeft,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Printer,
  RefreshCw,
  RotateCw,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  applyTransformPoint,
  describeRule,
  generateTransformationQuestion,
  interpolatePoint,
  SHAPE_PRESETS,
  TRANSFORM_LABELS,
  type TransformKind,
  type TransformSpec,
} from './math';
import {
  isSpeechSupported,
  setSpeechEnabled,
  speakTr,
  stopSpeech,
} from '@/features/tools/geometry-3d/engine/speech.js';

const GRID_MIN = -8;
const GRID_MAX = 8;
const SVG_SIZE = 460;
const PAD = 32;

function toSvgX(x: number): number {
  return PAD + ((x - GRID_MIN) / (GRID_MAX - GRID_MIN)) * (SVG_SIZE - PAD * 2);
}

function toSvgY(y: number): number {
  return (
    SVG_SIZE -
    PAD -
    ((y - GRID_MIN) / (GRID_MAX - GRID_MIN)) * (SVG_SIZE - PAD * 2)
  );
}

export function TransformationLabClient() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [tab, setTab] = useState<'explore' | 'quiz'>('explore');
  const [presetId, setPresetId] = useState<string>('tri');
  const [kind, setKind] = useState<TransformKind>('reflect-x');
  const [dx, setDx] = useState<number>(-4);
  const [dy, setDy] = useState<number>(2);
  const [progress, setProgress] = useState<number>(1);
  const [playing, setPlaying] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [voiceOn, setVoiceOn] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);

  // LGS Alıştırma durumu
  const [quizSeed, setQuizSeed] = useState<number>(801);
  const [picked, setPicked] = useState<number | null>(null);
  const [quizStats, setQuizStats] = useState({ ok: 0, total: 0 });

  const quiz = useMemo(() => generateTransformationQuestion(quizSeed), [quizSeed]);

  const activeSpec: TransformSpec = useMemo(
    () => (tab === 'quiz' ? quiz.spec : { kind, dx, dy }),
    [tab, quiz.spec, kind, dx, dy],
  );

  const preset = useMemo(
    () => SHAPE_PRESETS.find((p) => p.id === presetId) ?? SHAPE_PRESETS[0],
    [presetId],
  );

  const basePoints = useMemo(
    () => (tab === 'quiz' ? [quiz.point] : preset.points),
    [tab, quiz.point, preset.points],
  );

  const animatedPoints = useMemo(
    () =>
      basePoints.map((p) =>
        interpolatePoint(p, activeSpec, tab === 'quiz' && picked === null ? 0 : progress),
      ),
    [basePoints, activeSpec, tab, picked, progress],
  );

  const finalPoints = useMemo(
    () => basePoints.map((p) => applyTransformPoint(p, activeSpec)),
    [basePoints, activeSpec],
  );

  // Akıcı canlandırma döngüsü
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setProgress((prev) => {
        const next = prev + dt * 0.65;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    setSpeechSupported(isSpeechSupported());
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      stopSpeech();
    };
  }, []);

  const triggerAnimate = useCallback(() => {
    setProgress(0);
    setPlaying(true);
    if (voiceOn) {
      speakTr(describeRule(activeSpec));
    }
  }, [voiceOn, activeSpec]);

  const toggleVoice = useCallback(() => {
    setVoiceOn((prev) => {
      const next = !prev;
      setSpeechEnabled(next);
      if (next) speakTr(describeRule(activeSpec));
      else stopSpeech();
      return next;
    });
  }, [activeSpec]);

  const toggleFullscreen = useCallback(async () => {
    const el = rootRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch {
      // ignore unsupported fullscreen
    }
  }, []);

  const handlePickQuiz = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const isOk = idx === quiz.correctIndex;
    setQuizStats((s) => ({ ok: s.ok + (isOk ? 1 : 0), total: s.total + 1 }));
    setProgress(0);
    setPlaying(true);
    if (voiceOn) speakTr(quiz.explanation);
  };

  const nextQuiz = () => {
    setPicked(null);
    setPlaying(false);
    setProgress(0);
    setQuizSeed((s) => s + 17);
  };

  const gridLines = useMemo(() => {
    const nums: number[] = [];
    for (let v = GRID_MIN; v <= GRID_MAX; v++) nums.push(v);
    return nums;
  }, []);

  return (
    <main
      ref={rootRef}
      className="page-surface min-h-screen gradient-bg px-4 pb-24 pt-[calc(5.25rem+env(safe-area-inset-top))] sm:px-6 sm:pt-24"
    >
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Üst Gezinme ve Başlık */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/araclar"
            className="inline-flex items-center gap-2 rounded-full border border-border-default bg-surface-1 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-secondary hover:text-primary transition"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Araçlar
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {speechSupported ? (
              <button
                type="button"
                onClick={toggleVoice}
                aria-pressed={voiceOn}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  voiceOn
                    ? 'border-tone-info-border bg-tone-info-bg text-tone-info-fg'
                    : 'border-border-default bg-surface-1 text-secondary hover:text-primary'
                }`}
              >
                {voiceOn ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Sesli Anlatım
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-default bg-surface-1 px-3 py-1.5 text-xs font-bold text-secondary hover:text-primary transition"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Yazdır
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-default bg-surface-1 px-3 py-1.5 text-xs font-bold text-primary hover:bg-surface-2 transition"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isFullscreen ? 'Tahta Modundan Çık' : 'Tahta Modu'}
            </button>
          </div>
        </div>

        <header className="rounded-3xl border border-border-default bg-surface-1 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-0.5 text-xs font-bold text-tone-info-fg">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                8. Sınıf & LGS · Dönüşüm Geometrisi
              </span>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-black text-primary">
                Dönüşüm Geometrisi Laboratuvarı
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-secondary">
                Koordinat düzleminde öteleme, eksenlere göre yansıma ve orijin
                etrafında dönme hareketlerini canlı izle, koordinat kurallarını
                keşfet.
              </p>
            </div>

            <div className="flex rounded-2xl border border-border-subtle bg-surface-2 p-1 self-start">
              <button
                type="button"
                onClick={() => {
                  setTab('explore');
                  setProgress(1);
                  setPlaying(false);
                }}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                  tab === 'explore'
                    ? 'bg-surface-1 text-primary shadow-xs'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                Keşfet & Canlandır
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tab !== 'quiz') {
                    setTab('quiz');
                    setPicked(null);
                    setProgress(0);
                    setPlaying(false);
                  }
                }}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                  tab === 'quiz'
                    ? 'bg-surface-1 text-primary shadow-xs'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                LGS Alıştırma ({quizStats.ok}/{quizStats.total})
              </button>
            </div>
          </div>
        </header>

        {/* Ana Çalışma Alanı */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Sol: Etkileşimli Koordinat Düzlemi */}
          <section className="lg:col-span-7 rounded-3xl border border-border-default bg-surface-1 p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-extrabold text-primary">
                Koordinat Düzlemi (−8 ≤ x, y ≤ 8)
              </h2>
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                  İlk Şekil
                </span>
                <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  Görüntü (′)
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-white p-2 overflow-hidden">
              <svg
                viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                className="w-full h-auto max-h-[460px] mx-auto select-none"
                role="img"
                aria-label="Koordinat düzlemi dönüşüm görselleştirmesi"
              >
                {/* Izgara */}
                {gridLines.map((v) => (
                  <g key={v}>
                    <line
                      x1={toSvgX(v)}
                      y1={PAD}
                      x2={toSvgX(v)}
                      y2={SVG_SIZE - PAD}
                      stroke={v === 0 ? '#1e293b' : '#e2e8f0'}
                      strokeWidth={v === 0 ? 2 : 1}
                    />
                    <line
                      x1={PAD}
                      y1={toSvgY(v)}
                      x2={SVG_SIZE - PAD}
                      y2={toSvgY(v)}
                      stroke={v === 0 ? '#1e293b' : '#e2e8f0'}
                      strokeWidth={v === 0 ? 2 : 1}
                    />
                    {v !== 0 && v % 2 === 0 ? (
                      <>
                        <text
                          x={toSvgX(v)}
                          y={toSvgY(0) + 14}
                          textAnchor="middle"
                          fontSize="10"
                          fill="#475569"
                          fontWeight="600"
                        >
                          {v}
                        </text>
                        <text
                          x={toSvgX(0) - 8}
                          y={toSvgY(v) + 3}
                          textAnchor="end"
                          fontSize="10"
                          fill="#475569"
                          fontWeight="600"
                        >
                          {v}
                        </text>
                      </>
                    ) : null}
                  </g>
                ))}

                {/* Eksen etiketleri */}
                <text
                  x={SVG_SIZE - PAD + 10}
                  y={toSvgY(0) + 4}
                  fontSize="13"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  x
                </text>
                <text
                  x={toSvgX(0) + 8}
                  y={PAD - 8}
                  fontSize="13"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  y
                </text>

                {/* Ayna ekseni vurgusu */}
                {activeSpec.kind === 'reflect-x' ? (
                  <line
                    x1={PAD}
                    y1={toSvgY(0)}
                    x2={SVG_SIZE - PAD}
                    y2={toSvgY(0)}
                    stroke="#e11d48"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                ) : null}
                {activeSpec.kind === 'reflect-y' ? (
                  <line
                    x1={toSvgX(0)}
                    y1={PAD}
                    x2={toSvgX(0)}
                    y2={SVG_SIZE - PAD}
                    stroke="#e11d48"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                ) : null}

                {/* Hareket izleri */}
                {basePoints.map((p, idx) => {
                  const dest = finalPoints[idx];
                  if (tab === 'quiz' && picked === null) return null;
                  return (
                    <line
                      key={`trail-${p.label}`}
                      x1={toSvgX(p.x)}
                      y1={toSvgY(p.y)}
                      x2={toSvgX(dest.x)}
                      y2={toSvgY(dest.y)}
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                  );
                })}

                {/* Orijinal Çokgen veya Nokta */}
                {basePoints.length >= 3 ? (
                  <polygon
                    points={basePoints
                      .map((p) => `${toSvgX(p.x)},${toSvgY(p.y)}`)
                      .join(' ')}
                    fill="rgba(14, 165, 233, 0.22)"
                    stroke="#0284c7"
                    strokeWidth="2.5"
                  />
                ) : null}

                {/* Canlandırılan Görüntü */}
                {basePoints.length >= 3 ? (
                  <polygon
                    points={animatedPoints
                      .map((p) => `${toSvgX(p.x)},${toSvgY(p.y)}`)
                      .join(' ')}
                    fill="rgba(225, 29, 72, 0.22)"
                    stroke="#e11d48"
                    strokeWidth="2.5"
                  />
                ) : null}

                {/* Köşe noktaları (Orijinal) */}
                {basePoints.map((p) => (
                  <g key={`orig-${p.label}`}>
                    <circle
                      cx={toSvgX(p.x)}
                      cy={toSvgY(p.y)}
                      r="5"
                      fill="#0284c7"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={toSvgX(p.x) + 8}
                      y={toSvgY(p.y) - 7}
                      fontSize="11"
                      fontWeight="800"
                      fill="#0369a1"
                    >
                      {p.label}({p.x},{p.y})
                    </text>
                  </g>
                ))}

                {/* Köşe noktaları (Görüntü) */}
                {(tab === 'explore' || picked !== null) &&
                  animatedPoints.map((p, idx) => (
                    <g key={`img-${idx}`}>
                      <circle
                        cx={toSvgX(p.x)}
                        cy={toSvgY(p.y)}
                        r="5.5"
                        fill="#e11d48"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      <text
                        x={toSvgX(p.x) + 8}
                        y={toSvgY(p.y) + 14}
                        fontSize="11"
                        fontWeight="800"
                        fill="#be123c"
                      >
                        {p.label}({Math.round(p.x * 10) / 10},
                        {Math.round(p.y * 10) / 10})
                      </text>
                    </g>
                  ))}
              </svg>
            </div>

            {/* Canlandırma Kontrol Çubuğu */}
            {tab === 'explore' ? (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-border-subtle bg-surface-2 px-4 py-3">
                <button
                  type="button"
                  onClick={() => (playing ? setPlaying(false) : triggerAnimate())}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white dark:text-white shadow-xs"
                >
                  {playing ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {playing ? 'Durdur' : 'Canlandır'}
                </button>
                <div className="flex-1 min-w-[160px] flex items-center gap-2">
                  <label
                    htmlFor="transform-progress"
                    className="text-xs font-bold text-secondary shrink-0"
                  >
                    Adım: %{Math.round(progress * 100)}
                  </label>
                  <input
                    id="transform-progress"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={progress}
                    onChange={(e) => {
                      setPlaying(false);
                      setProgress(Number(e.target.value));
                    }}
                    className="w-full accent-rose-600"
                  />
                </div>
              </div>
            ) : null}
          </section>

          {/* Sağ: Kontroller veya LGS Quiz */}
          <section className="lg:col-span-5 space-y-4">
            {tab === 'explore' ? (
              <>
                <div className="rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-4">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-tertiary mb-2">
                      1. Şekil Seç
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SHAPE_PRESETS.map((sh) => (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() => setPresetId(sh.id)}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                            presetId === sh.id
                              ? 'border-tone-info-border bg-tone-info-bg text-tone-info-fg'
                              : 'border-border-subtle bg-surface-2 text-secondary hover:text-primary'
                          }`}
                        >
                          {sh.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-tertiary mb-2">
                      2. Dönüşüm Türü
                    </p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {(Object.keys(TRANSFORM_LABELS) as TransformKind[]).map(
                        (k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => {
                              setKind(k);
                              setProgress(0);
                              setPlaying(true);
                            }}
                            className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                              kind === k
                                ? 'border-tone-info-border bg-tone-info-bg text-tone-info-fg'
                                : 'border-border-subtle bg-surface-2 text-secondary hover:text-primary'
                            }`}
                          >
                            <span>{TRANSFORM_LABELS[k]}</span>
                            <RotateCw
                              className="h-3.5 w-3.5 opacity-60"
                              aria-hidden="true"
                            />
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  {kind === 'translate' ? (
                    <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-2 p-3.5">
                      <div>
                        <div className="flex justify-between text-xs font-bold text-primary">
                          <label htmlFor="trans-dx">Yatay Öteleme (Δx)</label>
                          <span>
                            {dx > 0 ? `+${dx} (sağa)` : dx < 0 ? `${dx} (sola)` : '0'}
                          </span>
                        </div>
                        <input
                          id="trans-dx"
                          type="range"
                          min={-6}
                          max={4}
                          step={1}
                          value={dx}
                          onChange={(e) => {
                            setDx(Number(e.target.value));
                            setProgress(1);
                          }}
                          className="mt-1 w-full accent-sky-600"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-bold text-primary">
                          <label htmlFor="trans-dy">Dikey Öteleme (Δy)</label>
                          <span>
                            {dy > 0 ? `+${dy} (yukarı)` : dy < 0 ? `${dy} (aşağı)` : '0'}
                          </span>
                        </div>
                        <input
                          id="trans-dy"
                          type="range"
                          min={-6}
                          max={3}
                          step={1}
                          value={dy}
                          onChange={(e) => {
                            setDy(Number(e.target.value));
                            setProgress(1);
                          }}
                          className="mt-1 w-full accent-sky-600"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Kural & Koordinat Tablosu */}
                <div className="rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-3">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-tertiary">
                    Koordinat Kuralı ve Köşe Eşleşmesi
                  </h3>
                  <p className="rounded-xl border border-tone-info-border bg-tone-info-bg px-3 py-2 text-xs font-bold text-tone-info-fg">
                    {describeRule(activeSpec)}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {basePoints.map((p, idx) => {
                      const f = finalPoints[idx];
                      return (
                        <div
                          key={p.label}
                          className="rounded-xl border border-border-subtle bg-surface-2 px-3 py-2 text-xs font-bold text-primary"
                        >
                          <span className="text-sky-700 dark:text-sky-300">
                            {p.label}({p.x}, {p.y})
                          </span>{' '}
                          →{' '}
                          <span className="text-rose-700 dark:text-rose-300">
                            {f.label}({f.x}, {f.y})
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-0.5 text-xs font-bold text-tone-info-fg">
                    LGS Dönüşüm Sorusu #{quizStats.total + (picked === null ? 1 : 0)}
                  </span>
                  <button
                    type="button"
                    onClick={nextQuiz}
                    className="inline-flex items-center gap-1 rounded-xl border border-border-default bg-surface-2 px-3 py-1.5 text-xs font-bold text-primary hover:bg-surface-3"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Yeni Soru
                  </button>
                </div>

                <p className="text-sm font-bold text-primary leading-relaxed">
                  {quiz.prompt}
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  {quiz.options.map((opt, idx) => {
                    const letter = ['A', 'B', 'C', 'D'][idx];
                    let cls =
                      'border-border-default bg-surface-2 text-primary hover:border-sky-400';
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
                        key={opt.text}
                        type="button"
                        disabled={picked !== null}
                        onClick={() => handlePickQuiz(idx)}
                        className={`rounded-2xl border px-4 py-3 text-sm font-extrabold transition ${cls}`}
                      >
                        <span className="mr-2 opacity-70">{letter})</span>
                        {opt.text}
                      </button>
                    );
                  })}
                </div>

                {picked !== null ? (
                  <div
                    role="status"
                    className={`rounded-2xl border p-3.5 text-xs font-bold space-y-2 ${
                      picked === quiz.correctIndex
                        ? 'border-tone-success-border bg-tone-success-bg text-tone-success-fg'
                        : 'border-tone-danger-border bg-tone-danger-bg text-tone-danger-fg'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-sm">
                      {picked === quiz.correctIndex ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {picked === quiz.correctIndex
                          ? 'Harika! Doğru yanıt.'
                          : `Doğru cevap ${['A', 'B', 'C', 'D'][quiz.correctIndex]}) (${quiz.answer.x}, ${quiz.answer.y})`}
                      </span>
                    </div>
                    <p className="font-semibold opacity-95">{quiz.explanation}</p>
                    <button
                      type="button"
                      onClick={nextQuiz}
                      className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-surface-1 px-3.5 py-1.5 text-xs font-extrabold text-primary border border-border-default"
                    >
                      Sıradaki Soru →
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
export default TransformationLabClient;
