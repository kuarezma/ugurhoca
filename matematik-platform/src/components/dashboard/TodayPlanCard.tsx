'use client';

import { motion } from 'framer-motion';
import { ChevronRight, ListTodo } from 'lucide-react';
import type { DashboardTask } from '@/types/dashboard';

interface TodayPlanCardProps {
  tasks: DashboardTask[];
  onSelectTask: (task: DashboardTask) => void;
}

export default function TodayPlanCard({
  tasks,
  onSelectTask,
}: TodayPlanCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 }}
      className="rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 p-6 sm:p-8"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-200 border border-emerald-500/20 dark:border-transparent">
            <ListTodo className="h-3.5 w-3.5" />
            Bugünkü Plan
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Bugün ne yapmalıyım?
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Öncelik sırasına göre seçilmiş üç kısa adım.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/90 px-4 py-2 text-right">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            Görev
          </p>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {tasks.length}
          </p>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 px-5 py-8 text-center">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">
            Bugünkü plan temiz.
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Hedeflerini kapatmışsın. İstersen bir test daha çözüp ritmi sıcak
            tutabilirsin.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task, index) => (
            <button
              key={task.id}
              type="button"
              onClick={() => onSelectTask(task)}
              className={`group relative w-full overflow-hidden rounded-2xl border border-border-default bg-gradient-to-br ${task.accentClass} p-5 text-left transition-all hover:border-border-strong`}
            >
              <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white/10 to-transparent opacity-70" />
              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-surface-1/90 dark:bg-black/30 text-sm font-black text-primary dark:text-white">
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-surface-1/90 dark:bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-primary dark:text-white">
                        {task.badge}
                      </span>
                      <span className="text-xs font-medium text-secondary dark:text-slate-200">
                        {task.meta}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-primary dark:text-white">
                      {task.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-secondary dark:text-slate-200">
                      {task.description}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 self-start rounded-xl bg-surface-1/90 dark:bg-white/15 px-4 py-2 text-sm font-bold text-primary dark:text-white transition-colors group-hover:bg-surface-1 dark:group-hover:bg-white/25 sm:self-center">
                  {task.actionLabel}
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </motion.section>
  );
}
