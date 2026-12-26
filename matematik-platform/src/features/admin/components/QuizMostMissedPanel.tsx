'use client';

import { useEffect, useState } from 'react';
import { loadQuizMostMissed } from '@/features/admin/queries/entities-quizzes';
import type { MostMissedReport } from '@/features/quizzes/lib/mostMissed';
import { MathText } from '@/features/quizzes/containers/TestsPage/lazy';

/** Bu sayıdan az öğrencide yüzde yanıltır. */
const MIN_FOR_PERCENT = 5;
const ofWhich = ["0'ı", "1'i", "2'si", "3'ü", "4'ü"];

const stat = (label: string, count: number, students: number) =>
  students < MIN_FOR_PERCENT
    ? `${label}: ${students} öğrenciden ${ofWhich[count]}`
    : `${label}: %${Math.round((count / students) * 100)} (${count} öğrenci)`;

export default function QuizMostMissedPanel({ quizId }: { quizId: string }) {
  const [report, setReport] = useState<MostMissedReport | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadQuizMostMissed(quizId)
      .then((next) => {
        if (!cancelled) setReport(next);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [quizId, attempt]);

  return (
    <section
      aria-label="En çok yanlış yapılan sorular"
      className="mt-4 space-y-3 border-t border-border-subtle pt-4 text-sm"
    >
      <p className="text-secondary">
        Yalnız giriş yapan öğrencilerin ilk denemesi. Misafirler dahil değil.
      </p>
      {failed ? (
        <div role="alert" className="space-y-2">
          <p className="font-bold text-primary">Sonuçlar yüklenemedi.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
          >
            Yeniden dene
          </button>
        </div>
      ) : !report ? (
        <p role="status" className="text-secondary">
          Sonuçlar yükleniyor...
        </p>
      ) : (
        <>
          {report.students === 0 ? (
            report.skipped === 0 && (
              <p className="text-secondary">
                Bu testi henüz giriş yapan bir öğrenci baştan sona çözmedi.
              </p>
            )
          ) : (
            <>
              <p className="font-bold text-primary">{`${report.students} öğrenci`}</p>
              {report.items.length === 0 && (
                <p className="text-secondary">
                  Bu testte sayılacak çoktan seçmeli soru yok.
                </p>
              )}
              <ol className="space-y-2">
                {report.items.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-border-subtle bg-surface-1 p-3"
                  >
                    <p className="font-bold text-primary">{`${item.no}. soru`}</p>
                    <MathText
                      as="p"
                      className="whitespace-pre-line text-secondary"
                    >
                      {item.text}
                    </MathText>
                    <p className="mt-1 flex flex-wrap gap-x-4 font-semibold">
                      <span className="text-tone-danger-fg">
                        {stat('Yanlış', item.wrong, report.students)}
                      </span>
                      <span className="text-secondary">
                        {stat('Boş', item.blank, report.students)}
                      </span>
                    </p>
                  </li>
                ))}
              </ol>
            </>
          )}
          {report.skipped > 0 && (
            <p className="text-secondary">{`${report.skipped} öğrencinin kaydı eski biçimde; sayılmadı.`}</p>
          )}
        </>
      )}
    </section>
  );
}
