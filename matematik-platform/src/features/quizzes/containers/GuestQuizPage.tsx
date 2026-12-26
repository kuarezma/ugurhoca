'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MathText } from '@/features/quizzes/containers/TestsPage/lazy';
import {
  hasOptionImage,
  normalizeQuizQuestion,
  OptionMedia,
  QuestionImage,
} from '@/features/quizzes/containers/TestsPage/helpers';
import { SafeLink } from '@/components/SafeLink';
import { SitePageNavigation } from '@/components/SitePageNavigation';
import { createLogger } from '@/lib/logger';
import { supabase } from '@/lib/supabase/client';
import type { QuizQuestion } from '@/types/quiz';

const log = createLogger('guest-quiz');

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'missing'; message: string }
  | { status: 'ready'; title: string; questions: QuizQuestion[] };

const missingQuiz: LoadState = {
  status: 'missing',
  message: 'Bu test bulunamadı.',
};

const primaryButton =
  'inline-flex min-h-12 items-center justify-center rounded-2xl bg-action-primary-bg px-5 py-3 font-display font-bold text-action-primary-fg hover:bg-action-primary-hover disabled:opacity-50';
const secondaryButton =
  'inline-flex min-h-12 items-center justify-center rounded-2xl border border-border-default bg-surface-1 px-5 py-3 font-bold text-primary hover:bg-surface-2 disabled:opacity-50';

const letter = (index: number) => String.fromCharCode(65 + index);

async function loadQuiz(quizId: string): Promise<LoadState> {
  if (!uuidPattern.test(quizId)) return missingQuiz;

  const { data: quiz, error } = await supabase
    .from('quizzes')
    .select('id,title')
    .eq('id', quizId)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  if (!quiz) return missingQuiz;

  const { data, error: questionError } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('quiz_id', quizId)
    .order('question_order', { ascending: true });
  if (questionError) throw questionError;

  const questions = ((data ?? []) as QuizQuestion[])
    .filter((q) => (q.question_type || 'multiple_choice') === 'multiple_choice')
    .map(normalizeQuizQuestion);
  if (questions.length === 0) {
    return { status: 'missing', message: 'Bu teste henüz soru eklenmemiş.' };
  }

  return { status: 'ready', title: String(quiz.title), questions };
}

function Option({
  question,
  index,
}: {
  question: QuizQuestion;
  index: number;
}) {
  return (
    <>
      <span className="font-bold">{letter(index)}) </span>
      <MathText>{question.options[index]}</MathText>
      {hasOptionImage(question, index) && (
        <OptionMedia
          alt={`${letter(index)} seçeneği görseli`}
          src={question.option_image_urls![index]}
        />
      )}
    </>
  );
}

function SaveNote({ quizId }: { quizId: string }) {
  return (
    <p className="text-sm text-secondary">
      Sonucun kaydedilmez. Kaydetmek için{' '}
      <SafeLink
        href={`/testler?quizId=${quizId}`}
        className="font-bold text-accent-fg underline"
      >
        giriş yap
      </SafeLink>
      .
    </p>
  );
}

function QuestionBody({ question }: { question: QuizQuestion }) {
  return (
    <>
      <MathText
        as="p"
        className="whitespace-pre-line text-lg font-bold leading-snug text-primary"
      >
        {question.question}
      </MathText>
      {question.question_image_url && (
        <QuestionImage alt="Soru görseli" src={question.question_image_url} />
      )}
    </>
  );
}

