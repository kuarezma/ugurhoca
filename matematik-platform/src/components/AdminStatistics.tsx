'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  FileText,
  StickyNote,
  ClipboardList,
  Calendar,
  TrendingUp,
  Activity,
  Award,
  Download,
  Eye,
} from 'lucide-react';
import { getClientSession } from '@/lib/auth-client';

export interface AdminSiteStats {
  totalUsers: number;
  totalDocuments: number;
  totalNotes: number;
  totalAssignments: number;
  totalDownloads: number;
  totalViews: number;
  usersByGrade: { grade: string; count: number }[];
  recentSignups: number;
  mostActiveDay: string;
}

type SiteStats = AdminSiteStats;

const statsCache = new Map<string, { data: SiteStats; timestamp: number }>();
const CACHE_TTL_MS = 60 * 1000;

export default function AdminStatistics({
  initialStats = null,
}: {
  initialStats?: AdminSiteStats | null;
} = {}) {
  const [stats, setStats] = useState<SiteStats | null>(initialStats);
  const [loading, setLoading] = useState(!initialStats);
  const [loadError, setLoadError] = useState(false);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('all');

  useEffect(() => {
    if (initialStats && !statsCache.has('all')) {
      statsCache.set('all', { data: initialStats, timestamp: Date.now() });
    }
  }, [initialStats]);

  const loadStats = useCallback(async () => {
    if (timeRange === 'all' && initialStats && !statsCache.has('all')) {
      statsCache.set('all', { data: initialStats, timestamp: Date.now() });
      setStats(initialStats);
      setLoading(false);
      return;
    }

    const cached = statsCache.get(timeRange);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      setStats(cached.data);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(false);
    setStats(null);

    try {
      const session = await getClientSession();
      const response = await fetch(
        `/api/admin/site-statistics?range=${timeRange}`,
        {
          credentials: 'same-origin',
          headers: session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : undefined,
        },
      );
      if (!response.ok) throw new Error('İstatistik isteği başarısız.');
      const payload = (await response.json()) as { data: SiteStats };
      if (!payload.data) throw new Error('İstatistik yanıtı boş.');

      statsCache.set(timeRange, { data: payload.data, timestamp: Date.now() });
      setStats(payload.data);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [initialStats, timeRange]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        className="rounded-2xl border border-border-subtle bg-surface-1 p-6 text-center text-secondary"
        role="alert"
      >
        <p>İstatistikler yüklenemedi.</p>
        <button
          className="btn-secondary mt-3"
          onClick={() => void loadStats()}
          type="button"
        >
          Yeniden dene
        </button>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Site İstatistikleri
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Platformun genel durumu
          </p>
        </div>
        <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10">
          {(['week', 'month', 'all'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                timeRange === range
                  ? 'bg-brand-primary shadow-md shadow-brand-primary/25 text-slate-950 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/5'
              }`}
            >
              {range === 'week'
                ? 'Son 7 Gün'
                : range === 'month'
                  ? 'Son 30 Gün'
                  : 'Tüm Zamanlar'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Toplam Kullanıcı"
          value={stats.totalUsers}
          color="from-blue-500 to-cyan-500"
          subtext={`${stats.recentSignups} yeni (${timeRange === 'week' ? '7 gün' : timeRange === 'month' ? '30 gün' : 'tüm zaman'})`}
        />
        <StatCard
          icon={FileText}
          label="Toplam Belge"
          value={stats.totalDocuments}
          color="from-green-500 to-emerald-500"
          subtext={`${stats.totalDownloads} indirme`}
        />
        <StatCard
          icon={StickyNote}
          label="Toplam Not"
          value={stats.totalNotes}
          color="from-purple-500 to-purple-500"
          subtext="öğrenciler tarafından"
        />
        <StatCard
          icon={ClipboardList}
          label="Toplam Ödev"
          value={stats.totalAssignments}
          color="from-orange-500 to-red-500"
          subtext="öğrencilere verildi"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Download}
          label="Toplam İndirme"
          value={stats.totalDownloads}
          color="from-teal-500 to-cyan-500"
          iconColor="text-teal-400"
        />
        <StatCard
          icon={Eye}
          label="Toplam Görüntülenme"
          value={stats.totalViews}
          color="from-indigo-500 to-purple-500"
          iconColor="text-indigo-400"
        />
        <StatCard
          icon={Activity}
          label="Aktif Kullanıcı"
          value={stats.totalUsers}
          color="from-rose-500 to-purple-500"
          iconColor="text-rose-400"
          subtext="kayıtlı"
        />
        <StatCard
          icon={Award}
          label="İçerik Kalitesi"
          value={
            Math.round(
              (stats.totalDownloads / Math.max(stats.totalDocuments, 1)) * 10,
            ) / 10
          }
          color="from-amber-500 to-yellow-500"
          iconColor="text-amber-400"
          subtext="ort. indirme/belge"
          suffix=""
        />
      </div>

      <div className="glass rounded-2xl p-6 border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-900/60">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-ink dark:text-green-400" />
          Sınıflara Göre Dağılım
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-3">
          {stats.usersByGrade.map(({ grade, count }) => (
            <div
              key={grade}
              className="animate-fade-in bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-transparent rounded-xl p-3 text-center hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            >
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {count}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {grade}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <div className="flex items-end gap-1 h-24">
            {stats.usersByGrade.map(({ grade, count }, i) => {
              const maxCount = Math.max(
                ...stats.usersByGrade.map((g) => g.count),
                1,
              );
              const height = (count / maxCount) * 100;
              return (
                <div
                  key={grade}
                  className="flex-1 rounded-t-lg min-h-[8px] transition-[height] duration-500 ease-out hover:brightness-110 bg-brand-primary"
                  style={{
                    height: `${height}%`,
                    transitionDelay: `${i * 50}ms`,
                  }}
                  title={`${grade}: ${count} kullanıcı`}
                />
              );
            })}
          </div>
          <div className="flex gap-1 mt-2">
            {stats.usersByGrade.map(({ grade }) => (
              <div key={grade} className="flex-1 text-center">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate block">
                  {grade.replace('. Sınıf', '')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-6 border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-900/60">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
            Sistem Özeti & Verim
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-white/5">
              <span className="text-slate-600 dark:text-slate-400">
                Kullanıcı Başına İçerik
              </span>
              <span className="text-slate-900 dark:text-white font-semibold">
                {(stats.totalUsers / Math.max(stats.totalDocuments, 1)).toFixed(
                  1,
                )}
              </span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-white/5">
              <span className="text-slate-600 dark:text-slate-400">
                Belge Başına Ort. İndirme
              </span>
              <span className="text-slate-900 dark:text-white font-semibold">
                {Math.round(
                  stats.totalDownloads / Math.max(stats.totalDocuments, 1),
                )}
              </span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-white/5">
              <span className="text-slate-600 dark:text-slate-400">
                Öğrenci Not Ortalaması
              </span>
              <span className="text-slate-900 dark:text-white font-semibold">
                {Math.round(stats.totalNotes / Math.max(stats.totalUsers, 1))}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">
                Etkinlik Oranı
              </span>
              <span className="text-accent-success-ink dark:text-emerald-400 font-bold">
                {(
                  ((stats.totalNotes + stats.totalAssignments) /
                    Math.max(stats.totalUsers, 1)) *
                  100
                ).toFixed(0)}
                %
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  subtext,
  iconColor = 'text-white',
  suffix = '',
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  color: string;
  subtext?: string;
  iconColor?: string;
  suffix?: string;
}) {
  return (
    <div className="glass rounded-2xl p-4 sm:p-5 card-hover animate-fade-up relative overflow-hidden group border border-slate-200/80 dark:border-white/10 hover:border-violet-500/40 dark:hover:border-white/20 transition-all duration-300 bg-white/80 dark:bg-slate-900/60 shadow-sm dark:shadow-md">
      <div className="flex items-center justify-between">
        <div
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg shadow-black/10 dark:shadow-black/20 group-hover:scale-105 transition-transform duration-200`}
        >
          <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${iconColor}`} />
        </div>
      </div>
      <div className="mt-3.5 sm:mt-4">
        <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {value.toLocaleString('tr-TR')}
          {suffix}
        </p>
        <p className="text-slate-600 dark:text-slate-300 font-medium text-xs sm:text-sm mt-1">
          {label}
        </p>
        {subtext && (
          <p className="text-slate-500 dark:text-slate-400 text-[11px] sm:text-xs mt-0.5 truncate">
            {subtext}
          </p>
        )}
      </div>
    </div>
  );
}
