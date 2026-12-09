'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Star, Zap } from 'lucide-react';
import Image from 'next/image';
import { memo } from 'react';
import type { GameDefinition } from '@/features/games/types';

type GameCardProps = {
  game: GameDefinition;
  onClick: () => void;
};

function GameCardInner({ game, onClick }: GameCardProps) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      aria-label={`${game.title} oyununu oyna`}
      className="tilt-on-hover group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border-default bg-surface-1/95 text-left transition-all duration-300 shadow-xl hover:shadow-2xl hover:border-emerald-500/50 backdrop-blur-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-primary/50"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border-subtle bg-gradient-to-b from-surface-2/80 to-surface-2/30 p-3 dark:from-surface-2/90 dark:to-surface-3/45">
        <Image
          src={game.coverImage}
          alt={game.coverAlt}
          width={800}
          height={600}
          sizes="(min-width: 1024px) 320px, (min-width: 640px) calc(50vw - 40px), calc(100vw - 32px)"
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none dark:brightness-90 dark:contrast-[1.02]"
        />
        <div className="absolute right-3 top-3 rounded-full border border-border-subtle bg-surface-1/90 px-3 py-1 text-xs font-bold text-primary shadow-xs backdrop-blur-md">
          {game.grade}. Sınıf
        </div>
      </div>
      <div className="flex w-full flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="mb-2 flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${game.color} text-[var(--on-brand)] shadow-xs`}
            >
              <game.icon className="h-4 w-4" />
            </span>
            <h3 className="font-display text-lg font-bold leading-snug text-primary transition-colors group-hover:text-emerald-600 dark:group-hover:text-emerald-400 sm:text-xl">
              {game.title}
            </h3>
          </div>
          <p className="mb-4 text-xs sm:text-sm text-secondary line-clamp-2 leading-relaxed">
            {game.description}
          </p>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-border-subtle text-xs w-full">
          <div className="flex items-center gap-3 text-secondary font-medium">
            <span className="flex items-center gap-1 font-bold text-primary">
              <Star
                className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              <span>{game.rating}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              <span>{game.difficulty}</span>
            </span>
          </div>

          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
            Oyna <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </motion.button>
  );
}

export const GameCard = memo(GameCardInner);
GameCard.displayName = 'GameCard';
