export type Point2D = { x: number; y: number; label: string };

export type TransformKind =
  | 'translate'
  | 'reflect-x'
  | 'reflect-y'
  | 'reflect-origin'
  | 'rotate-90-cw'
  | 'rotate-90-ccw'
  | 'rotate-180';

export type TransformSpec = {
  kind: TransformKind;
  dx: number;
  dy: number;
};

export type ShapePreset = {
  id: string;
  name: string;
  points: Point2D[];
};

export const SHAPE_PRESETS: ShapePreset[] = [
  {
    id: 'tri',
    name: 'Dik Üçgen',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 1, label: 'B' },
      { x: 1, y: 4, label: 'C' },
    ],
  },
  {
    id: 'flag',
    name: 'Bayrak Dörtgeni',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 2, label: 'B' },
      { x: 3, y: 5, label: 'C' },
      { x: 1, y: 4, label: 'D' },
    ],
  },
  {
    id: 'lshape',
    name: 'L-Çokgeni',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 1, label: 'B' },
      { x: 4, y: 2, label: 'C' },
      { x: 2, y: 2, label: 'D' },
      { x: 2, y: 5, label: 'E' },
      { x: 1, y: 5, label: 'F' },
    ],
  },
];

export const TRANSFORM_LABELS: Record<TransformKind, string> = {
  translate: 'Öteleme',
  'reflect-x': 'x-Eksenine Göre Yansıma',
  'reflect-y': 'y-Eksenine Göre Yansıma',
  'reflect-origin': 'Orijine Göre Yansıma',
  'rotate-90-cw': 'Orijin Etrafında 90° Saat Yönünde Dönme',
  'rotate-90-ccw': 'Orijin Etrafında 90° Saat Yönü Tersine Dönme',
  'rotate-180': 'Orijin Etrafında 180° Dönme',
};

export function applyTransformPoint(p: Point2D, spec: TransformSpec): Point2D {
  switch (spec.kind) {
    case 'translate':
      return { x: p.x + spec.dx, y: p.y + spec.dy, label: `${p.label}'` };
    case 'reflect-x':
      return { x: p.x, y: -p.y, label: `${p.label}'` };
    case 'reflect-y':
      return { x: -p.x, y: p.y, label: `${p.label}'` };
    case 'reflect-origin':
    case 'rotate-180':
      return { x: -p.x, y: -p.y, label: `${p.label}'` };
    case 'rotate-90-cw':
      return { x: p.y, y: -p.x, label: `${p.label}'` };
    case 'rotate-90-ccw':
      return { x: -p.y, y: p.x, label: `${p.label}'` };
  }
}

