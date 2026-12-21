'use client';

import { useState, useEffect, startTransition } from 'react';
import { SitePageNavigation } from '@/components/SitePageNavigation';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Presentation,
  Smartphone,
  PlusCircle,
  History,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  School,
} from 'lucide-react';
import type { ExitTicketSession } from '../types';
import {
  getSavedSessions,
  createExitTicketSession,
  createCloudExitTicketSession,
} from '../lib/exitTicketStorage';
import { EXIT_TICKET_TEMPLATES } from '../lib/exitTicketTemplates';
import dynamic from 'next/dynamic';

import { ExitTicketStudentPad } from '../components/ExitTicketStudentPad';
import { ExitTicketCreateModal } from '../components/ExitTicketCreateModal';

const ExitTicketTeacherPresenter = dynamic(() =>
  import('../components/ExitTicketTeacherPresenter').then(
    (module) => module.ExitTicketTeacherPresenter,
  ),
);

export function ExitTicketPageContainer() {
  const searchParams = useSearchParams();
  const initialPin = searchParams.get('pin') || '';
  const initialRole = searchParams.get('role');

  const [activeTab, setActiveTab] = useState<'student' | 'teacher'>(
    initialRole === 'teacher' ? 'teacher' : initialPin ? 'student' : 'student',
  );

  const [currentSession, setCurrentSession] =
    useState<ExitTicketSession | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [savedSessions, setSavedSessions] = useState<ExitTicketSession[]>([]);

  useEffect(() => {
    setSavedSessions(getSavedSessions());
  }, []);

  // Hızlı Demo Oturumu Aç (Öğretmenler için tek tık)
  const handleLaunchQuickDemo = async () => {
    const template = EXIT_TICKET_TEMPLATES[0];
    const session = createExitTicketSession(
      template.title,
      template.grade,
      template.questions,
    );
    startTransition(() => setCurrentSession(session));
    setActiveTab('teacher');

    try {
      const cloud = await createCloudExitTicketSession(
        template.title,
        template.grade,
        template.questions,
      );
      if (cloud) {
        startTransition(() => setCurrentSession(cloud));
      }
    } catch {
      // offline fallback
    }
  };

  const handleSelectSavedSession = (session: ExitTicketSession) => {
    startTransition(() => setCurrentSession(session));
    setActiveTab('teacher');
  };

  return (
    <div
      className={`page-surface w-full min-h-[calc(100dvh-80px)] ${
        currentSession
          ? 'pt-[max(1.5rem,calc(env(safe-area-inset-top)+1rem))]'
          : 'pt-[calc(5.25rem+env(safe-area-inset-top))] sm:pt-24'
      } pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.5rem))] px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto flex flex-col gap-8`}
    >
      {/* Tahtaya yansıtılan oturumda menü ekranı daraltmasın */}
      {!currentSession && <SitePageNavigation />}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary transition-colors -mb-4 w-fit"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Ana Sayfaya Dön</span>
      </Link>

      {/* Üst Mod Değiştirici (Öğrenci / Öğretmen Sekmeleri) - Oturum sunulmuyorsa göster */}
      {!currentSession && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-default pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Sınıf İçi Anlık Değerlendirme
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-primary mt-1">
              Ders Sonu Çıkış Bileti (Exit Ticket)
            </h1>
            <p className="text-secondary text-sm mt-1">
              3 soruda sınıfın konuyu ne kadar kavradığını ve kavram
              yanılgılarını canlı görün.
            </p>
          </div>

          <div className="flex w-full sm:w-auto items-center justify-center p-1 sm:p-1.5 rounded-2xl bg-surface-2 border border-default">
            <button
              type="button"
              onClick={() => setActiveTab('student')}
              className={`flex items-center justify-center whitespace-nowrap flex-1 sm:flex-initial gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-sm font-bold transition ${
                activeTab === 'student'
                  ? 'bg-brand-primary shadow-md shadow-brand-primary/20 text-slate-950 dark:text-slate-950'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Öğrenci Girişi</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('teacher')}
              className={`flex items-center justify-center whitespace-nowrap flex-1 sm:flex-initial gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-sm font-bold transition ${
                activeTab === 'teacher'
                  ? 'bg-brand-primary shadow-md shadow-brand-primary/30 text-slate-950 dark:text-slate-950'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              <Presentation className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Öğretmen / Akıllı Tahta</span>
            </button>
          </div>
        </div>
      )}

      {/* 1. ÖĞRETMEN / AKILLI TAHTA GÖRÜNÜMÜ */}
      {activeTab === 'teacher' && (
        <div className="w-full flex flex-col gap-6">
          {currentSession ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentSession(null);
                    setSavedSessions(getSavedSessions());
                  }}
                  className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1.5"
                >
                  ← Oturum Listesine Dön
                </button>
              </div>

              <ExitTicketTeacherPresenter
                session={currentSession}
                onUpdateSession={(updated) => setCurrentSession(updated)}
                onEndSession={() => setSavedSessions(getSavedSessions())}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Sol: Yeni Oturum Başlatma Kartları */}
              <div className="lg:col-span-2 space-y-6">
                <div className="rounded-3xl border border-slate-200 dark:border-white/10 p-6 sm:p-8 relative overflow-hidden shadow-xl bg-surface-1 dark:bg-surface-1">
                  <div className="relative z-10">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-500/10 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-500/30">
                      Sınıf Sunumu Modu
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-3">
                      Akıllı Tahtada Çıkış Bileti Başlatın
                    </h2>
                    <p className="text-slate-600 dark:text-slate-300 text-sm mt-2 max-w-lg leading-relaxed">
                      Öğrencileriniz üye olmadan, sadece ekranda görecekleri 6
                      haneli kod ile telefon veya tabletlerinden bağlanır.
                      Seçilen şıklar ve kavram yanılgıları tahtada anlık olarak
                      analiz edilir.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-6">
                      <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-5 py-3 rounded-xl font-bold transition flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-btn-3d-green active:translate-y-1 active:shadow-none"
                      >
                        <PlusCircle className="w-5 h-5" />
                        <span>Şablonla Yeni Oturum Aç</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleLaunchQuickDemo}
                        className="px-5 py-3 rounded-xl font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-white/10 dark:hover:bg-white/15 dark:text-white transition flex items-center gap-2 border border-slate-200 dark:border-transparent"
                      >
                        <Sparkles className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                        <span>Hızlı Demo (Kesirler)</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Pedagojik Özellikler Listesi */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-sm shadow-xs">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold mb-2">
                      1
                    </div>
                    <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm">
                      10 Saniyede Katılım
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Kayıt yok, şifre yok. 6 haneli PIN ile her cihazdan
                      doğrudan bağlantı.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-sm shadow-xs">
                    <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold mb-2">
                      2
                    </div>
                    <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm">
                      Canlı Dağılım
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Tüm sınıfın A, B, C, D dağılımını yüzde ve adet olarak
                      tahtada gösterin.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-sm shadow-xs">
                    <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold mb-2">
                      3
                    </div>
                    <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm">
                      Yanılgı Teşhisi
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      Öğrenci neden B şıkkına gitti? Çeldiriciye özel pedagojik
                      uyarı anında devrede.
                    </p>
                  </div>
                </div>
              </div>

              {/* Sağ: Kayıtlı & Geçmiş Oturumlar */}
              <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 p-5 backdrop-blur-xl flex flex-col shadow-lg">
                <div className="flex items-center gap-2 mb-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <History className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span>Son Oturumlarınız</span>
                </div>

                {savedSessions.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500 text-xs">
                    <School className="w-8 h-8 mb-2 opacity-40" />
                    Henüz kayıtlı bir oturumunuz yok. Yukarıdan bir oturum
                    başlatabilirsiniz.
                  </div>
                ) : (
                  <div className="space-y-3 overflow-y-auto max-h-[380px]">
                    {savedSessions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectSavedSession(s)}
                        className="w-full text-left p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-white/5 hover:border-violet-500/40 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition flex items-center justify-between group"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-amber-700 dark:text-amber-400 font-bold text-xs bg-amber-500/10 px-1.5 py-0.5 rounded">
                              {s.code}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {s.responses.length} Cevap
                            </span>
                          </div>
                          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white mt-1 group-hover:text-violet-600 dark:group-hover:text-violet-300 transition line-clamp-1">
                            {s.title}
                          </h3>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. ÖĞRENCİ PAD GÖRÜNÜMÜ */}
      {activeTab === 'student' && (
        <div className="w-full flex justify-center py-4">
          <ExitTicketStudentPad initialCode={initialPin} />
        </div>
      )}

      {/* Yeni Oturum Oluşturma Modal */}
      <ExitTicketCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSessionCreated={(session) => {
          startTransition(() => setCurrentSession(session));
          setSavedSessions(getSavedSessions());
          setActiveTab('teacher');
        }}
      />
    </div>
  );
}
