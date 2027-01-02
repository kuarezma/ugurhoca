'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Box,
  CheckCircle2,
  Flame,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import type { GameComponentProps } from '@/features/games/types';
import { gameAudio } from '@/features/games/utils/gameAudio';
import { make, TYPES } from '@/features/tools/geometry-3d/engine/gen.js';
import { figs } from '@/features/tools/geometry-3d/engine/draw.js';

type GradeTrackId = 'sinif5' | 'sinif7' | 'sinif8' | 'karma';

type GeoFigure = {
  id: string;
  k?: number;
  w: number;
  h: number;
  org: [number, number];
  u?: number;
  label?: string;
  draw: (ctx: CanvasRenderingContext2D) => void;
};

type GeoQuestion = {
  type: string;
  seed: number;
  stem: string;
  ans: number;
  why?: string | string[];
  opts?: unknown[];
};

const TRACKS: Array<{
  id: GradeTrackId;
  label: string;
  subtitle: string;
  types: string[];
}> = [
  {
    id: 'sinif5',
    label: '5. Sınıf',
    subtitle: 'Küp açınımları, eksik yüz ve prizma açınımları',
    types: ['fold', 'patch', 'prism'],
  },
  {
    id: 'sinif7',
    label: '7. Sınıf',
    subtitle: 'Cisimlerin görünümleri ve boyalı birim küpler',
    types: ['view', 'top', 'paint'],
  },
  {
    id: 'sinif8',
    label: '8. Sınıf & LGS',
    subtitle: 'Silindir, koni, prizma, boyalı küp ve döndürme',
    types: ['round', 'prism', 'paint', 'turn', 'tet'],
  },
  {
    id: 'karma',
    label: 'Karma (5–8)',
    subtitle: 'Tüm uzamsal geometri kazanımlarından karışık hız turu',
    types: ['fold', 'patch', 'prism', 'view', 'top', 'paint', 'round', 'turn', 'tet'],
  },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const ROUND_SECONDS = 90;
const MAX_LIVES = 3;

function createUniqueQuestion(
  trackId: GradeTrackId,
  usedKeys: Set<string>,
  counter: number,
): { question: GeoQuestion; stemFigs: GeoFigure[]; optFigs: GeoFigure[] } {
  const track = TRACKS.find((t) => t.id === trackId) || TRACKS[3];
  const types = track.types;
  for (let attempt = 0; attempt < 25; attempt++) {
    const type = types[(counter + attempt) % types.length];
    const seed =
      100 +
      Math.floor(Math.random() * 900000) +
      attempt * 37 +
      counter * 13;
    const key = `${type}:${seed}`;
    if (usedKeys.has(key)) continue;
    try {
      const q = make(type, seed) as GeoQuestion;
      const allFigs = figs(q, 1) as GeoFigure[];
      const optFigs = allFigs
        .filter((f) => f.k !== undefined)
        .sort((a, b) => (a.k ?? 0) - (b.k ?? 0));
      if (optFigs.length !== 4) continue;
      const stemFigs = allFigs.filter((f) => f.k === undefined);
      usedKeys.add(key);
      return { question: q, stemFigs, optFigs };
    } catch {
      // retry next seed
    }
  }
  const fallback = make('fold', 21 + counter) as GeoQuestion;
  const allFigs = figs(fallback, 1) as GeoFigure[];
  return {
    question: fallback,
    stemFigs: allFigs.filter((f) => f.k === undefined),
    optFigs: allFigs.filter((f) => f.k !== undefined),
  };
}

function FigureCanvas({
  figures,
  height = 132,
  className = '',
}: {
  figures: GeoFigure[];
  height?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || figures.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(120, canvas.clientWidth || 220);
    const cssH = height;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const gapCm = 0.55;
    const totalW =
      figures.reduce((sum, f) => sum + Math.max(0.5, f.w), 0) +
      gapCm * Math.max(0, figures.length - 1);
    const maxH = Math.max(...figures.map((f) => Math.max(0.5, f.h)));

    const pad = 12;
    const scale = Math.min(
      (cssW - pad * 2) / totalW,
      (cssH - pad * 2) / maxH,
    );
    const drawnW = totalW * scale;
    let cursorX = (cssW - drawnW) / 2;

    for (const fig of figures) {
      const fw = Math.max(0.5, fig.w) * scale;
      const fh = Math.max(0.5, fig.h) * scale;
      const fy = (cssH - fh) / 2;
      ctx.save();
      ctx.translate(cursorX + fig.org[0] * scale, fy + fig.org[1] * scale);
      ctx.scale(scale, scale);
      fig.draw(ctx);
      ctx.restore();
      cursorX += fw + gapCm * scale;
    }
  }, [figures, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ height: `${height}px` }}
      className={`w-full block ${className}`}
      aria-hidden="true"
    />
  );
}

