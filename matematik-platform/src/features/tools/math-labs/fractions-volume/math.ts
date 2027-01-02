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

export function lcm(a: number, b: number): number {
  const safeA = Math.max(1, Math.abs(Math.round(a)));
  const safeB = Math.max(1, Math.abs(Math.round(b)));
  return (safeA / gcd(safeA, safeB)) * safeB;
}

export type FractionInfo = {
  num: number;
  den: number;
  simpleNum: number;
  simpleDen: number;
  decimal: number;
  percent: number;
};

export function analyzeFraction(num: number, den: number): FractionInfo {
  const safeDen = Math.max(1, Math.round(den));
  const safeNum = Math.max(0, Math.min(safeDen, Math.round(num)));
  const g = gcd(safeNum, safeDen);
  const decimal = safeNum / safeDen;
  return {
    num: safeNum,
    den: safeDen,
    simpleNum: safeNum / g,
    simpleDen: safeDen / g,
    decimal,
    percent: Math.round(decimal * 1000) / 10,
  };
}

export function compareFractions(
  n1: number,
  d1: number,
  n2: number,
  d2: number,
): {
  symbol: '<' | '=' | '>';
  commonDen: number;
  scaled1: number;
  scaled2: number;
  explanation: string;
} {
  const f1 = analyzeFraction(n1, d1);
  const f2 = analyzeFraction(n2, d2);
  const commonDen = lcm(f1.den, f2.den);
  const scaled1 = f1.num * (commonDen / f1.den);
  const scaled2 = f2.num * (commonDen / f2.den);
  const symbol: '<' | '=' | '>' =
    scaled1 < scaled2 ? '<' : scaled1 > scaled2 ? '>' : '=';
  const explanation =
    symbol === '='
      ? `Paydalar ${commonDen} değerinde eşitlendiğinde ikisi de ${scaled1}/${commonDen} olduğundan bu kesirler DENKTİR.`
      : `Paydalar ${commonDen} değerinde eşitlenir: ${f1.num}/${f1.den} = ${scaled1}/${commonDen} ve ${f2.num}/${f2.den} = ${scaled2}/${commonDen}. Bu nedenle ${f1.num}/${f1.den} ${symbol} ${f2.num}/${f2.den}.`;
  return { symbol, commonDen, scaled1, scaled2, explanation };
}

export type PrismMetrics = {
  a: number;
  b: number;
  c: number;
  baseArea: number;
  volume: number;
  surfaceArea: number;
};

export function computePrismMetrics(a: number, b: number, c: number): PrismMetrics {
  const sa = Math.max(1, Math.min(8, Math.round(a)));
  const sb = Math.max(1, Math.min(8, Math.round(b)));
  const sc = Math.max(1, Math.min(8, Math.round(c)));
  return {
    a: sa,
    b: sb,
    c: sc,
    baseArea: sa * sb,
    volume: sa * sb * sc,
    surfaceArea: 2 * (sa * sb + sa * sc + sb * sc),
  };
}
