'use client';

import { SafeLink as Link } from '@/components/SafeLink';
import {
  Compass,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  Triangle,
  Layers,
  GraduationCap,
  School,
  Shield,
  Box,
  Move,
  PieChart,
  Dices,
} from 'lucide-react';
import { SITE_URL } from '@/lib/site-metadata';
import { LGS_CALCULATOR_TITLE, LGS_EXAM_SEASON } from '../lgs-content';

export const PUBLIC_TOOLS = [
  {
    id: 'lgs',
    title: LGS_CALCULATOR_TITLE,
    description:
      'Netlerine ve ders ağırlıklarına göre tahmini LGS puanını ve yüzdelik dilimini hesapla.',
    href: '/araclar/lgs-puan-hesaplama',
    icon: School,
    gradient: 'from-cyan-500 to-blue-600',
    tag: `LGS ${LGS_EXAM_SEASON}`,
    badgeColor:
      'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/30',
  },
  {
    id: 'yks',
    title: '2026/2027 ÖSYM YKS (TYT-AYT) Puan & Sıralama Hesaplayıcı',
    description:
      'TYT, Sayısal, Eşit Ağırlık ve Sözel puanlarını OBP diploma notuyla birlikte hesapla, tahmini başarı sıranı öğren.',
    href: '/araclar/yks-puan-hesaplama',
    icon: GraduationCap,
    gradient: 'from-purple-500 to-indigo-600',
    tag: 'YKS (TYT / AYT)',
    badgeColor:
      'bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-500/30',
  },
  {
    id: 'ebob-ekok',
    title: 'Adım Adım EBOB - EKOK & Asal Çarpan Hesaplayıcı',
    description:
      'İki doğal sayının bölen listesi algoritmasını adım adım gör. Ortak bölenler, en küçük ortak kat ve aralarında asallık analizi.',
    href: '/araclar/ebob-ekok-hesaplayici',
    icon: Layers,
    gradient: 'from-emerald-500 to-teal-600',
    tag: '8. Sınıf & TYT',
    badgeColor:
      'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
  },
  {
    id: 'pisagor',
    title: 'Dik Üçgen Pisagor Bağıntısı & Hipotenüs Hesaplayıcı',
    description:
      'Dik kenarları gir, hipotenüsü ve kareler toplamı adımlarını anında gör. 3-4-5, 5-12-13 gibi özel üçgen dedektörü.',
    href: '/araclar/pisagor-hesaplayici',
    icon: Triangle,
    gradient: 'from-amber-500 to-orange-600',
    tag: 'Geometri',
    badgeColor:
      'bg-amber-500/15 text-amber-900 dark:text-amber-300 border-amber-500/30',
  },
  {
    id: 'geometri-3d',
    title: '3B Geometri Laboratuvarı · Küp, Prizma, Silindir ve Koni',
    description:
      'Kâğıttan kalkan 3B küp, prizma, silindir ve koni açınımları, eş küp görünümleri, boyalı bloklar, yerel QR baskı ve sesli tahta anlatımı.',
    href: '/araclar/3b-geometri-laboratuvari',
    icon: Box,
    gradient: 'from-rose-500 to-red-600',
    tag: '5–8. Sınıf · 3B',
    badgeColor:
      'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30',
  },
  {
    id: 'donusum-geometrisi',
    title: 'Dönüşüm Geometrisi Laboratuvarı · Öteleme, Yansıma ve Dönme',
    description:
      'Koordinat düzleminde öteleme, x/y eksenine göre yansıma ve orijin etrafında dönme hareketlerini canlı canlandır, LGS alıştırmaları çöz.',
    href: '/araclar/donusum-geometrisi',
    icon: Move,
    gradient: 'from-sky-500 to-indigo-600',
    tag: '8. Sınıf & LGS',
    badgeColor:
      'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30',
  },
  {
    id: 'egim-3d',
    title: '3B Eğim ve Doğrusal İlişkiler Laboratuvarı · y = mx + n',
    description:
      'Etkileşimli 3B rampa ve merdiven modeliyle dikey/yatay oranını anlık değiştir, y = mx + n grafiğiyle eşzamanlı incele.',
    href: '/araclar/egim-ve-dogrusal-iliskiler',
    icon: TrendingUp,
    gradient: 'from-amber-500 to-rose-600',
    tag: '8. Sınıf · 3B',
    badgeColor:
      'bg-amber-500/15 text-amber-900 dark:text-amber-300 border-amber-500/30',
  },
  {
    id: 'kesir-hacim',
    title: 'Kesir, Alan ve 3B Birim Küp Hacim Masası',
    description:
      'Kesir şeritleri ve daire dilimleriyle payda eşitlemeyi görselleştir; 3B birim küpleri katmanlarına ayırarak hacim ve yüzey alanını keşfet.',
    href: '/araclar/kesir-alan-hacim-masasi',
    icon: PieChart,
    gradient: 'from-emerald-500 to-cyan-600',
    tag: '5–6. Sınıf · 3B',
    badgeColor:
      'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
  },
  {
    id: 'olasilik-3d',
    title: '3B Olasılık ve Veri Deney Simülatörü',
    description:
      '3B zar atışı ve renkli top torbası ile 1000 deney yap; deneysel olasılığın teorik olasılığa yakınsamasını canlı grafikte izle.',
    href: '/araclar/olasilik-ve-veri-simulatoru',
    icon: Dices,
    gradient: 'from-indigo-500 to-purple-600',
    tag: '7–8. Sınıf · 3B',
    badgeColor:
      'bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-500/30',
  },
];

