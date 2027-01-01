'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  RefreshCw,
  Search,
  Send,
  Star,
  Users,
} from 'lucide-react';
import type { AdminUser } from '@/features/admin/types';
import { getClientSession } from '@/lib/auth-client';

type AdminUsersTabProps = {
  formatDate: (dateString?: string | null) => string;
  onDownloadPdf: () => Promise<void> | void;
  onEditUser: (user: AdminUser) => void;
  onRefresh: () => Promise<void> | void;
  onSendMessage: (user: AdminUser) => void;
  onToggleFavorite: (user: AdminUser) => Promise<void> | void;
  onViewProfile: (user: AdminUser) => Promise<void> | void;
  pdfStudentsLoading: boolean;
  refreshVersion: number;
  students: AdminUser[];
};

type StudentFilter = 'all' | 'favorites';
type StudentSort = 'name' | 'created_at';

const gradeLabel = (grade: AdminUser['grade']) =>
  grade === 'Mezun' ? 'Mezun' : `${grade}. Sınıf`;

export default function AdminUsersTab({
  formatDate,
  onDownloadPdf,
  onEditUser,
  onRefresh,
  onSendMessage,
  onToggleFavorite,
  onViewProfile,
  pdfStudentsLoading,
  refreshVersion,
  students,
}: AdminUsersTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [studentFilter, setStudentFilter] = useState<StudentFilter>('all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [studentSort, setStudentSort] = useState<StudentSort>('name');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageStudents, setPageStudents] = useState<AdminUser[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [pageSize, setPageSize] = useState(40);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);

    void (async () => {
      try {
        const session = await getClientSession();
        const params = new URLSearchParams({
          page: String(page),
          search: debouncedSearch,
          favorite: studentFilter === 'favorites' ? '1' : '0',
          grade: gradeFilter,
          sort: studentSort,
        });
        const response = await fetch(`/api/admin/students?${params}`, {
          credentials: 'same-origin',
          headers: session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : undefined,
        });
        if (!response.ok) throw new Error('Öğrenci listesi isteği başarısız.');
        const payload = (await response.json()) as {
          data: { items: AdminUser[]; pageSize: number; total: number };
        };
        if (!active) return;
        const { items, pageSize: size, total } = payload.data;
        if (page > 0 && page * size >= total) {
          setPage(Math.max(0, Math.ceil(total / size) - 1));
        } else {
          setPageStudents(items);
          setTotalStudents(total);
          setPageSize(size);
        }
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [
    debouncedSearch,
    gradeFilter,
    page,
    refreshVersion,
    retryCount,
    studentFilter,
    studentSort,
  ]);

  const gradeOptions = useMemo(() => {
    const grades = new Set([
      ...Array.from({ length: 12 }, (_, index) => String(index + 1)),
      ...students.map((student) => String(student.grade)),
      'Mezun',
    ]);

    return Array.from(grades).sort((left, right) => {
      if (left === 'Mezun') return 1;
      if (right === 'Mezun') return -1;

      return Number(left) - Number(right);
    });
  }, [students]);

  const visibleStudents = pageStudents;

  const favoriteStudents = visibleStudents.filter(
    (student) => student.is_favorite,
  );
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    studentFilter !== 'all' ||
    gradeFilter !== 'all';

  const resetFilters = () => {
    setPage(0);
    setSearchQuery('');
    setStudentFilter('all');
    setGradeFilter('all');
  };

  const emptyMessage = hasActiveFilters
    ? 'Arama veya filtrelere uygun öğrenci bulunamadı'
    : 'Henüz kullanıcı yok';

  const resultSummary = hasActiveFilters
    ? `${totalStudents} sonuç`
    : `${totalStudents} öğrenci`;

  const renderControls = () => (
    <div className="glass rounded-2xl p-4 border border-slate-200/80 dark:border-white/10 shadow-sm dark:shadow-lg bg-white/80 dark:bg-slate-900/60">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
        <label className="relative block">
          <span className="sr-only">Öğrenci ismine göre ara</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(event) => {
              setPage(0);
              setSearchQuery(event.target.value);
            }}
            placeholder="Öğrenci ismi ara..."
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/60 py-2.5 pl-10 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/25"
          />
        </label>

        <label>
          <span className="sr-only">Favori filtresi</span>
          <select
            value={studentFilter}
            onChange={(event) => {
              setPage(0);
              setStudentFilter(event.target.value as StudentFilter);
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/60 px-3 py-2.5 text-sm text-slate-900 dark:text-white outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/25 lg:w-44"
          >
            <option value="all">Tüm öğrenciler</option>
            <option value="favorites">Sadece favoriler</option>
          </select>
        </label>

        <label>
          <span className="sr-only">Sınıf filtresi</span>
          <select
            value={gradeFilter}
            onChange={(event) => {
              setPage(0);
              setGradeFilter(event.target.value);
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/60 px-3 py-2.5 text-sm text-slate-900 dark:text-white outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/25 lg:w-36"
          >
            <option value="all">Tüm sınıflar</option>
            {gradeOptions.map((grade) => (
              <option key={grade} value={grade}>
                {gradeLabel(grade as AdminUser['grade'])}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Sıralama</span>
          <select
            value={studentSort}
            onChange={(event) => {
              setPage(0);
              setStudentSort(event.target.value as StudentSort);
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/60 px-3 py-2.5 text-sm text-slate-900 dark:text-white outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/25 lg:w-52"
          >
            <option value="name">Alfabetik sırala</option>
            <option value="created_at">Son kayıt tarihine göre</option>
          </select>
        </label>
      </div>

      <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {resultSummary} • Bu sayfada {favoriteStudents.length} favori
        </p>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="self-start rounded-lg px-2.5 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300 transition-colors hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-200"
          >
            Filtreleri temizle
          </button>
        )}
      </div>
    </div>
  );

  const renderEmptyState = () => (
    <div className="glass rounded-2xl p-12 text-center border border-default dark:border-white/10">
      <Users className="w-16 h-16 mx-auto mb-4 text-slate-400 dark:text-slate-500" />
      <p className="text-secondary dark:text-slate-400">{emptyMessage}</p>
      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="mt-4 rounded-xl bg-brand-primary/20 px-4 py-2 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-primary/30"
        >
          Filtreleri temizle
        </button>
      )}
    </div>
  );

  const renderStudentCard = (user: AdminUser, index: number) => {
    const gradeText = user.grade ? gradeLabel(user.grade) : 'Belirtilmemiş';

    return (
      <div
        key={user.id}
        className="glass rounded-2xl p-4 sm:p-5 card-hover animate-slide-up overflow-hidden border border-slate-200/80 dark:border-white/10 hover:border-violet-500/40 dark:hover:border-white/20 transition-all duration-300 bg-white/80 dark:bg-slate-900/60 shadow-sm dark:shadow-md"
        style={{ animationDelay: `${index * 50}ms` }}
      >
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex shrink-0 items-center justify-center text-lg sm:text-xl font-bold shadow-md shadow-violet-500/20 bg-brand-primary text-slate-950 dark:text-slate-950">
              {user.name?.[0] || '?'}
            </div>
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h3 className="truncate text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {user.name || 'İsimsiz'}
                </h3>
                {user.is_favorite && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                    <Star className="h-3 w-3 fill-current" />
                    Favori
                  </span>
                )}
              </div>
              <p className="break-all text-slate-600 dark:text-slate-400 text-sm">
                {user.email}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-secondary">
                <p className="min-w-0 break-words">
                  Giriş adı:{' '}
                  <span className="font-semibold text-primary">
                    {user.login_name || user.name || 'Belirtilmemiş'}
                  </span>
                </p>
                {user.is_legacy_code && (
                  <span className="rounded-full border border-tone-info-border bg-tone-info-bg px-2 py-0.5 text-xs font-semibold text-tone-info-fg">
                    Kodlu giriş adı
                  </span>
                )}
                {user.has_duplicate_name && (
                  <span className="rounded-full border border-tone-warn-border bg-tone-warn-bg px-2 py-0.5 text-xs font-semibold text-tone-warn-fg">
                    Aynı adlı başka hesap var
                  </span>
                )}
              </div>
              <p className="text-slate-500 text-xs mt-1 break-words">
                Sınıf: {gradeText} • Kayıt:{' '}
                {user.created_at ? formatDate(user.created_at) : 'Bilinmiyor'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
            <button
              onClick={() => {
                void Promise.resolve(onToggleFavorite(user))
                  .then(() => setRetryCount((value) => value + 1))
                  .catch(() => setLoadError(true));
              }}
              className={`justify-center px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] border ${
                user.is_favorite
                  ? 'bg-amber-100 dark:bg-amber-400/20 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-400/30 hover:bg-amber-200 dark:hover:bg-amber-400/30'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 hover:text-amber-600 dark:hover:text-amber-300 border-slate-200 dark:border-white/10'
              }`}
              aria-pressed={Boolean(user.is_favorite)}
            >
              <Star
                className={`w-4 h-4 ${user.is_favorite ? 'fill-current' : ''}`}
              />
              {user.is_favorite ? 'Favoride' : 'Favori'}
            </button>
            <button
              onClick={() => onViewProfile(user)}
              className="justify-center px-3.5 py-2 bg-cyan-50 dark:bg-cyan-500/15 border border-cyan-200 dark:border-cyan-500/25 text-cyan-700 dark:text-cyan-300 rounded-xl hover:bg-cyan-100 dark:hover:bg-cyan-500/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              Profili Gör
            </button>
            <button
              onClick={() => onEditUser(user)}
              className="justify-center px-3.5 py-2 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-300 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-500/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm font-semibold flex items-center gap-1.5"
            >
              <Edit3 className="w-4 h-4" />
              Düzenle
            </button>
            <button
              onClick={() => onSendMessage(user)}
              className="justify-center px-3.5 py-2 bg-violet-50 dark:bg-brand-primary/20 border border-violet-200 dark:border-brand-primary/30 text-violet-700 dark:text-violet-200 rounded-xl hover:bg-violet-100 dark:hover:bg-brand-primary/30 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <Send className="w-4 h-4" />
              Mesaj Yaz
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-slate-600 dark:text-slate-400">
          {resultSummary} • Bu sayfada {favoriteStudents.length} favori
        </p>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            onClick={onDownloadPdf}
            disabled={pdfStudentsLoading}
            className="min-w-0 justify-center px-3 py-2 sm:px-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-accent-success-ink dark:text-emerald-400 hover:text-accent-success-ink dark:hover:text-emerald-300 hover:bg-emerald-500/20 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm flex items-center gap-2 disabled:opacity-50"
          >
            {pdfStudentsLoading ? (
              <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {pdfStudentsLoading
              ? 'PDF Hazırlanıyor...'
              : 'Bu Sayfayı PDF İndir'}
          </button>
          <button
            onClick={() => {
              void onRefresh();
              setRetryCount((value) => value + 1);
            }}
            className="justify-center px-3 py-2 sm:px-4 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Yenile
          </button>
        </div>
      </div>

      {renderControls()}

      {loadError ? (
        <div
          className="rounded-2xl border border-border-subtle bg-surface-1 p-6 text-center text-secondary"
          role="alert"
        >
          <p>Öğrenciler yüklenemedi.</p>
          <button
            className="btn-secondary mt-3"
            onClick={() => setRetryCount((value) => value + 1)}
            type="button"
          >
            Yeniden dene
          </button>
        </div>
      ) : loading ? (
        <p className="p-6 text-center text-secondary" role="status">
          Öğrenciler yükleniyor...
        </p>
      ) : visibleStudents.length === 0 ? (
        renderEmptyState()
      ) : (
        <div id="admin-student-list-pdf" className="space-y-5">
          {favoriteStudents.length > 0 && studentFilter !== 'favorites' && (
            <section className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4">
              <div className="mb-3 flex items-center gap-2 text-amber-900 dark:text-amber-200">
                <Star className="h-4 w-4 fill-current" />
                <h3 className="text-sm font-bold">Favori Öğrenciler</h3>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteStudents.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => onViewProfile(student)}
                    className="min-w-0 rounded-xl border border-amber-400/20 bg-surface-1/90 dark:bg-slate-950/40 px-3 py-2 text-left transition-colors hover:bg-surface-2 dark:hover:bg-slate-900/70"
                  >
                    <p className="truncate text-sm font-semibold text-primary dark:text-white">
                      {student.name || 'İsimsiz'}
                    </p>
                    <p className="truncate text-xs text-amber-800 dark:text-amber-100/70">
                      {student.grade
                        ? gradeLabel(student.grade)
                        : 'Belirtilmemiş'}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="space-y-4">
            {visibleStudents.map((user, index) =>
              renderStudentCard(user, index),
            )}
          </div>
        </div>
      )}
      {!loadError && !loading && totalStudents > pageSize && (
        <nav
          aria-label="Öğrenci sayfaları"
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
            {page + 1} / {Math.ceil(totalStudents / pageSize)}
          </span>
          <button
            className="btn-secondary"
            disabled={(page + 1) * pageSize >= totalStudents}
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
