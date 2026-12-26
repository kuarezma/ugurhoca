'use client';

import { useState } from 'react';
import { CheckCircle2, ChevronDown, Trash2, Printer } from 'lucide-react';
import QuizMostMissedPanel from '@/features/admin/components/QuizMostMissedPanel';
import type { AdminQuiz } from '@/features/admin/types';
import { useAdminPagedRows } from '@/features/admin/hooks/useAdminPagedRows';

type AdminQuizzesTabProps = {
  onAddQuestion: (quiz: AdminQuiz) => Promise<void> | void;
  onDeleteQuiz: (id: string) => void;
  onEditQuiz: (quiz: AdminQuiz) => void;
  onPrintWorksheet?: (quiz: AdminQuiz) => void;
  quizzes: AdminQuiz[];
};

export default function AdminQuizzesTab({
  onAddQuestion,
  onDeleteQuiz,
  onEditQuiz,
  onPrintWorksheet,
  quizzes,
}: AdminQuizzesTabProps) {
  const { error, loading, page, pageSize, retry, rows, setPage, total } =
    useAdminPagedRows<AdminQuiz>('quizzes', quizzes);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
          Testler
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base">
          Matematik testlerini yönet
        </p>
      </div>

      {error ? (
        <div
          className="rounded-2xl border border-border-subtle bg-surface-1 p-6 text-center text-secondary"
          role="alert"
        >
          <p>Testler yüklenemedi.</p>
          <button className="btn-secondary mt-3" onClick={retry} type="button">
            Yeniden dene
          </button>
        </div>
      ) : loading ? (
        <p className="p-6 text-center text-secondary" role="status">
          Testler yükleniyor...
        </p>
      ) : rows.length === 0 ? (
        <div className="glass rounded-2xl p-8 sm:p-12 text-center border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-900/60">
          <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-slate-400" />
          <p className="text-slate-500 dark:text-slate-400">Henüz test yok</p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 ${openId ? 'items-start' : ''}`}
        >
          {rows.map((quiz, index) => (
            <div
              key={quiz.id}
              className="glass rounded-2xl p-4 sm:p-6 animate-slide-up border border-slate-200/80 dark:border-white/10 hover:border-violet-500/40 dark:hover:border-white/20 transition-all duration-300 card-hover flex flex-col justify-between bg-white/80 dark:bg-slate-900/60 shadow-sm dark:shadow-none"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div>
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1 leading-snug">
                      {quiz.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-cyan-600 dark:text-cyan-300">
                        {quiz.grade}. Sınıf
                      </span>
                      <span>•</span>
                      <span>{quiz.difficulty}</span>
                      <span>•</span>
                      <span>{quiz.time_limit} dk</span>
                    </div>
                  </div>
                  {quiz.is_active ? (
                    <span className="shrink-0 px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-300 rounded-full text-xs font-semibold">
                      Aktif
                    </span>
                  ) : (
                    <span className="shrink-0 px-2.5 py-0.5 bg-amber-100 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/25 text-amber-700 dark:text-amber-300 rounded-full text-xs font-semibold">
                      Pasif
                    </span>
                  )}
                </div>
                {quiz.description && (
                  <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mb-4 line-clamp-2">
                    {quiz.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-200/80 dark:border-white/5">
                <button
                  onClick={() => onEditQuiz(quiz)}
                  className="flex-1 py-2 px-3 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white rounded-xl text-xs sm:text-sm font-semibold hover:bg-slate-200/70 dark:hover:bg-white/10 hover:text-slate-900 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Düzenle
                </button>
                <button
                  onClick={() => onAddQuestion(quiz)}
                  className="flex-1 py-2 px-3 bg-violet-50 dark:bg-brand-primary/20 border border-violet-200 dark:border-brand-primary/30 text-violet-700 dark:text-violet-200 rounded-xl text-xs sm:text-sm font-semibold hover:bg-violet-100 dark:hover:bg-brand-primary/30 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Soru Ekle
                </button>
                {onPrintWorksheet && (
                  <button
                    type="button"
                    onClick={() => onPrintWorksheet(quiz)}
                    className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all"
                    title="A4 Yaprak Test Yazdır / İndir"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => onDeleteQuiz(quiz.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                aria-expanded={openId === quiz.id}
                onClick={() => setOpenId(openId === quiz.id ? null : quiz.id)}
                className="btn-secondary mt-3 flex w-full items-center justify-center gap-2 text-sm"
              >
                En çok yanlış yapılanlar
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform ${openId === quiz.id ? 'rotate-180' : ''}`}
                />
              </button>
              {openId === quiz.id && <QuizMostMissedPanel quizId={quiz.id} />}
            </div>
          ))}
        </div>
      )}
      {!error && !loading && total > pageSize && (
        <nav
          aria-label="Test sayfaları"
          className="flex items-center justify-center gap-3 text-sm text-secondary"
        >
          <button
            className="btn-secondary"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            type="button"
          >
            Önceki
          </button>
          <span>
            {page + 1} / {Math.ceil(total / pageSize)}
          </span>
          <button
            className="btn-secondary"
            disabled={(page + 1) * pageSize >= total}
            onClick={() => setPage(page + 1)}
            type="button"
          >
            Sonraki
          </button>
        </nav>
      )}
    </div>
  );
}