export function ToolsHubContainer() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Uğur Hoca Matematik ve Sınav Araçları',
    description:
      'Ücretsiz LGS, YKS ve matematik hesaplama araçları koleksiyonu',
    url: `${SITE_URL}/araclar`,
    numberOfItems: PUBLIC_TOOLS.length,
    itemListElement: PUBLIC_TOOLS.map((tool, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: tool.title,
      url: `${SITE_URL}${tool.href}`,
    })),
  };

  return (
    <main className="page-surface min-h-screen gradient-bg px-4 pb-[max(4rem,calc(env(safe-area-inset-bottom)+2rem))] pt-[calc(5.25rem+env(safe-area-inset-top))] sm:px-6 sm:pt-24 relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold transition-colors text-secondary hover:text-primary rounded-full border border-subtle bg-surface-1/80 backdrop-blur-md px-3.5 py-1.5 shadow-xs"
          >
            <ArrowLeft className="h-4 w-4" />
            Ana Sayfa
          </Link>
        </div>

        {/* Header Hero */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-950/40 px-4 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 shadow-xs mb-4 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>%100 Ücretsiz · Reklamsız · Kayıt Gerektirmez</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-primary font-display">
            İnteraktif Matematik & Sınav Araçları
          </h1>

          <p className="mt-4 text-base sm:text-lg text-secondary leading-relaxed">
            LGS ve YKS hazırlığında ihtiyacın olan en güncel puan
            hesaplayıcılar, adım adım matematik çözücüleri ve görsel
            simülatörler tek çatı altında.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-secondary">
            <div className="flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Verileriniz Kaydedilmez</span>
            </div>
            <span className="hidden sm:inline" aria-hidden="true">
              •
            </span>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span>Tahmini puan ve sıralamalar</span>
            </div>
          </div>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PUBLIC_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.id}
                href={tool.href}
                className="group relative flex flex-col justify-between rounded-3xl border border-sky-200/80 dark:border-sky-400/20 bg-surface-1/80 backdrop-blur-2xl p-6 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_16px_36px_-12px_rgba(14,165,233,0.14)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_45px_-15px_rgba(2,6,23,0.65)] hover:border-sky-400/80 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >
                {/* Top accent gradient line */}
                <div
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tool.gradient}`}
                />

                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} text-white dark:text-white shadow-lg group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md ${tool.badgeColor}`}
                    >
                      {tool.tag}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-primary group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {tool.title}
                  </h2>

                  <p className="mt-2 text-sm text-secondary leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 text-sm font-bold text-accent-fg group-hover:text-primary pt-4 border-t border-subtle">
                  <span>Hesaplamaya Başla</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom Platform Invitation Banner */}
        <div className="mt-12 rounded-3xl border border-sky-200/75 dark:border-sky-400/20 bg-surface-1/80 backdrop-blur-2xl p-6 sm:p-8 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_45px_-15px_rgba(14,165,233,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_20px_50px_-15px_rgba(2,6,23,0.65)] relative overflow-hidden">
          {/* Üst Prizmatik Işık Kırılım Çizgisi */}
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400" />
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 pointer-events-none" />
          <div className="flex justify-center mb-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shadow-xs">
              <Compass className="h-6 w-6" />
            </div>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-primary font-display">
            Matematik netlerini artırmak için eksiklerini keşfet
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-secondary max-w-xl mx-auto">
            Uğur Hoca Matematik Platformu'nda ücretsiz yaprak testler, aralıklı
            tekrar formül kartları ve canlı dersler seni bekliyor.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/testler"
              className="rounded-2xl px-5 py-2.5 text-xs sm:text-sm font-bold transition bg-gradient-to-r from-emerald-700 to-teal-800 hover:opacity-95 text-[var(--on-brand)] dark:from-emerald-400 dark:to-teal-400 dark:text-slate-950 shadow-md shadow-emerald-500/20 hover:-translate-y-0.5 active:translate-y-0.5"
            >
              Ücretsiz Test Çöz
            </Link>
            <Link
              href="/programlar"
              className="rounded-2xl border border-default bg-surface-2/80 px-5 py-2.5 text-xs sm:text-sm font-bold text-primary transition hover:bg-surface-3 hover:-translate-y-0.5"
            >
              LGS & YKS Tercih Sihirbazı
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
export default ToolsHubContainer;
