'use client';

import { motion } from 'framer-motion';
import { BellRing, ChevronRight, FileBadge2, FileText } from 'lucide-react';
import type { DashboardUpdateItem } from '@/types/dashboard';
import { formatIstanbulDate } from '@/lib/date-format';

interface QuickUpdatesPanelProps {
  onSelectUpdate: (item: DashboardUpdateItem) => void;
  updates: DashboardUpdateItem[];
}

const updateIcons = {
  document: FileText,
  feedback: FileBadge2,
  message: BellRing,
} as const;

const updateTones = {
  document: 'bg-sky-500/15 text-sky-700 dark:text-sky-200',
  feedback: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-200',
  message: 'bg-violet-500/15 text-violet-700 dark:text-violet-200',
} as const;

export default function QuickUpdatesPanel({
  onSelectUpdate,
  updates,
}: QuickUpdatesPanelProps) {
  if (updates.length === 0) {
    return null;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.16 }}
      className="rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 p-6 sm:p-8"
    >
      <div className="mb-5">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-200">
          <BellRing className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
          Kısa Güncellemeler
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Küçük ama faydalı işaretler
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Öğretmen mesajı, incelenen ödev ve yeni belgeler burada sakin bir
          akışta kalır.
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        {updates.map((item) => {
          const Icon = updateIcons[item.type];

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectUpdate(item)}
              className="group flex h-full flex-col rounded-2xl border border-border-default bg-slate-50 dark:bg-slate-800/90 p-4 text-left transition-all hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${updateTones[item.type]}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-200/70 dark:bg-slate-700 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-200">
                  {item.badge}
                </span>
              </div>

              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.description}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {formatIstanbulDate(item.createdAt)}
                </span>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-white/85 transition-colors group-hover:text-indigo-700 dark:group-hover:text-white">
                  {item.actionLabel}
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}
