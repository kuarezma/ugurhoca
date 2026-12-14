'use client';

import { memo, useMemo } from 'react';
import { Quote } from 'lucide-react';
import { useHydrated } from '@/hooks/useClientPathname';

type MathQuote = {
  text: string;
  author: string;
};

const QUOTES: MathQuote[] = [
  {
    text: 'Matematik dilinde düşünmeyi bilen herkes evrenin şifresini okuyabilir.',
    author: 'Galileo Galilei',
  },
  {
    text: 'Bir problem ne kadar zor görünürse görünsün, daima bir çözümü vardır.',
    author: 'Paul Halmos',
  },
  {
    text: 'Matematik hayatı kolaylaştıran en sevimli zihinsel oyundur.',
    author: 'Cahit Arf',
  },
  {
    text: 'Sayılar, evrenin kelimeleridir.',
    author: 'Pisagor',
  },
  {
    text: 'Matematik öğrenmenin tek yolu, matematik yapmaktır.',
    author: 'Paul Halmos',
  },
  {
    text: 'Hata yapmaktan korkma; hata, öğrenmenin yan ürünüdür.',
    author: 'John Dewey',
  },
  {
    text: 'Bir şeyi gerçekten öğrenmek, onu birine anlatabilmektir.',
    author: 'Richard Feynman',
  },
  {
    text: 'Soruyu doğru sorabilirsen, cevabın yarısını çözmüşsün demektir.',
    author: 'John Dewey',
  },
  {
    text: 'Zekâ, değişebilme yeteneğinin bir ölçüsüdür.',
    author: 'Albert Einstein',
  },
  {
    text: 'Matematik, korkanların değil, merak edenlerin bilimidir.',
    author: 'Cahit Arf',
  },
];

function getDailyQuote(now: Date = new Date()): MathQuote {
  const start = Date.UTC(now.getUTCFullYear(), 0, 0);
  const diff = now.getTime() - start;
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return QUOTES[dayOfYear % QUOTES.length];
}

function HomeDailyQuoteInner() {
  const hydrated = useHydrated();
  // ISR sınırı UTC gece yarısını (TSİ 03:00) keserse hidrasyon uyuşmazlığı
  // oluşmasın diye ilk HTML sabit bir sözle eşleşir.
  const quote = useMemo(
    () => (hydrated ? getDailyQuote() : QUOTES[0]),
    [hydrated],
  );

  return (
    <section
      aria-labelledby="daily-quote-heading"
      className="mx-auto mt-6 w-full max-w-[1120px] px-4 sm:mt-8 sm:px-6"
    >
      <div className="study-panel flex items-start gap-3.5 px-5 py-4 sm:items-center sm:px-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-bg text-accent-fg">
          <Quote className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <span
            id="daily-quote-heading"
            className="text-xs font-extrabold uppercase tracking-wider text-accent-fg"
          >
            Günün Sözü
          </span>
          <p className="mt-0.5 font-display text-base font-bold leading-snug text-primary sm:text-lg">
            “{quote.text}”
          </p>
          <p className="mt-1 text-xs font-semibold text-secondary sm:text-sm">
            — {quote.author}
          </p>
        </div>
      </div>
    </section>
  );
}

export const HomeDailyQuote = memo(HomeDailyQuoteInner);
HomeDailyQuote.displayName = 'HomeDailyQuote';