export function interpolatePoint(
  p: Point2D,
  spec: TransformSpec,
  t: number,
): { x: number; y: number; label: string } {
  const clamped = Math.max(0, Math.min(1, t));
  if (
    spec.kind === 'rotate-90-cw' ||
    spec.kind === 'rotate-90-ccw' ||
    spec.kind === 'rotate-180'
  ) {
    const angleDeg =
      spec.kind === 'rotate-90-cw'
        ? -90
        : spec.kind === 'rotate-90-ccw'
          ? 90
          : 180;
    const rad = ((angleDeg * clamped) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return {
      x: p.x * cos - p.y * sin,
      y: p.x * sin + p.y * cos,
      label: clamped >= 0.99 ? `${p.label}'` : p.label,
    };
  }
  const target = applyTransformPoint(p, spec);
  return {
    x: p.x + (target.x - p.x) * clamped,
    y: p.y + (target.y - p.y) * clamped,
    label: clamped >= 0.99 ? `${p.label}'` : p.label,
  };
}

export function describeRule(spec: TransformSpec): string {
  switch (spec.kind) {
    case 'translate': {
      const hPart =
        spec.dx === 0
          ? 'yatayda sabit'
          : spec.dx > 0
            ? `${spec.dx} birim sağa`
            : `${Math.abs(spec.dx)} birim sola`;
      const vPart =
        spec.dy === 0
          ? 'dikeyde sabit'
          : spec.dy > 0
            ? `${spec.dy} birim yukarı`
            : `${Math.abs(spec.dy)} birim aşağı`;
      return `(x, y) → (x ${spec.dx >= 0 ? '+' : '−'} ${Math.abs(spec.dx)}, y ${spec.dy >= 0 ? '+' : '−'} ${Math.abs(spec.dy)}) · ${hPart}, ${vPart}`;
    }
    case 'reflect-x':
      return '(x, y) → (x, −y) · Apsis (x) değişmez, ordinat (y) işaret değiştirir.';
    case 'reflect-y':
      return '(x, y) → (−x, y) · Ordinat (y) değişmez, apsis (x) işaret değiştirir.';
    case 'reflect-origin':
      return '(x, y) → (−x, −y) · Hem x hem y işaret değiştirir.';
    case 'rotate-90-cw':
      return '(x, y) → (y, −x) · Orijin etrafında saat yönünde 90° döner.';
    case 'rotate-90-ccw':
      return '(x, y) → (−y, x) · Orijin etrafında saat yönünün tersine 90° döner.';
    case 'rotate-180':
      return '(x, y) → (−x, −y) · Orijin etrafında 180° döner (orijine göre yansıma ile eşdeğer).';
  }
}

export type TransformationQuizQuestion = {
  seed: number;
  prompt: string;
  point: Point2D;
  spec: TransformSpec;
  answer: { x: number; y: number };
  options: Array<{ x: number; y: number; text: string }>;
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

export function generateTransformationQuestion(
  seed: number,
): TransformationQuizQuestion {
  const rand = mulberry32(seed);
  const pick = <T,>(arr: readonly T[]): T =>
    arr[Math.floor(rand() * arr.length)];

  const kinds: TransformKind[] = [
    'translate',
    'reflect-x',
    'reflect-y',
    'rotate-90-cw',
    'rotate-90-ccw',
    'rotate-180',
  ];
  const kind = pick(kinds);

  // x ve y sıfırdan farklı ve |x| != |y| seçilerek çeldiricilerin ayırt edilebilirliği garanti edilir
  const coords = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
  const px = pick(coords);
  const pyPool = coords.filter((v) => Math.abs(v) !== Math.abs(px));
  const py = pick(pyPool);
  const point: Point2D = { x: px, y: py, label: 'P' };

  const dx = kind === 'translate' ? pick([-4, -3, -2, 2, 3, 4]) : 0;
  const dy = kind === 'translate' ? pick([-4, -3, -2, 2, 3, 4]) : 0;
  const spec: TransformSpec = { kind, dx, dy };
  const ans = applyTransformPoint(point, spec);

  let prompt = '';
  if (kind === 'translate') {
    const hText = dx > 0 ? `${dx} birim sağa` : `${Math.abs(dx)} birim sola`;
    const vText =
      dy > 0 ? `${dy} birim yukarı` : `${Math.abs(dy)} birim aşağı`;
    prompt = `Koordinat düzlemindeki P(${px}, ${py}) noktası ${hText} ve ${vText} ötelenirse yeni görüntüsü P' hangi koordinata gelir?`;
  } else {
    prompt = `Koordinat düzlemindeki P(${px}, ${py}) noktasına "${TRANSFORM_LABELS[kind]}" dönüşümü uygulanırsa P' noktasının koordinatları ne olur?`;
  }

  const candidateCoords: Array<{ x: number; y: number }> = [
    { x: ans.x, y: ans.y },
    { x: -ans.x, y: ans.y },
    { x: ans.x, y: -ans.y },
    { x: ans.y, y: ans.x },
    { x: -ans.y, y: -ans.x },
    { x: px - dx, y: py - dy },
    { x: px + dy, y: py + dx },
    { x: ans.x + 1, y: ans.y - 1 },
  ];

  const unique: Array<{ x: number; y: number }> = [];
  const seen = new Set<string>();
  for (const c of candidateCoords) {
    const key = `${c.x},${c.y}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(c);
    if (unique.length === 4) break;
  }

  // Deterministik karıştırma
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }

  const correctIndex = unique.findIndex(
    (u) => u.x === ans.x && u.y === ans.y,
  );

  return {
    seed,
    prompt,
    point,
    spec,
    answer: { x: ans.x, y: ans.y },
    options: unique.map((u) => ({ x: u.x, y: u.y, text: `(${u.x}, ${u.y})` })),
    correctIndex,
    explanation: `Kural: ${describeRule(spec)} Buna göre P(${px}, ${py}) → P'(${ans.x}, ${ans.y}) elde edilir.`,
  };
}
