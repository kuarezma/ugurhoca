'use client';

import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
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
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px 0px' }}
      transition={{ duration: 0.45 }}
      aria-labelledby="daily-quote-heading"
      className="mx-auto mt-8 w-full max-w-6xl px-4 sm:mt-10"
    >
      <div className="flex items-start justify-center gap-3 px-3">
        <Quote
          className="mt-1 size-5 shrink-0 text-accent-fg"
          aria-hidden="true"
        />
        <div>
          <span
            id="daily-quote-heading"
            className="text-xs font-bold text-accent-fg"
          >
            Günün Sözü
          </span>
          <p className="font-display text-lg font-bold leading-snug text-primary">
            “{quote.text}”
          </p>
          <p className="mt-1 text-sm text-secondary">— {quote.author}</p>
        </div>
      </div>
    </motion.section>
  );
}

export const HomeDailyQuote = memo(HomeDailyQuoteInner);
HomeDailyQuote.displayName = 'HomeDailyQuote';
