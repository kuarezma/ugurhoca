export type ExperimentMode = 'die' | 'bag';

export type OutcomeBucket = {
  id: string;
  label: string;
  color: string;
  weight: number;
};

export const DIE_BUCKETS: OutcomeBucket[] = [
  { id: '1', label: '1', color: '#0ea5e9', weight: 1 },
  { id: '2', label: '2', color: '#10b981', weight: 1 },
  { id: '3', label: '3', color: '#f59e0b', weight: 1 },
  { id: '4', label: '4', color: '#8b5cf6', weight: 1 },
  { id: '5', label: '5', color: '#f43f5e', weight: 1 },
  { id: '6', label: '6', color: '#06b6d4', weight: 1 },
];

export type BagConfig = {
  red: number;
  blue: number;
  green: number;
  amber: number;
};

export function bagToBuckets(cfg: BagConfig): OutcomeBucket[] {
  return [
    { id: 'red', label: 'Kırmızı', color: '#e11d48', weight: Math.max(0, cfg.red) },
    { id: 'blue', label: 'Mavi', color: '#0284c7', weight: Math.max(0, cfg.blue) },
    { id: 'green', label: 'Yeşil', color: '#059669', weight: Math.max(0, cfg.green) },
    { id: 'amber', label: 'Sarı', color: '#d97706', weight: Math.max(0, cfg.amber) },
  ].filter((b) => b.weight > 0);
}

export function runBatchTrials(
  buckets: OutcomeBucket[],
  trials: number,
  rng: () => number = Math.random,
): { counts: Record<string, number>; lastId: string } {
  const counts: Record<string, number> = {};
  buckets.forEach((b) => {
    counts[b.id] = 0;
  });
  const totalWeight = buckets.reduce((s, b) => s + b.weight, 0);
  if (totalWeight <= 0 || buckets.length === 0) {
    return { counts, lastId: '' };
  }
  let lastId = buckets[0].id;
  for (let t = 0; t < trials; t++) {
    let r = rng() * totalWeight;
    for (const b of buckets) {
      r -= b.weight;
      if (r <= 0) {
        counts[b.id] = (counts[b.id] || 0) + 1;
        lastId = b.id;
        break;
      }
    }
  }
  return { counts, lastId };
}

export function computeTheoreticalPct(
  buckets: OutcomeBucket[],
  id: string,
): number {
  const total = buckets.reduce((s, b) => s + b.weight, 0);
  if (total <= 0) return 0;
  const found = buckets.find((b) => b.id === id);
  return found ? (found.weight / total) * 100 : 0;
}

export type ProbQuizQuestion = {
  seed: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function frac(n: number, d: number): string {
  const g = gcd(n, d);
  return `${n / g}/${d / g}`;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateProbabilityQuestion(seed: number): ProbQuizQuestion {
  const mixed = (Math.imul(seed ^ 0x9e3779b9, 2654435761) >>> 0) || 1;
  const rand = mulberry32(mixed);
  const pick = <T,>(arr: readonly T[]): T =>
    arr[Math.floor(rand() * arr.length)];

  const r = pick([2, 3, 4, 5, 6, 7]);
  const b = pick([2, 3, 4, 5, 6, 7, 8]);
  const g = pick([1, 2, 3, 4, 5]);
  const total = r + b + g;

  const askNot = rand() > 0.5;
  const fav = askNot ? total - r : r;
  const ans = frac(fav, total);
  const prompt = askNot
    ? `İçinde ${r} kırmızı, ${b} mavi ve ${g} yeşil özdeş top bulunan bir torbadan rastgele çekilen bir topun kırmızı OLMAMA olasılığı kaçtır?`
    : `İçinde ${r} kırmızı, ${b} mavi ve ${g} yeşil özdeş top bulunan bir torbadan rastgele çekilen bir topun kırmızı olma olasılığı kaçtır?`;

  const explanation = askNot
    ? `Toplam top sayısı ${r} + ${b} + ${g} = ${total}. Kırmızı olmayan ${b} + ${g} = ${fav} top vardır. Olasılık = ${fav}/${total} = ${ans}.`
    : `Toplam top sayısı ${r} + ${b} + ${g} = ${total}. Kırmızı top sayısı ${r} olduğundan olasılık = ${r}/${total} = ${ans}.`;

  const candidates = [
    ans,
    frac(r, total),
    frac(b, total),
    frac(g, total),
    frac(Math.max(1, fav - 1), total),
    frac(Math.min(total - 1, fav + 1), total),
    frac(fav, total + 1),
  ];
  const unique: string[] = [];
  for (const c of candidates) {
    if (!unique.includes(c)) unique.push(c);
    if (unique.length === 4) break;
  }
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }

  return {
    seed,
    prompt,
    options: unique,
    correctIndex: unique.indexOf(ans),
    explanation,
  };
}
