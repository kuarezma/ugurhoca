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

const gradePreviews: Partial<
  Record<ContentGradeFilter, { src: string; alt: string }>
> = {
  5: {
    src: '/images/grades/grade-5-math.webp',
    alt: '5. sınıf matematik açıölçer, pergel ve geometrik cisim illüstrasyonu',
  },
  6: {
    src: '/images/grades/grade-6-math.webp',
    alt: '6. sınıf matematik kesir dilimleri ve dengeli terazi illüstrasyonu',
  },
  7: {
    src: '/images/grades/grade-7-math.webp',
    alt: '7. sınıf matematik koordinat düzlemi ve geometrik cisimler illüstrasyonu',
  },
  8: {
    src: '/images/grades/grade-8-lgs.webp',
    alt: '8. sınıf LGS gönye, sütun grafiği ve mezuniyet kepi illüstrasyonu',
  },
};

export function ContentHeading({
  selectedType,
  selectedGrade,
  user,
  handleQuickAddOpen,
}: ContentHeadingProps) {
  const gradePreview = gradePreviews[selectedGrade];

  return (
    <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
      <div className="flex w-full min-w-0 flex-1 flex-row items-center justify-between gap-4 sm:max-w-4xl">
        <div className="min-w-0 flex-1">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-tone-info-border bg-tone-info-bg dark:bg-tone-info-bg px-3.5 py-1 text-xs font-bold text-tone-info-fg dark:text-tone-info-fg backdrop-blur-md shadow-xs">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-tone-info-fg dark:text-tone-info-fg" />
            <span>MEB 2026-2027 Müfredat Arşivi · %100 Ücretsiz & Çözümlü</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-primary font-display mb-2">
            {getContentPageTitle(selectedType)}
          </h1>
          <p className="text-sm sm:text-base text-secondary max-w-2xl leading-relaxed">
            {getContentPageDescription(selectedType, selectedGrade)}
          </p>
        </div>
        <div className="aspect-[4/3] w-24 shrink-0 sm:w-40 md:w-44">
          <Image
            src={gradePreview?.src ?? '/images/home/hero-math-studio.webp'}
            alt={
              gradePreview?.alt ??
              'Matematik çalışma stüdyosu araçları illüstrasyonu'
            }
            width={gradePreview ? 800 : 960}
            height={gradePreview ? 600 : 720}
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 768px) 176px, (min-width: 640px) 160px, 96px"
            className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(15,23,42,0.1)] dark:brightness-90 dark:contrast-[1.02] dark:drop-shadow-[0_12px_20px_rgba(2,6,23,0.45)]"
          />
        </div>
      </div>
      {user?.isAdmin && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleQuickAddOpen}
          className="w-full sm:w-auto shrink-0 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-semibold rounded-2xl transition-all flex items-center justify-center gap-2 border border-tone-info-border bg-accent-bg hover:bg-surface-2 text-accent-fg shadow-btn-3d-green active:translate-y-1 active:shadow-none"
        >
          <Plus aria-hidden="true" className="w-5 h-5" />
          Hızlı İçerik Ekle
        </motion.button>
      )}
    </div>
  );
}
