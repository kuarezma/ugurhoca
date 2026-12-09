import type { AppUser } from '@/types';
import { motion } from 'framer-motion';
import { Plus, Sparkles } from 'lucide-react';
import Image from 'next/image';

import type { ContentGradeFilter } from '@/features/content/types';
import {
  getContentPageDescription,
  getContentPageTitle,
} from '@/features/content/utils';

type ContentHeadingProps = {
  selectedType: string;
  selectedGrade: ContentGradeFilter;
  user: AppUser | null;
  handleQuickAddOpen: () => void;
};

const gradePreviews: Partial<Record<ContentGradeFilter, string>> = {
  5: '/images/grades/grade-5-math.webp',
  6: '/images/grades/grade-6-math.webp',
  7: '/images/grades/grade-7-math.webp',
  8: '/images/grades/grade-8-lgs.webp',
};

export function ContentHeading({
  selectedType,
  selectedGrade,
  user,
  handleQuickAddOpen,
}: ContentHeadingProps) {
  const gradePreview = gradePreviews[selectedGrade];

  return (
    <div className="mb-8 flex flex-col items-start gap-4 lg:flex-row lg:items-center">
      <div className="flex w-full min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-tone-info-border bg-tone-info-bg dark:bg-tone-info-bg px-3.5 py-1 text-xs font-bold text-tone-info-fg dark:text-tone-info-fg backdrop-blur-md shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-tone-info-fg dark:text-tone-info-fg" />
            <span>MEB 2026-2027 Müfredat Arşivi · %100 Ücretsiz & Çözümlü</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-primary font-display mb-2">
            {getContentPageTitle(selectedType)}
          </h1>
          <p className="text-sm sm:text-base text-secondary max-w-2xl leading-relaxed">
            {getContentPageDescription(selectedType, selectedGrade)}
          </p>
        </div>
        <div className="aspect-[16/9] w-full shrink-0 overflow-hidden rounded-2xl border border-slate-900/5 shadow-sm sm:aspect-[4/3] sm:w-44 md:w-48 dark:border-white/10">
          <Image
            src={gradePreview ?? '/images/home/hero-math-studio.webp'}
            alt=""
            width={gradePreview ? 800 : 960}
            height={gradePreview ? 600 : 720}
            sizes="(min-width: 768px) 192px, (min-width: 640px) 176px, calc(100vw - 32px)"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-[1.02]"
          />
        </div>
      </div>
      {user?.isAdmin && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleQuickAddOpen}
          className="w-full sm:w-auto shrink-0 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-semibold rounded-2xl transition-all flex items-center justify-center gap-2 bg-accent-bg hover:bg-accent-bg text-primary dark:text-primary shadow-btn-3d-green active:translate-y-1 active:shadow-none"
        >
          <Plus aria-hidden="true" className="w-5 h-5" />
          Hızlı İçerik Ekle
        </motion.button>
      )}
    </div>
  );
}
