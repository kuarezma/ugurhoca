'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useLiveQuiz } from '@/features/live-lessons/components/quiz/LiveQuizProvider';

function csvCell(value: string): string {
  const v = value.replace(/\r\n/g, '\n');
  if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

export function QuizPanel({
  participantNames = {},
  role,
  interactionLocked = false,
}: {
  participantNames?: Record<string, string>;
  role: 'teacher' | 'student';
  interactionLocked?: boolean;
}) {
  const {
    answers,
    clearQuestion,
    myChoice,
    question: active,
    sendAnswer,
    sendQuestion,
  } = useLiveQuiz();

  const [draftPrompt, setDraftPrompt] = useState('2 + 2 kaçtır?');
  const [draftOptions, setDraftOptions] = useState(['2', '3', '4', '5']);
  const [draftCorrect, setDraftCorrect] = useState(2);

  const summary = useMemo(() => {
    const rows = Object.entries(answers).map(
      ([id, choiceIndex]) =>
        [
          id,
          {
            choiceIndex,
            displayName:
              (role === 'teacher' && participantNames[id]) || 'Öğrenci',
          },
        ] as const,
    );
    const counts: Record<number, number> = {};
    for (const [, v] of rows) {
      counts[v.choiceIndex] = (counts[v.choiceIndex] ?? 0) + 1;
    }
    return { rows, counts };
  }, [answers, participantNames, role]);

  const buildQuestionCsv = useCallback(() => {
    if (!active) return '';
    // Hızlı ankette doğru şık belirlenmez (-1).
    const hasCorrect = active.correctIndex >= 0;
    const lines: string[] = [
      'soru',
      csvCell(active.prompt),
      'dogru_sik',
      hasCorrect ? String(active.correctIndex + 1) : '',
      '',
      'katilimci,sik_index,sik_metni,dogru',
    ];
    for (const [, row] of summary.rows) {
      const optText = active.options[row.choiceIndex] ?? '';
      lines.push(
        [
          csvCell(row.displayName),
          String(row.choiceIndex + 1),
          csvCell(optText),
          !hasCorrect
            ? ''
            : row.choiceIndex === active.correctIndex
              ? 'evet'
              : 'hayir',
        ].join(','),
      );
    }
    return lines.join('\n');
  }, [active, summary.rows]);

  const [exportHint, setExportHint] = useState<string | null>(null);
  const exportHintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashExportHint = useCallback((text: string) => {
    if (exportHintTimer.current) clearTimeout(exportHintTimer.current);
    setExportHint(text);
    exportHintTimer.current = setTimeout(() => {
      exportHintTimer.current = null;
      setExportHint(null);
    }, 2200);
  }, []);

  useEffect(
    () => () => {
      if (exportHintTimer.current) clearTimeout(exportHintTimer.current);
    },
    [],
  );

  const sendDraft = useCallback(async () => {
    const options = draftOptions.map((o) => o.trim()).filter(Boolean);
    if (options.length < 2) return;
    try {
      await sendQuestion({
        correctIndex: Math.min(Math.max(0, draftCorrect), options.length - 1),
        options,
        prompt: draftPrompt.trim() || 'Soru',
      });
    } catch {
      flashExportHint('Soru gönderilemedi.');
    }
  }, [draftCorrect, draftOptions, draftPrompt, flashExportHint, sendQuestion]);

  const clearActive = useCallback(async () => {
    try {
      await clearQuestion();
    } catch {
      flashExportHint('Soru kaldırılamadı.');
    }
  }, [clearQuestion, flashExportHint]);

  const copyCsv = useCallback(async () => {
    const text = buildQuestionCsv();
    if (!text) {
      flashExportHint('Önce bir soru gönderin.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      flashExportHint('CSV panoya kopyalandı.');
    } catch {
      flashExportHint('Panoya kopyalanamadı.');
    }
  }, [buildQuestionCsv, flashExportHint]);

  const downloadCsv = useCallback(() => {
    const text = buildQuestionCsv();
    if (!text || !active) {
      flashExportHint('Önce bir soru gönderin.');
      return;
    }
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soru-${active.questionId.slice(0, 8)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flashExportHint('CSV indirildi.');
  }, [active, buildQuestionCsv, flashExportHint]);

  if (role === 'student' && interactionLocked) {
    return (
      <aside className="flex w-full shrink-0 flex-col gap-2 rounded-xl border border-border bg-card p-4 md:w-80">
        <h2 className="text-sm font-semibold">Soru</h2>
        <p className="text-sm text-foreground/70">
          Öğretmen onayından sonra canlı sorulara katılabilirsiniz.
        </p>
      </aside>
    );
  }

  if (role === 'teacher') {
    return (
      <aside className="flex max-h-[min(70vh,42rem)] w-full shrink-0 flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-card p-4 md:w-80">
        <h2 className="text-sm font-semibold">Canlı Soru & Anket</h2>

        {/* Hızlı Şablonlar */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-foreground/70">
            Hızlı Oylama & Quiz Şablonları
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDraftPrompt('Bu konuyu ne kadar anladınız?');
                setDraftOptions([
                  'Çok İyi Anladım 🚀',
                  'Kısmen Anladım 🤔',
                  'Tekrar Edelim 🙋‍♂️',
                ]);
                setDraftCorrect(0);
              }}
              className="rounded-lg border border-border bg-background/60 p-1.5 text-left text-[11px] font-semibold hover:border-accent hover:text-brand-ink transition"
            >
              📊 Anlama Oylaması
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftPrompt('Paylaşılan ifade sizce doğru mu, yanlış mı?');
                setDraftOptions(['Doğru (D) ✅', 'Yanlış (Y) ❌']);
                setDraftCorrect(0);
              }}
              className="rounded-lg border border-border bg-background/60 p-1.5 text-left text-[11px] font-semibold hover:border-accent hover:text-brand-ink transition"
            >
              ✅ Doğru / Yanlış
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftPrompt('Ekranda çözülen sorunun doğru cevabı hangisi?');
                setDraftOptions(['A', 'B', 'C', 'D']);
                setDraftCorrect(0);
              }}
              className="rounded-lg border border-border bg-background/60 p-1.5 text-left text-[11px] font-semibold hover:border-accent hover:text-brand-ink transition"
            >
              🔤 A - B - C - D
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftPrompt('Şimdi nasıl devam edelim?');
                setDraftOptions([
                  'Yeni Soru Çözelim 📝',
                  'Konuya Devam Edelim 📚',
                  'Kısa Bir Mola ☕',
                ]);
                setDraftCorrect(0);
              }}
              className="rounded-lg border border-border bg-background/60 p-1.5 text-left text-[11px] font-semibold hover:border-accent hover:text-brand-ink transition"
            >
              ⏱️ Sıradaki Adım
            </button>
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-xs text-foreground/70">Soru metni</span>
          <textarea
            className="min-h-20 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-accent focus:ring-2"
            value={draftPrompt}
            onChange={(e) => setDraftPrompt(e.target.value)}
          />
        </label>

        <div className="space-y-2">
          <span className="text-xs text-foreground/70">Şıklar</span>
          {draftOptions.map((opt, i) => (
            <input
              key={i}
              className="min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none ring-accent focus:ring-2"
              value={opt}
              onChange={(e) => {
                const next = [...draftOptions];
                next[i] = e.target.value;
                setDraftOptions(next);
              }}
              placeholder={`Şık ${i + 1}`}
            />
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-foreground/70">Doğru şık</span>
          <select
            className="rounded-lg border border-border bg-background px-2 py-1"
            value={draftCorrect}
            onChange={(e) => setDraftCorrect(Number(e.target.value))}
          >
            {draftOptions.map((_, i) => (
              <option key={i} value={i}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void sendDraft()}
            className="touch-target flex-1 rounded-xl bg-accent px-4 py-3 text-sm font-medium text-slate-950 dark:text-slate-950 hover:bg-accent-muted"
          >
            Soruyu gönder
          </button>
          <button
            type="button"
            onClick={() => void clearActive()}
            className="touch-target rounded-xl border border-border px-4 py-3 text-sm font-medium hover:bg-foreground/5"
          >
            Temizle
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => void copyCsv()}
            className="touch-target rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-foreground/5"
          >
            CSV panoya
          </button>
          <button
            type="button"
            onClick={() => void downloadCsv()}
            className="touch-target rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-foreground/5"
          >
            CSV indir
          </button>
        </div>
        {exportHint && (
          <p className="text-xs text-foreground/70">{exportHint}</p>
        )}

        {active && (
          <div className="space-y-3 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-foreground/80">
                Canlı Oylama Dağılımı
              </p>
              <span className="text-[11px] font-semibold text-brand-ink">
                {summary.rows.length} Yanıt
              </span>
            </div>
            <p className="text-xs font-medium text-foreground">
              {active.prompt}
            </p>

            <div className="space-y-2">
              {active.options.map((o, i) => {
                const count = summary.counts[i] ?? 0;
                const total = summary.rows.length;
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                const isCorrect = i === active.correctIndex;

                return (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate max-w-[170px] font-medium">
                        {o} {isCorrect ? '🎯' : ''}
                      </span>
                      <span className="font-bold text-foreground/90">
                        %{pct} ({count})
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-border overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isCorrect ? 'bg-emerald-500' : 'bg-accent'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <ul className="max-h-32 space-y-1 overflow-y-auto text-xs border-t border-border/50 pt-2">
              {summary.rows.map(([id, row]) => (
                <li
                  key={id}
                  className={
                    row.choiceIndex === active.correctIndex
                      ? 'text-accent-success-ink dark:text-emerald-400'
                      : 'text-foreground/80'
                  }
                >
                  {row.displayName}: şık {row.choiceIndex + 1}
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    );
  }

  return (
    <aside className="flex w-full shrink-0 flex-col gap-3 rounded-xl border border-border bg-card p-4 md:w-80">
      <h2 className="text-sm font-semibold">Soru</h2>
      {!active && (
        <p className="text-sm text-foreground/60">
          Öğretmen soru gönderdiğinde burada görünecek.
        </p>
      )}
      {active && (
        <>
          <p className="text-base font-medium leading-snug">{active.prompt}</p>
          <div className="flex flex-col gap-2">
            {active.options.map((label, i) => {
              const selected = myChoice === i;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={myChoice !== null}
                  onClick={() => void sendAnswer(active.questionId, i)}
                  className={`touch-target w-full rounded-xl border px-4 py-3 text-left text-base font-medium transition ${
                    selected
                      ? 'border-accent bg-accent/15 ring-2 ring-accent'
                      : 'border-border hover:bg-foreground/5'
                  } disabled:opacity-70`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          {myChoice !== null && (
            <p className="text-sm text-accent-success-ink dark:text-emerald-400">
              Cevabınız gönderildi.
            </p>
          )}
        </>
      )}
    </aside>
  );
}