function Solver({
  quizId,
  questions,
}: {
  quizId: string;
  questions: QuizQuestion[];
}) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Soru değişince ekran okuyucu ve klavye yeni başlıktan devam eder.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
    moved.current = true;
  }, [current, finished]);

  if (finished) {
    const correct = questions.filter((q) => answers[q.id] === q.correct_index);
    const blank = questions.filter((q) => answers[q.id] === undefined);
    const missed = questions.filter((q) => answers[q.id] !== q.correct_index);

    return (
      <section className="space-y-5">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-28 font-display text-2xl font-extrabold text-primary"
        >
          Sonucun
        </h2>
        <ul aria-label="Sonuç özeti" className="flex flex-wrap gap-2">
          <li className="rounded-xl border border-tone-success-border bg-tone-success-bg px-4 py-2 font-bold text-tone-success-fg">
            {correct.length} doğru
          </li>
          <li className="rounded-xl border border-tone-danger-border bg-tone-danger-bg px-4 py-2 font-bold text-tone-danger-fg">
            {questions.length - correct.length - blank.length} yanlış
          </li>
          <li className="rounded-xl border border-border-default bg-surface-1 px-4 py-2 font-bold text-secondary">
            {blank.length} boş
          </li>
        </ul>

        {missed.length > 0 && (
          <ul aria-label="Yanlış ve boş sorular" className="space-y-4">
            {missed.map((q) => (
              <li
                key={q.id}
                className="space-y-3 rounded-2xl border border-border-subtle bg-surface-1 p-4"
              >
                <p className="text-sm font-bold text-secondary">
                  {questions.indexOf(q) + 1}. soru
                </p>
                <QuestionBody question={q} />
                <div className="text-secondary">
                  Senin cevabın:{' '}
                  {answers[q.id] === undefined ? (
                    'Boş'
                  ) : (
                    <Option question={q} index={answers[q.id]} />
                  )}
                </div>
                <div className="font-bold text-tone-success-fg">
                  Doğru cevap: <Option question={q} index={q.correct_index} />
                </div>
                {q.explanation && (
                  <MathText
                    as="p"
                    className="whitespace-pre-line rounded-xl bg-surface-2 p-3 text-primary"
                  >
                    {q.explanation}
                  </MathText>
                )}
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          className={primaryButton}
          onClick={() => {
            setAnswers({});
            setCurrent(0);
            setFinished(false);
          }}
        >
          Yeniden çöz
        </button>
        <SaveNote quizId={quizId} />
      </section>
    );
  }

  const question = questions[current];
  const selected = answers[question.id];

  return (
    <section className="space-y-5">
      {/* Kaydedilmeyeceği, testi çözmeden önce bilinmeli. */}
      {current === 0 && <SaveNote quizId={quizId} />}
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-28 font-bold text-secondary"
      >
        Soru {current + 1} / {questions.length}
      </h2>
      <fieldset className="space-y-3">
        <legend className="mb-4">
          <QuestionBody question={question} />
        </legend>
        {question.options.map((_, index) => (
          <label
            key={`${question.id}-${index}`}
            className="flex min-h-12 cursor-pointer items-start gap-3 rounded-2xl border border-border-default bg-surface-1 px-4 py-3 text-primary hover:bg-surface-2 has-[:checked]:border-accent-fg has-[:checked]:bg-accent-bg"
          >
            <input
              type="radio"
              name={question.id}
              checked={selected === index}
              onChange={() =>
                setAnswers((prev) => ({ ...prev, [question.id]: index }))
              }
              className="mt-1 size-4 shrink-0"
            />
            <span className="min-w-0 flex-1">
              <Option question={question} index={index} />
            </span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={secondaryButton}
          disabled={current === 0}
          onClick={() => setCurrent(current - 1)}
        >
          Önceki soru
        </button>
        <button
          type="button"
          className={secondaryButton}
          disabled={selected === undefined}
          onClick={() =>
            setAnswers((prev) => {
              const rest = { ...prev };
              delete rest[question.id];
              return rest;
            })
          }
        >
          Boş bırak
        </button>
        {current === questions.length - 1 ? (
          <button
            type="button"
            className={primaryButton}
            onClick={() => setFinished(true)}
          >
            Testi bitir
          </button>
        ) : (
          <button
            type="button"
            className={primaryButton}
            onClick={() => setCurrent(current + 1)}
          >
            Sonraki soru
          </button>
        )}
      </div>
    </section>
  );
}

export function GuestQuizPage({ quizId }: { quizId: string }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadQuiz(quizId)
      .then((next) => {
        if (!cancelled) setState(next);
      })
      .catch((error: unknown) => {
        log.warn('Test yüklenemedi', { error });
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [quizId, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }, []);

  return (
    <>
      <SitePageNavigation />
      <main className="page-surface relative z-10 min-h-screen px-4 pb-28 pt-24 sm:pt-28">
        <div className="mx-auto max-w-2xl space-y-5">
          <h1 className="text-balance font-display text-2xl font-extrabold text-primary sm:text-3xl">
            {state.status === 'ready' ? state.title : 'Sitede çöz'}
          </h1>
          {state.status === 'loading' && (
            <p role="status" className="text-secondary">
              Test yükleniyor…
            </p>
          )}
          {state.status === 'error' && (
            <div role="alert" className="space-y-3">
              <p className="font-bold text-primary">Test yüklenemedi.</p>
              <button type="button" className={primaryButton} onClick={retry}>
                Yeniden dene
              </button>
            </div>
          )}
          {state.status === 'missing' && (
            <p className="font-bold text-primary">{state.message}</p>
          )}
          {state.status === 'ready' && (
            <Solver quizId={quizId} questions={state.questions} />
          )}
          {state.status !== 'ready' && state.status !== 'loading' && (
            <SafeLink href="/" className={secondaryButton}>
              Ana sayfaya dön
            </SafeLink>
          )}
        </div>
      </main>
    </>
  );
}