export function Spatial3DRush({
  onScore,
  scoreMultiplier,
}: GameComponentProps) {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [trackId, setTrackId] = useState<GradeTrackId>('karma');
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [lives, setLives] = useState(MAX_LIVES);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [solved, setSolved] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const usedKeysRef = useRef<Set<string>>(new Set());
  const counterRef = useRef(0);
  const scoreReportedRef = useRef(false);
  const nextTimerRef = useRef<number | null>(null);

  const [current, setCurrent] = useState<{
    question: GeoQuestion;
    stemFigs: GeoFigure[];
    optFigs: GeoFigure[];
  } | null>(null);

  const clearNextTimer = useCallback(() => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
  }, []);

  const loadNextQuestion = useCallback(
    (activeTrack: GradeTrackId) => {
      counterRef.current += 1;
      setPickedIndex(null);
      setFeedback(null);
      setCurrent(
        createUniqueQuestion(activeTrack, usedKeysRef.current, counterRef.current),
      );
    },
    [],
  );

  const finishGame = useCallback(
    (finalScore: number) => {
      clearNextTimer();
      setPhase('finished');
      if (!scoreReportedRef.current) {
        scoreReportedRef.current = true;
        onScore(finalScore);
      }
    },
    [clearNextTimer, onScore],
  );

  const startGame = useCallback(
    (selectedTrack: GradeTrackId = trackId) => {
      clearNextTimer();
      usedKeysRef.current.clear();
      counterRef.current = 0;
      scoreReportedRef.current = false;
      setTrackId(selectedTrack);
      setTimeLeft(ROUND_SECONDS);
      setLives(MAX_LIVES);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setSolved(0);
      setTotalAnswered(0);
      setPhase('playing');
      loadNextQuestion(selectedTrack);
    },
    [clearNextTimer, loadNextQuestion, trackId],
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      finishGame(score);
    }
  }, [phase, timeLeft, score, finishGame]);

  useEffect(() => () => clearNextTimer(), [clearNextTimer]);

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      if (phase !== 'playing' || !current || pickedIndex !== null) return;
      setPickedIndex(optIndex);
      setTotalAnswered((n) => n + 1);

      const isCorrect = optIndex === current.question.ans;
      if (isCorrect) {
        gameAudio.playCorrect();
        const nextStreak = streak + 1;
        const gained = Math.round((100 + Math.min(nextStreak, 8) * 25) * scoreMultiplier);
        const nextScore = score + gained;
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setSolved((s) => s + 1);
        setScore(nextScore);
        setFeedback({
          ok: true,
          message: `Doğru! +${gained} puan${nextStreak >= 3 ? ` · ${nextStreak}x Seri` : ''}`,
        });
        nextTimerRef.current = window.setTimeout(() => {
          loadNextQuestion(trackId);
        }, 650);
      } else {
        gameAudio.playWrong();
        const nextLives = lives - 1;
        setLives(nextLives);
        setStreak(0);
        const correctLetter = OPTION_LETTERS[current.question.ans] ?? 'A';
        const reasonText = Array.isArray(current.question.why)
          ? current.question.why[optIndex] || ''
          : current.question.why || '';
        setFeedback({
          ok: false,
          message: `Doğru cevap ${correctLetter}. ${reasonText}`.trim(),
        });
        if (nextLives <= 0) {
          nextTimerRef.current = window.setTimeout(() => {
            finishGame(score);
          }, 1250);
        } else {
          nextTimerRef.current = window.setTimeout(() => {
            loadNextQuestion(trackId);
          }, 1300);
        }
      }
    },
    [
      phase,
      current,
      pickedIndex,
      streak,
      scoreMultiplier,
      score,
      lives,
      trackId,
      loadNextQuestion,
      finishGame,
    ],
  );

  // Klavye kısayolları: A/B/C/D veya 1/2/3/4
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const map: Record<string, number> = {
        a: 0,
        '1': 0,
        b: 1,
        '2': 1,
        c: 2,
        '3': 2,
        d: 3,
        '4': 3,
      };
      if (Object.hasOwn(map, key)) {
        e.preventDefault();
        handleSelectOption(map[key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleSelectOption]);

  const typeLabel = useMemo(() => {
    if (!current) return '';
    const typesMap = TYPES as Record<string, string>;
    return typesMap[current.question.type] || '3B Geometri';
  }, [current]);

  const accuracy =
    totalAnswered > 0 ? Math.round((solved / totalAnswered) * 100) : 0;

  if (phase === 'ready') {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-border-default bg-surface-1 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white dark:text-white shadow-lg">
            <Box className="h-8 w-8" aria-hidden="true" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-1 text-xs font-bold text-tone-info-fg">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            MEB 5–8. Sınıf Uzamsal Geometri
          </span>
          <h2 className="mt-3 font-display text-2xl sm:text-3xl font-black text-primary">
            3B Uzamsal Hız Yarışı
          </h2>
          <p className="mt-2 max-w-xl text-sm text-secondary">
            90 saniyede küp ve prizma açınımlarını, silindir-koni yüzeylerini,
            eş küp görünümlerini ve boyalı blokları en hızlı şekilde eşleştir.
            Seri yakaladıkça puan çarpanın yükselir!
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {TRACKS.map((track) => {
            const active = track.id === trackId;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setTrackId(track.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-tone-info-border bg-tone-info-bg text-primary ring-2 ring-sky-400/40'
                    : 'border-border-subtle bg-surface-2 text-primary hover:border-border-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-primary">
                    {track.label}
                  </span>
                  {active ? (
                    <span className="rounded-full bg-surface-1 px-2 py-0.5 text-[11px] font-bold text-tone-info-fg border border-tone-info-border">
                      Seçili
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-secondary">{track.subtitle}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <Timer className="h-4 w-4 text-tone-info-fg" aria-hidden="true" />
            90 Saniye
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-tone-danger-fg" aria-hidden="true" />
            3 Can
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-tone-warn-fg" aria-hidden="true" />
            Klavye: A/B/C/D veya 1–4
          </span>
        </div>

        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={() => startGame(trackId)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 px-8 py-3.5 text-sm font-extrabold text-white dark:text-white shadow-md transition hover:opacity-95 active:scale-[0.99]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Yarışı Başlat
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'finished') {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-border-default bg-surface-1 p-6 sm:p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-tone-success-bg border border-tone-success-border text-tone-success-fg">
          <Award className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-black text-primary">
          Tur Tamamlandı!
        </h2>
        <p className="mt-1 text-sm text-secondary">
          Puanın liderlik tablosuna işlendi.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3">
            <div className="text-[11px] font-bold uppercase text-tertiary">
              Toplam Puan
            </div>
            <div className="mt-1 text-2xl font-black text-primary">{score}</div>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3">
            <div className="text-[11px] font-bold uppercase text-tertiary">
              Doğru
            </div>
            <div className="mt-1 text-2xl font-black text-tone-success-fg">
              {solved}/{totalAnswered}
            </div>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3">
            <div className="text-[11px] font-bold uppercase text-tertiary">
              İsabet
            </div>
            <div className="mt-1 text-2xl font-black text-tone-info-fg">
              %{accuracy}
            </div>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3">
            <div className="text-[11px] font-bold uppercase text-tertiary">
              En Uzun Seri
            </div>
            <div className="mt-1 text-2xl font-black text-tone-warn-fg">
              {bestStreak}x
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => startGame(trackId)}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 px-6 py-3 text-sm font-extrabold text-white dark:text-white shadow-md transition hover:opacity-95"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Tekrar Oyna
          </button>
          <button
            type="button"
            onClick={() => setPhase('ready')}
            className="inline-flex items-center gap-2 rounded-2xl border border-border-default bg-surface-2 px-5 py-3 text-sm font-bold text-primary transition hover:bg-surface-3"
          >
            Kademe Değiştir
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-default bg-surface-1 px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-tone-info-border bg-tone-info-bg px-3 py-1 text-xs font-extrabold text-tone-info-fg">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            {timeLeft} sn
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-2 px-3 py-1 text-xs font-extrabold text-primary">
            <Flame className="h-3.5 w-3.5 text-tone-warn-fg" aria-hidden="true" />
            {streak}x
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" aria-label={`Kalan can: ${lives}`}>
            {Array.from({ length: MAX_LIVES }, (_, i) => (
              <Heart
                key={i}
                className={`h-4 w-4 ${
                  i < lives
                    ? 'fill-rose-500 text-rose-500'
                    : 'text-border-strong'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
          <div className="rounded-xl border border-border-default bg-surface-2 px-3 py-1 text-sm font-black text-primary">
            {score} puan
          </div>
        </div>
      </div>

      {/* Soru Kartı */}
      {current ? (
        <div className="rounded-3xl border border-border-default bg-surface-1 p-4 sm:p-6 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-border-subtle bg-surface-2 px-3 py-0.5 text-xs font-bold text-secondary">
              {typeLabel}
            </span>
            <span className="text-xs font-semibold text-tertiary">
              Soru #{totalAnswered + (pickedIndex === null ? 1 : 0)}
            </span>
          </div>

          <p className="text-sm sm:text-base font-bold text-primary leading-snug">
            {current.question.stem}
          </p>

          {current.stemFigs.length > 0 ? (
            <div className="mt-3 rounded-2xl border border-border-subtle bg-white p-2">
              <FigureCanvas figures={current.stemFigs} height={150} />
            </div>
          ) : null}

          {feedback ? (
            <div
              role="status"
              className={`mt-3 flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold ${
                feedback.ok
                  ? 'border-tone-success-border bg-tone-success-bg text-tone-success-fg'
                  : 'border-tone-danger-border bg-tone-danger-bg text-tone-danger-fg'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
          ) : null}

          {/* 4 Şık */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {current.optFigs.map((fig, idx) => {
              const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
              const isPicked = pickedIndex === idx;
              const isCorrectOpt = idx === current.question.ans;
              let cardClass =
                'border-border-default bg-surface-2 hover:border-sky-400 hover:-translate-y-0.5';
              if (pickedIndex !== null) {
                if (isCorrectOpt) {
                  cardClass =
                    'border-tone-success-border bg-tone-success-bg ring-2 ring-emerald-400/50';
                } else if (isPicked) {
                  cardClass =
                    'border-tone-danger-border bg-tone-danger-bg ring-2 ring-rose-400/50';
                } else {
                  cardClass = 'border-border-subtle bg-surface-2 opacity-60';
                }
              }

              return (
                <button
                  key={`${current.question.seed}-${idx}`}
                  type="button"
                  disabled={pickedIndex !== null}
                  onClick={() => handleSelectOption(idx)}
                  aria-label={`Seçenek ${letter}`}
                  className={`flex flex-col rounded-2xl border p-2.5 text-left transition ${cardClass}`}
                >
                  <span className="mb-1.5 inline-flex h-6 w-6 items-center justify-center rounded-lg border border-border-default bg-surface-1 text-xs font-black text-primary">
                    {letter}
                  </span>
                  <div className="w-full rounded-xl bg-white p-1 border border-border-subtle">
                    <FigureCanvas figures={[fig]} height={108} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
export default Spatial3DRush;
