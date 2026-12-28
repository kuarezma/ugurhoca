'use client';

import { useState } from 'react';
import { SafeLink as Link } from '@/components/SafeLink';
import {
  Sparkles,
  GraduationCap,
  Gamepad2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Box,
} from 'lucide-react';
import { GUEST_QUESTIONS } from '../data/guestQuestions';
import { ONLINE_MOCK_EXAMS } from '../data/onlineMockExams';
import { GuestQuestionCard } from './GuestQuestionCard';
import { GuestSpeedMathDuel } from './GuestSpeedMathDuel';

export function GuestTrialLobby() {
  const [selectedGrade, setSelectedGrade] = useState<number>(5);

  const currentQuestions = GUEST_QUESTIONS[selectedGrade] || [];
  const currentMockExam = ONLINE_MOCK_EXAMS[selectedGrade];

  return (
    <div className="space-y-10">
      {/* Başlık ve Karşılama Kartı */}
      <section className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-bg border border-accent-fg/20 text-accent-fg text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Üye Olmadan Deneme Salonu</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-primary tracking-tight font-display">
          Uğur Hoca Matematik Dünyasını Keşfet
        </h1>
        <p className="text-sm sm:text-base text-secondary leading-relaxed">
          Giriş yapmadan sınıf düzeyini seç, MEB Türkiye Yüzyılı Maarif Modeli
          ve Ortak Yazılı uyumlu özgün soruları anında çöz. Adım adım çözümleri
          ve puanlama anahtarlarını incele!
        </p>
      </section>

      {/* Sınıf Seçici Tablar */}
      <section className="space-y-6">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2">
          {[5, 6, 7, 8].map((grade) => {
            const isSelected = selectedGrade === grade;
            return (
              <button
                key={grade}
                type="button"
                onClick={() => setSelectedGrade(grade)}
                aria-pressed={isSelected}
                className={`justify-center whitespace-nowrap px-3 sm:px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all shadow-xs flex items-center gap-2 ${
                  isSelected
                    ? 'bg-accent-bg text-accent-fg border border-accent-fg'
                    : 'bg-surface-1 hover:bg-surface-2 text-secondary border border-border-default'
                }`}
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>{grade}. Sınıf Örnekleri</span>
              </button>
            );
          })}
        </div>

        {/* Seçili Sınıfın 1. Dönem Genel Online Denemesi */}
        {currentMockExam && (
          <div className="rounded-3xl border border-border-default bg-surface-1 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-bg text-accent-fg text-xs font-bold">
                <Box className="w-3.5 h-3.5" />
                <span>3B Sahneli Yeni Online Deneme</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-primary font-display leading-snug">
                {currentMockExam.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-secondary">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent-fg" />
                  {currentMockExam.questionCount} özgün soru
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-accent-fg" />
                  {currentMockExam.timeLimitMinutes} dakika
                </span>
                <span>{currentMockExam.visualSummary}</span>
              </div>
            </div>
            <Link
              href={`/test-coz/${currentMockExam.quizId}`}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-action-primary-bg px-5 py-3 text-sm font-bold text-action-primary-fg hover:bg-action-primary-hover transition shadow-sm"
            >
              <span>Denemeye Başla</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Sorular Listesi */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs font-bold text-tertiary px-1">
            <h2>{selectedGrade}. SINIF MEB KAZANIMLI 3 ÖZEL ÖRNEK</h2>
            <span>2 Çoktan Seçmeli + 1 MEB Ortak Yazılı Tipi</span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {currentQuestions.map((q, idx) => (
              <GuestQuestionCard key={q.id} question={q} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Hızlı Zihin Matematiği Mini Oyunu */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-bold text-sm px-1">
          <Gamepad2 className="w-4 h-4 text-accent-fg" />
          <h2>Etkileşimli Zihin Matematiği Laboratuvarı</h2>
        </div>
        <GuestSpeedMathDuel />
      </section>

      {/* Sıcak Kağıt (Warm Paper) Samimi Çağrı Kartı */}
      <section
        aria-label="Ücretsiz platform çağrısı"
        className="p-8 sm:p-10 rounded-3xl bg-surface-1 border border-border-default shadow-md text-center space-y-6 relative overflow-hidden"
      >
        <div className="max-w-xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tone-success-bg border border-tone-success-border text-tone-success-fg text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Tamamen Ücretsiz Matematik Platformu</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-primary tracking-tight">
            Tüm Testlere, Canlı Derslere ve Oyunlara Katıl
          </h2>
          <p className="text-xs sm:text-sm text-secondary leading-relaxed">
            Yaprak testler, tam deneme sınavları, takma adlı oyun liderlik
            tablosu ve kişisel çalışma takibi için hemen bir hesap oluştur.
            Hiçbir gizli ücret yok, tamamen ücretsiz öğrenci dostu deneyim.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-secondary pt-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-accent-fg" />
              Öğrenci gizliliği korumalı
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-accent-fg" />
              Rumuzlu oyun tablosu
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-accent-fg" />
              Sınırsız soru çözümü
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/kayit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-action-primary-bg text-action-primary-fg font-bold text-sm shadow-md hover:bg-action-primary-hover transition"
          >
            <span>Hemen Ücretsiz Kayıt Ol</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/giris"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-surface-2 border border-border-default text-primary font-bold text-sm hover:bg-surface-3 transition"
          >
            <span>Zaten Hesabım Var</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
