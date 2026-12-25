/** Tahta her ekranda aynı oranda çizilir; koordinatlar bu ızgaraya yuvarlanır. */
export const BOARD_WIDTH = 1600;
export const BOARD_HEIGHT = 900;
/** Yarım pikselden ince çözünürlük; tam sayı olduğu için mesaj kısa kalır. */
export const POINT_SCALE = 4;
/** Tek mesajın üst sınırı. LiveKit güvenilir kanalda ~15 KB altını önerir. */
export const MAX_PART_CHARS = 12_000;
/** Tahtadaki toplam koordinat sayısı; geç katılana gidecek yükü sınırlar. */
export const MAX_BOARD_VALUES = 60_000;

const BOARD_BACKGROUND = '#ffffff';
const MAX_SEGMENT_VALUES = 1_000;

export const BOARD_COLORS = [
  { label: 'Siyah', value: '#111827' },
  { label: 'Kırmızı', value: '#dc2626' },
  { label: 'Mavi', value: '#2563eb' },
  { label: 'Yeşil', value: '#059669' },
] as const;

export type WhiteboardStroke = {
  id: string;
  /** Çizenin kimliği; öğrenci çiziminde bunu öğretmen istemcisi yazar. */
  author: string;
  color: string;
  mode: 'draw' | 'erase';
  width: number;
  /** x0, y0, x1, y1, … (POINT_SCALE ile çarpılmış tam sayılar). */
  points: number[];
};

function isCoordinate(value: unknown, index: number): boolean {
  const limit = (index % 2 === 0 ? BOARD_WIDTH : BOARD_HEIGHT) * POINT_SCALE;
  return (
    Number.isInteger(value) && Number(value) >= 0 && Number(value) <= limit
  );
}

export function isWhiteboardStroke(value: unknown): value is WhiteboardStroke {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    v.id.length > 0 &&
    v.id.length <= 64 &&
    typeof v.author === 'string' &&
    BOARD_COLORS.some((color) => color.value === v.color) &&
    (v.mode === 'draw' || v.mode === 'erase') &&
    typeof v.width === 'number' &&
    v.width >= 1 &&
    v.width <= 80 &&
    Array.isArray(v.points) &&
    v.points.length % 2 === 0 &&
    v.points.every(isCoordinate)
  );
}

/** Aynı çizginin sonraki parçasını ekler, yeni çizgiyi sona koyar. */
export function mergeStroke(
  strokes: WhiteboardStroke[],
  incoming: WhiteboardStroke,
): WhiteboardStroke[] {
  const index = strokes.findLastIndex((stroke) => stroke.id === incoming.id);
  if (index === -1) return [...strokes, incoming];
  const next = [...strokes];
  next[index] = {
    ...next[index],
    points: [...next[index].points, ...incoming.points],
  };
  return next;
}

export function countBoardValues(strokes: WhiteboardStroke[]): number {
  return strokes.reduce((total, stroke) => total + stroke.points.length, 0);
}

/** Tahtayı tek mesaja sığacak parçalara böler; en az bir parça döner. */
export function splitBoard(strokes: WhiteboardStroke[]): WhiteboardStroke[][] {
  const parts: WhiteboardStroke[][] = [[]];
  let size = 0;
  for (const stroke of strokes) {
    for (let i = 0; i < stroke.points.length; i += MAX_SEGMENT_VALUES) {
      const segment = {
        ...stroke,
        points: stroke.points.slice(i, i + MAX_SEGMENT_VALUES),
      };
      const length = JSON.stringify(segment).length + 1;
      if (size > 0 && size + length > MAX_PART_CHARS) {
        parts.push([]);
        size = 0;
      }
      parts[parts.length - 1].push(segment);
      size += length;
    }
  }
  return parts;
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: WhiteboardStroke) {
  const { points } = stroke;
  if (points.length < 2) return;
  const color = stroke.mode === 'erase' ? BOARD_BACKGROUND : stroke.color;
  const at = (i: number) => points[i] / POINT_SCALE;
  ctx.beginPath();
  if (points.length === 2) {
    ctx.fillStyle = color;
    // Çarpma işareti ve ondalık virgül çizgi kalınlığında zor görünüyor.
    const radius = stroke.mode === 'erase' ? stroke.width / 2 : stroke.width;
    ctx.arc(at(0), at(1), radius, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = stroke.width;
  ctx.strokeStyle = color;
  ctx.moveTo(at(0), at(1));
  // Ara noktalar eğriyle bağlanır; düz parçalar el yazısını köşeli gösterir.
  for (let i = 2; i < points.length - 2; i += 2) {
    ctx.quadraticCurveTo(
      at(i),
      at(i + 1),
      (at(i) + at(i + 2)) / 2,
      (at(i + 1) + at(i + 3)) / 2,
    );
  }
  ctx.lineTo(at(points.length - 2), at(points.length - 1));
  ctx.stroke();
}

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  strokes: WhiteboardStroke[],
) {
  ctx.fillStyle = BOARD_BACKGROUND;
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
  for (const stroke of strokes) drawStroke(ctx, stroke);
}
