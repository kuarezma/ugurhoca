'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { SafeLink as Link } from '@/components/SafeLink';
import { ArrowLeft, Box, PieChart, Sparkles } from 'lucide-react';
import {
  analyzeFraction,
  compareFractions,
  computePrismMetrics,
} from './math';

const CubeVolume3DStage = dynamic(
  () =>
    import('./CubeVolume3DStage').then((m) => ({
      default: m.CubeVolume3DStage,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[310px] sm:h-[360px] w-full items-center justify-center rounded-2xl border border-border-subtle bg-surface-2 text-xs font-bold text-secondary">
        3B Birim Küp Sahnesi Yükleniyor...
      </div>
    ),
  },
);

function FractionPie({
  num,
  den,
  fill,
}: {
  num: number;
  den: number;
  fill: string;
}) {
  const slices = Array.from({ length: den }, (_, i) => {
    const startAngle = (i / den) * Math.PI * 2 - Math.PI / 2;
    const endAngle = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
    const r = 44;
    const cx = 50;
    const cy = 50;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const d =
      den === 1
        ? ''
        : `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    return { d, active: i < num };
  });

  return (
    <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0" aria-hidden="true">
      {den === 1 ? (
        <circle
          cx="50"
          cy="50"
          r="44"
          fill={num >= 1 ? fill : '#f1f5f9'}
          stroke="#334155"
          strokeWidth="1.5"
        />
      ) : (
        slices.map((sl, idx) => (
          <path
            key={idx}
            d={sl.d}
            fill={sl.active ? fill : '#f1f5f9'}
            stroke="#334155"
            strokeWidth="1.4"
          />
        ))
      )}
    </svg>
  );
}

export function FractionsVolumeLabClient() {
  const [tab, setTab] = useState<'fractions' | 'volume'>('fractions');

  // Kesir durumu
  const [n1, setN1] = useState(3);
  const [d1, setD1] = useState(4);
  const [n2, setN2] = useState(5);
  const [d2, setD2] = useState(8);

  // 3B Hacim durumu
  const [dimA, setDimA] = useState(4);
  const [dimB, setDimB] = useState(3);
  const [dimC, setDimC] = useState(3);
  const [explode, setExplode] = useState(0);

  const f1 = useMemo(() => analyzeFraction(n1, d1), [n1, d1]);
  const f2 = useMemo(() => analyzeFraction(n2, d2), [n2, d2]);
  const cmp = useMemo(() => compareFractions(n1, d1, n2, d2), [n1, d1, n2, d2]);
  const prism = useMemo(
    () => computePrismMetrics(dimA, dimB, dimC),
    [dimA, dimB, dimC],
  );

  return (
    <main className="page-surface min-h-screen gradient-bg px-4 pb-24 pt-[calc(5.25rem+env(safe-area-inset-top))] sm:px-6 sm:pt-24">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/araclar"
            className="inline-flex items-center gap-2 rounded-full border border-border-default bg-surface-1 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-secondary hover:text-primary transition"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Araçlar
          </Link>

          <div className="flex rounded-2xl border border-border-subtle bg-surface-1 p-1">
            <button
              type="button"
              onClick={() => setTab('fractions')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-extrabold transition ${
                tab === 'fractions'
                  ? 'bg-tone-info-bg text-tone-info-fg'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
              Kesir & Denk Kesirler
            </button>
            <button
              type="button"
              onClick={() => setTab('volume')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-extrabold transition ${
                tab === 'volume'
                  ? 'bg-tone-info-bg text-tone-info-fg'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              3B Birim Küp Hacim
            </button>
          </div>
        </div>

        <header className="rounded-3xl border border-border-default bg-surface-1 p-5 sm:p-6 shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-tone-success-border bg-tone-success-bg px-3 py-0.5 text-xs font-bold text-tone-success-fg">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            5–6. Sınıf · Somut Matematik Masası
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-black text-primary">
            Kesir, Alan ve 3B Hacim Masası
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-secondary">
            Kesir şeritleri ve dilimlerini üst üste karşılaştır, payda
            eşitlemeyi görerek öğren; 3B birim küpleri katmanlarına ayırarak
            hacmi ve yüzey alanını keşfet.
          </p>
        </header>

        {tab === 'fractions' ? (
          <div className="space-y-5">
            {/* İki Kesir Kartı */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {[
                {
                  title: '1. Kesir (Mavi)',
                  info: f1,
                  num: n1,
                  den: d1,
                  setNum: setN1,
                  setDen: (v: number) => {
                    setD1(v);
                    if (n1 > v) setN1(v);
                  },
                  color: '#0ea5e9',
                  barClass: 'bg-sky-500',
                  idPrefix: 'f1',
                },
                {
                  title: '2. Kesir (Zümrüt)',
                  info: f2,
                  num: n2,
                  den: d2,
                  setNum: setN2,
                  setDen: (v: number) => {
                    setD2(v);
                    if (n2 > v) setN2(v);
                  },
                  color: '#10b981',
                  barClass: 'bg-emerald-500',
                  idPrefix: 'f2',
                },
              ].map((item) => (
                <section
                  key={item.idPrefix}
                  className="rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-extrabold text-primary">
                        {item.title}
                      </h2>
                      <p className="text-xs font-semibold text-secondary">
                        En sade: {item.info.simpleNum}/{item.info.simpleDen} · %
                        {item.info.percent.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
                      </p>
                    </div>
                    <FractionPie
                      num={item.info.num}
                      den={item.info.den}
                      fill={item.color}
                    />
                  </div>

                  {/* Kesir Şeridi */}
                  <div className="grid gap-1 rounded-xl border border-border-subtle bg-white p-2"
                    style={{ gridTemplateColumns: `repeat(${item.info.den}, minmax(0, 1fr))` }}
                  >
                    {Array.from({ length: item.info.den }, (_, idx) => (
                      <div
                        key={idx}
                        className={`h-8 rounded-md border border-slate-300 transition ${
                          idx < item.info.num ? item.barClass : 'bg-slate-100'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3">
                      <div className="flex justify-between text-xs font-bold text-primary">
                        <label htmlFor={`${item.idPrefix}-num`}>Pay</label>
                        <span>{item.info.num}</span>
                      </div>
                      <input
                        id={`${item.idPrefix}-num`}
                        type="range"
                        min={0}
                        max={item.info.den}
                        value={item.info.num}
                        onChange={(e) => item.setNum(Number(e.target.value))}
                        className="mt-1.5 w-full accent-sky-600"
                      />
                    </div>
                    <div className="rounded-2xl border border-border-subtle bg-surface-2 p-3">
                      <div className="flex justify-between text-xs font-bold text-primary">
                        <label htmlFor={`${item.idPrefix}-den`}>Payda</label>
                        <span>{item.info.den}</span>
                      </div>
                      <input
                        id={`${item.idPrefix}-den`}
                        type="range"
                        min={1}
                        max={12}
                        value={item.info.den}
                        onChange={(e) => item.setDen(Number(e.target.value))}
                        className="mt-1.5 w-full accent-emerald-600"
                      />
                    </div>
                  </div>
                </section>
              ))}
            </div>

            {/* Karşılaştırma Sonucu */}
            <section className="rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xl sm:text-2xl font-black text-primary">
                  <span className="rounded-xl border border-tone-info-border bg-tone-info-bg px-3 py-1 text-tone-info-fg">
                    {f1.num}/{f1.den}
                  </span>
                  <span>{cmp.symbol}</span>
                  <span className="rounded-xl border border-tone-success-border bg-tone-success-bg px-3 py-1 text-tone-success-fg">
                    {f2.num}/{f2.den}
                  </span>
                </div>
                <span className="rounded-full border border-border-default bg-surface-2 px-3 py-1 text-xs font-bold text-secondary">
                  Ortak Payda (EKOK): {cmp.commonDen}
                </span>
              </div>
              <p className="text-sm font-semibold text-secondary">
                {cmp.explanation}
              </p>
            </section>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className="lg:col-span-7 rounded-3xl border border-border-default bg-surface-1 p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-primary">
                  3B Birim Küp Prizması (Sürükleyip Çevir)
                </h2>
                <span className="rounded-full border border-tone-info-border bg-tone-info-bg px-3 py-0.5 text-xs font-bold text-tone-info-fg">
                  {prism.a} × {prism.b} × {prism.c}
                </span>
              </div>

              <CubeVolume3DStage
                a={prism.a}
                b={prism.b}
                c={prism.c}
                explode={explode}
              />

              <div className="rounded-2xl border border-border-subtle bg-surface-2 px-4 py-3">
                <div className="flex justify-between text-xs font-bold text-primary">
                  <label htmlFor="cube-explode">
                    Katmanları Ayır (Her katta {prism.baseArea} birim küp)
                  </label>
                  <span>%{Math.round(explode * 100)}</span>
                </div>
                <input
                  id="cube-explode"
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={explode}
                  onChange={(e) => setExplode(Number(e.target.value))}
                  className="mt-1.5 w-full accent-indigo-600"
                />
              </div>
            </section>

            <section className="lg:col-span-5 rounded-3xl border border-border-default bg-surface-1 p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-extrabold text-primary">
                Ayrıt Uzunlukları ve Ölçümler
              </h2>

              {[
                { id: 'dim-a', label: 'En (a)', val: dimA, set: setDimA },
                { id: 'dim-b', label: 'Boy (b)', val: dimB, set: setDimB },
                { id: 'dim-c', label: 'Yükseklik / Kat Sayısı (c)', val: dimC, set: setDimC },
              ].map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-border-subtle bg-surface-2 p-3.5"
                >
                  <div className="flex justify-between text-xs font-bold text-primary">
                    <label htmlFor={s.id}>{s.label}</label>
                    <span>{s.val} br</span>
                  </div>
                  <input
                    id={s.id}
                    type="range"
                    min={1}
                    max={6}
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="mt-1.5 w-full accent-sky-600"
                  />
                </div>
              ))}

              <div className="grid grid-cols-1 gap-3 pt-1">
                <div className="rounded-2xl border border-tone-info-border bg-tone-info-bg p-4">
                  <div className="text-xs font-bold text-tone-info-fg">
                    Hacim (Toplam Birim Küp Sayısı)
                  </div>
                  <div className="mt-1 text-2xl font-black text-primary">
                    {prism.volume} br³
                  </div>
                  <p className="mt-1 text-xs font-semibold text-secondary">
                    Taban Alanı ({prism.a} × {prism.b} = {prism.baseArea}) ×
                    Yükseklik ({prism.c}) = {prism.volume}
                  </p>
                </div>

                <div className="rounded-2xl border border-tone-success-border bg-tone-success-bg p-4">
                  <div className="text-xs font-bold text-tone-success-fg">
                    Yüzey Alanı
                  </div>
                  <div className="mt-1 text-2xl font-black text-primary">
                    {prism.surfaceArea} br²
                  </div>
                  <p className="mt-1 text-xs font-semibold text-secondary">
                    2 × ({prism.a}·{prism.b} + {prism.a}·{prism.c} + {prism.b}·
                    {prism.c}) = {prism.surfaceArea}
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
export default FractionsVolumeLabClient;
