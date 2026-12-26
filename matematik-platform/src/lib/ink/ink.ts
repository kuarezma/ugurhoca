/**
 * Çizimler resim olarak değil çizgi verisi olarak tutulur: boyut veya
 * yakınlaştırma değişince yeniden çizilir, esnemez. Yalnız bellekte yaşar.
 */
export type InkTool = 'pen' | 'highlighter' | 'line' | 'eraser';
export type InkPoint = { x: number; y: number };
export type InkSize = { width: number; height: number };
export type InkShape =
  'coordinate' | 'numberline' | 'triangle' | 'circle' | 'rectangle';

export type InkStroke = {
  kind: 'stroke';
  page: number;
  tool: InkTool;
  color: string;
  width: number;
  points: InkPoint[];
};
export type InkStamp = {
  kind: 'stamp';
  page: number;
  shape: InkShape;
  color: string;
  width: number;
  size: InkSize;
};
export type InkItem = InkStroke | InkStamp | { kind: 'clear' };

export type InkDoc = { items: InkItem[]; redo: InkItem[] };
export type InkAction =
  { type: 'add'; item: InkItem } | { type: 'undo' } | { type: 'redo' };

export const emptyInkDoc: InkDoc = { items: [], redo: [] };

export function inkReducer(doc: InkDoc, action: InkAction): InkDoc {
  if (action.type === 'add') {
    return { items: [...doc.items, action.item], redo: [] };
  }
  if (action.type === 'undo') {
    if (doc.items.length === 0) return doc;
    return {
      items: doc.items.slice(0, -1),
      redo: [doc.items[doc.items.length - 1], ...doc.redo],
    };
  }
  if (doc.redo.length === 0) return doc;
  return { items: [...doc.items, doc.redo[0]], redo: doc.redo.slice(1) };
}

export function visibleItems(
  items: InkItem[],
  page: number,
): Array<InkStroke | InkStamp> {
  const lastClear = items.map((item) => item.kind).lastIndexOf('clear');
  return items
    .slice(lastClear + 1)
    .filter(
      (item): item is InkStroke | InkStamp =>
        item.kind !== 'clear' && item.page === page,
    );
}

export function hasInk(items: InkItem[]): boolean {
  return items.length > 0 && items[items.length - 1].kind !== 'clear';
}

export function adaptColor(color: string, isLight: boolean): string {
  if (isLight && color === '#f8fafc') return '#0f172a';
  if (!isLight && color === '#0f172a') return '#f8fafc';
  return color;
}

export function fitScale(base: InkSize | null, size: InkSize): number {
  if (!base || !base.width || !base.height) return 1;
  return Math.min(size.width / base.width, size.height / base.height);
}

/**
 * Yeni çizim referans alanın dışına taştıysa alanı büyütür; böylece tahta
 * küçülünce de görünür kalır. `visible` dışına çıkılmadığı için ölçek zıplamaz.
 */
export function growBase(
  base: InkSize,
  item: InkItem,
  visible: InkSize,
): InkSize {
  if (item.kind === 'clear') return base;
  const reach =
    item.kind === 'stamp'
      ? [{ x: item.size.width, y: item.size.height }]
      : item.points;
  return reach.reduce<InkSize>(
    (size, { x, y }) => ({
      width: Math.max(size.width, Math.min(x, visible.width)),
      height: Math.max(size.height, Math.min(y, visible.height)),
    }),
    base,
  );
}

export function renderItems(
  ctx: CanvasRenderingContext2D,
  items: Array<InkStroke | InkStamp>,
  isLight: boolean,
  drawStamp?: (ctx: CanvasRenderingContext2D, stamp: InkStamp) => void,
) {
  for (const item of items) {
    ctx.save();
    if (item.kind === 'stamp') {
      drawStamp?.(ctx, { ...item, color: adaptColor(item.color, isLight) });
    } else {
      renderStroke(ctx, item, isLight);
    }
    ctx.restore();
  }
}

function renderStroke(
  ctx: CanvasRenderingContext2D,
  stroke: InkStroke,
  isLight: boolean,
) {
  const [first, ...rest] = stroke.points;
  if (!first) return;
  const color = adaptColor(stroke.color, isLight);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = stroke.width;
  if (stroke.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = stroke.width * 5;
  } else if (stroke.tool === 'highlighter') {
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = stroke.width * 4;
  }
  // Tek yol, tek stroke(): yarı saydam renk üst üste binip koyulaşmaz.
  ctx.beginPath();
  ctx.moveTo(first.x, first.y);
  for (const point of rest.length ? rest : [first]) {
    ctx.lineTo(point.x, point.y);
  }
  ctx.stroke();
}

const DRIVE_FILE =
  /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=)[\w-]+/;

/** Üzerine yazılabilen PDF adresi; desteklenmiyorsa null. */
export function resolvePdfSource(
  fileUrl: string | null | undefined,
  documentId: string | undefined,
): string | null {
  const url = fileUrl?.trim();
  if (!url) return null;
  if (DRIVE_FILE.test(url)) {
    return documentId && /^[\w-]+$/.test(documentId)
      ? `/api/content-documents/${documentId}/pdf`
      : null;
  }
  if (!/\.pdf(?:[?#]|$)/i.test(url)) return null;
  if (url.startsWith('/')) {
    // Tarayıcı `//host`, `/\host` ve `/<sekme>/host` yazımlarını başka siteye çözer.
    return /^\/(?!\/)[^\\\t\n\r]*$/.test(url) ? url : null;
  }
  try {
    const { protocol, hostname } = new URL(url);
    const trusted =
      hostname === 'ugurhoca.com' ||
      hostname === 'www.ugurhoca.com' ||
      hostname.endsWith('.supabase.co');
    return protocol === 'https:' && trusted ? url : null;
  } catch {
    return null;
  }
}
