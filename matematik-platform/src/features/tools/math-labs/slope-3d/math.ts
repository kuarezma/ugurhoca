export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export type SlopeFraction = {
  num: number;
  den: number;
  decimal: number;
  percent: number;
  angleDeg: number;
  text: string;
  signLabel: 'Pozitif Eğim (Yükselen)' | 'Negatif Eğim (Alçalan)' | 'Sıfır Eğim (Yatay)';
};

export function computeSlope(rise: number, run: number): SlopeFraction {
  const safeRun = run === 0 ? 1 : run;
  const g = gcd(rise, safeRun);
  let num = Math.round(rise) / g;
  let den = Math.round(safeRun) / g;
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const decimal = num / den;
  const percent = Math.round(decimal * 1000) / 10;
  const angleDeg = Math.round(((Math.atan(decimal) * 180) / Math.PI) * 10) / 10;
  const text = num === 0 ? '0' : den === 1 ? String(num) : `${num}/${den}`;
  const signLabel =
    num > 0
      ? 'Pozitif Eğim (Yükselen)'
      : num < 0
        ? 'Negatif Eğim (Alçalan)'
        : 'Sıfır Eğim (Yatay)';
  return { num, den, decimal, percent, angleDeg, text, signLabel };
}

export function formatLinearEquation(rise: number, run: number, intercept: number): string {
  const sl = computeSlope(rise, run);
  const b = Math.round(intercept);
  if (sl.num === 0) return `y = ${b}`;
  const mPart =
    sl.den === 1
      ? sl.num === 1
        ? 'x'
        : sl.num === -1
          ? '−x'
          : `${sl.num}x`
      : `(${sl.num}/${sl.den})x`;
  if (b === 0) return `y = ${mPart}`;
  return `y = ${mPart} ${b > 0 ? '+' : '−'} ${Math.abs(b)}`;
}

export type SlopeQuizQuestion = {
  seed: number;
  rise: number;
  run: number;
  intercept: number;
  hideEquationBeforeAnswer: boolean;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSlopeQuestion(seed: number): SlopeQuizQuestion {
  const rand = mulberry32(seed);
  const pick = <T,>(arr: readonly T[]): T =>
    arr[Math.floor(rand() * arr.length)];

  const rise = pick([1, 2, 3, 4, 5, 6]);
  const run = pick([2, 3, 4, 5, 6, 8]);
  const intercept = pick([-2, -1, 0, 1, 2]);
  const sl = computeSlope(rise, run);
  const inv = computeSlope(run, rise);
  const neg = computeSlope(-rise, run);
  const plus1 = computeSlope(rise + 1, run);
  const plus2 = computeSlope(rise, run + 2);

  const mode = Math.floor(rand() * 2);
  let prompt = '';
  let explanation = '';
  if (mode === 0) {
    prompt = `Dikey uzunluğu ${rise} m ve yatay uzunluğu ${run} m olan 3B rampanın eğimi aşağıdakilerden hangisidir?`;
    explanation = `Eğim (m) = Dikey / Yatay = ${rise}/${run} = ${sl.text} (%${sl.percent}).`;
  } else {
    const eq = formatLinearEquation(rise, run, intercept);
    prompt = `Grafiği çizilen ${eq} doğrusunun eğimi (m) kaçtır?`;
    explanation = `y = mx + n biçimindeki doğruda x'in katsayısı eğimdir: m = ${sl.text}.`;
  }

  const rawOptions = [sl.text, inv.text, neg.text, plus1.text, plus2.text, `${rise + run}/${run}`];
  const unique: string[] = [];
  for (const cand of rawOptions) {
    if (!unique.includes(cand)) unique.push(cand);
    if (unique.length === 4) break;
  }

  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }

  return {
    seed,
    rise,
    run,
    intercept,
    hideEquationBeforeAnswer: mode === 0,
    prompt,
    options: unique,
    correctIndex: unique.indexOf(sl.text),
    explanation,
  };
}
