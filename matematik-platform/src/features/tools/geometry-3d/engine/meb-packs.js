// MEB 5–8. sınıf 3B Geometri Laboratuvarı kademe setleri ve deterministik kağıt üreticisi.
import { make, ORDER, TYPES } from './gen.js';
import { BANK } from './bank.js';

export const DEFAULT_ORG = 'Uğur YAŞAYAN • Matematik Öğretmeni';
export const DEFAULT_TITLE = '3B Geometri Laboratuvarı';

export const MEB_PACKS = [
  {
    id: 'sinif5',
    short: '5. Sınıf',
    title: '5. Sınıf · Küp & Prizma Açınımları',
    subtitle: '11 küp açınımı, eksik yüz tamamlama ve dikdörtgenler/kare prizma açınımları',
    counts: { fold: 4, patch: 3, prism: 3 },
    types: ['fold', 'patch', 'prism'],
    seed: 501,
  },
  {
    id: 'sinif7',
    short: '7. Sınıf',
    title: '7. Sınıf · Görünümler & Boyalı Küpler',
    subtitle: 'Eş küplerin önden, soldan ve üstten görünümleri ile boyalı blok hacim analizi',
    counts: { view: 4, top: 3, paint: 3 },
    types: ['view', 'top', 'paint'],
    seed: 701,
  },
  {
    id: 'sinif8',
    short: '8. Sınıf & LGS',
    title: '8. Sınıf & LGS · Geometrik Cisimler',
    subtitle: 'Silindir, koni, prizma/piramit açınımları, boyalı küpler ve uzamsal akıl yürütme',
    counts: { round: 3, prism: 2, paint: 2, turn: 1, pack: 1, tet: 1 },
    types: ['round', 'prism', 'paint', 'turn', 'pack', 'tet'],
    seed: 801,
  },
  {
    id: 'ileri',
    short: 'İleri (BİLSEM/DYK)',
    title: 'İleri Seviye · Düzlem Kesitleri ve Uzamsal Analiz',
    subtitle: 'Katı ve boşluklu cisim ara kesitleri ile gri blok takibi',
    counts: { sect: 4, hol: 4, grey: 2 },
    types: ['sect', 'hol', 'grey'],
    seed: 901,
  },
  {
    id: 'karma',
    short: 'Karma 13',
    title: 'Karma 3B Geometri · Tüm 13 Kazanım',
    subtitle: 'Her soru tipinden birer örnekle eksiksiz 13 soruluk uzamsal test',
    counts: Object.fromEntries(ORDER.map((t) => [t, 1])),
    types: [...ORDER],
    seed: 1001,
  },
];

export const PACK_MAP = Object.fromEntries(MEB_PACKS.map((p) => [p.id, p]));

export const SEED0 = {
  fold: 21,
  turn: 4,
  patch: 7,
  prism: 11,
  round: 14,
  paint: 19,
  tet: 3,
  sect: 18,
  hol: 9,
  view: 5,
  top: 3,
  pack: BANK.pack[3],
  grey: BANK.grey[2],
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickPaper(counts, seed = 1) {
  const rand = mulberry32(seed);
  const ri = (n) => Math.floor(rand() * n);
  const list = [];
  const p = [];
  for (const t of ORDER) {
    const n = counts[t] || 0;
    if (!n) continue;
    const seen = new Set();
    const seenStems = new Set();
    const sols = new Set();
    for (let i = 0; i < n; i++) {
      let q = null;
      for (let tries = 0; tries < 80; tries++) {
        const s = BANK[t] ? BANK[t][ri(BANK[t].length)] : 1 + ri(1e6);
        if (seen.has(s)) continue;
        const cand = make(t, s);
        if (seenStems.has(cand.stem) && tries < 50) continue;
        if ((t === 'sect' || t === 'hol') && sols.has(cand.sol) && tries < 30) continue;
        q = cand;
        seen.add(s);
        seenStems.add(cand.stem);
        if (cand.sol) sols.add(cand.sol);
        break;
      }
      if (!q) {
        const fallback = BANK[t] ? BANK[t][i % BANK[t].length] : seed * 31 + i + 1;
        q = make(t, fallback);
      }
      list.push({ ...q, no: list.length + 1, typeName: TYPES[t] });
      p.push(ORDER.indexOf(t).toString(36) + q.seed.toString(36));
    }
  }
  return { p: p.join('.'), list };
}

export function makePackList(packId, customSeed) {
  const pack = PACK_MAP[packId] || PACK_MAP.sinif5;
  if (packId === 'karma' && customSeed === undefined) {
    return ORDER.map((t) => make(t, SEED0[t]));
  }
  return pickPaper(pack.counts, customSeed ?? pack.seed).list;
}
