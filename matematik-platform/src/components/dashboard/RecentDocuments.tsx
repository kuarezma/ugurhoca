'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText } from 'lucide-react';
import { DashboardDocument } from '@/types/dashboard';
import { formatIstanbulDate } from '@/lib/date-format';

interface RecentDocumentsProps {
  documents: DashboardDocument[];
}

function RecentDocuments({ documents }: RecentDocumentsProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.16 }}
      className="rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 p-6"
    >
      <div className="mb-5">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Son Belgeler
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Uğur Hoca tarafından paylaşılan son belgeler.
        </p>
      </div>

      {documents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 px-5 py-8 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-400 dark:text-slate-600" />
          <p className="mt-3 font-semibold text-slate-900 dark:text-white">
            Henüz sana özel belge görünmüyor.
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Yeni belge paylaşıldığında burada kısa liste halinde yer alacak.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {documents.slice(0, 4).map((doc) => (
            <a
              key={doc.id}
              href={doc.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/90 p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  doc.is_read
                    ? 'bg-slate-200 dark:bg-slate-700'
                    : 'bg-indigo-500/15'
                }`}
              >
                <FileText
                  className={`h-5 w-5 ${
                    doc.is_read
                      ? 'text-slate-500 dark:text-slate-400'
                      : 'text-indigo-600 dark:text-indigo-300'
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900 dark:text-white">
                  {doc.document_title}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {formatIstanbulDate(doc.created_at)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                {!doc.is_read ? (
                  <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                    Yeni
                  </span>
                ) : null}
                <Download className="h-4 w-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors" />
              </div>
            </a>
          ))}
        </div>
      )}
    </motion.section>
  );
}

export default memo(RecentDocuments);
