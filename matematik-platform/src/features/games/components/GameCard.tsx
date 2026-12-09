'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Star, Zap } from 'lucide-react';
import Image from 'next/image';
import { memo, type KeyboardEvent } from 'react';
import type { GameDefinition } from '@/features/games/types';

type GameCardProps = {
  game: GameDefinition;
  onClick: () => void;
};

function GameCardInner({ game, onClick }: GameCardProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      aria-label={`${game.title} oyununu oyna`}
      className="tilt-on-hover group relative flex w-full flex-col overflow-hidden rounded-3xl border border-border-default bg-surface-1/95 text-left transition-all duration-300 shadow-xl hover:shadow-2xl hover:border-emerald-500/50 backdrop-blur-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-primary/50"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border-default bg-surface-2">
        <Image
          src={game.coverImage}
          alt={game.coverAlt}
          width={800}
          height={600}
          sizes="(min-width: 1024px) 320px, (min-width: 640px) calc(50vw - 40px), calc(100vw - 32px)"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none dark:brightness-90 dark:contrast-[1.02]"
        />
        <div
          aria-hidden="true"
          className={`absolute left-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${game.color} text-white dark:text-white shadow-md`}
        >
          <game.icon className="h-5 w-5" />
        </div>
        <div className="absolute right-3.5 top-3.5 rounded-full border border-white/20 bg-slate-900/75 px-3 py-1 text-xs font-bold text-white shadow-xs backdrop-blur-md dark:bg-slate-950/80 dark:text-white">
          {game.grade}. Sınıf
        </div>
      </div>
      <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 w-full">
        <div>
          <h3 className="mb-2 font-display text-xl font-bold text-primary group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {game.title}
          </h3>
          <p className="mb-4 text-xs sm:text-sm text-secondary line-clamp-2 leading-relaxed">
            {game.description}
          </p>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-border-default text-xs w-full">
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
