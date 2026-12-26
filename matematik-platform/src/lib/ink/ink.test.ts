import { describe, expect, it, vi } from 'vitest';
import {
  adaptColor,
  emptyInkDoc,
  fitScale,
  growBase,
  inkReducer,
  renderItems,
  resolvePdfSource,
  visibleItems,
  type InkStroke,
} from './ink';

const stroke = (page: number, tool: InkStroke['tool'] = 'pen'): InkStroke => ({
  kind: 'stroke',
  page,
  tool,
  color: '#1e3a8a',
  width: 3,
  points: [
    { x: 0, y: 0 },
    { x: 10, y: 10 },
    { x: 20, y: 10 },
  ],
});

describe('inkReducer', () => {
  it('undoes, redoes and drops redo history on a new stroke', () => {
    let doc = inkReducer(emptyInkDoc, { type: 'add', item: stroke(1) });
    doc = inkReducer(doc, { type: 'add', item: stroke(2) });
    doc = inkReducer(doc, { type: 'undo' });
    expect(doc.items).toHaveLength(1);
    expect(doc.redo).toHaveLength(1);
    expect(inkReducer(doc, { type: 'redo' }).items).toHaveLength(2);
    expect(inkReducer(doc, { type: 'add', item: stroke(3) }).redo).toEqual([]);
  });

  it('makes clearing undoable', () => {
    let doc = inkReducer(emptyInkDoc, { type: 'add', item: stroke(1) });
    doc = inkReducer(doc, { type: 'add', item: { kind: 'clear' } });
    expect(visibleItems(doc.items, 1)).toEqual([]);
    doc = inkReducer(doc, { type: 'undo' });
    expect(visibleItems(doc.items, 1)).toHaveLength(1);
  });

  it('keeps pages separate', () => {
    expect(visibleItems([stroke(1), stroke(2)], 2)).toEqual([stroke(2)]);
  });
});

describe('renderItems', () => {
  const context = () => {
    const calls: Array<{ alpha: number; mode: string }> = [];
    const ctx = {
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(() =>
        calls.push({
          alpha: ctx.globalAlpha,
          mode: ctx.globalCompositeOperation,
        }),
      ),
    };
    return { ctx, calls };
  };

  it('paints a highlighter stroke once so alpha cannot pile up', () => {
    const { ctx, calls } = context();
    renderItems(ctx as never, [stroke(1, 'highlighter')], true);
    expect(calls).toEqual([{ alpha: 0.35, mode: 'source-over' }]);
  });

  it('erases only ink, not the page underneath', () => {
    const { ctx, calls } = context();
    renderItems(ctx as never, [stroke(1, 'eraser')], true);
    expect(calls[0].mode).toBe('destination-out');
  });
});

describe('helpers', () => {
  it('scales uniformly so circles stay circles', () => {
    expect(
      fitScale({ width: 800, height: 400 }, { width: 1600, height: 1200 }),
    ).toBe(2);
    expect(fitScale(null, { width: 1600, height: 1200 })).toBe(1);
  });

  it('keeps drawings made on a rotated board inside the board', () => {
    // 1000x500 tahta 500x1000 olunca ölçek 0,5; alta çizilen nokta y=1800.
    const base = { width: 1000, height: 500 };
    const visible = { width: 1000, height: 2000 };
    const low = { ...stroke(0), points: [{ x: 100, y: 1800 }] };
    const grown = growBase(base, low, visible);
    expect(grown).toEqual({ width: 1000, height: 1800 });
    expect(fitScale(grown, { width: 500, height: 1000 })).toBe(0.5);
    expect(growBase(base, { kind: 'clear' }, visible)).toBe(base);
  });

  it('swaps black and white ink with the board theme', () => {
    expect(adaptColor('#f8fafc', true)).toBe('#0f172a');
    expect(adaptColor('#0f172a', false)).toBe('#f8fafc');
    expect(adaptColor('#dc2626', false)).toBe('#dc2626');
  });

  it('routes Drive files through the read-only proxy and rejects unsafe urls', () => {
    const id = '19ecb43b-d077-4ef2-b67b-3166652c510b';
    expect(
      resolvePdfSource('https://drive.google.com/file/d/abc_-1/view', id),
    ).toBe(`/api/content-documents/${id}/pdf`);
    expect(resolvePdfSource('/documents/a/b.pdf', id)).toBe(
      '/documents/a/b.pdf',
    );
    expect(resolvePdfSource('https://x.supabase.co/a.pdf', id)).toBe(
      'https://x.supabase.co/a.pdf',
    );
    expect(resolvePdfSource('https://evil.example/a.pdf', id)).toBeNull();
    expect(resolvePdfSource('//evil.example/a.pdf', id)).toBeNull();
    expect(resolvePdfSource('/\\evil.example/a.pdf', id)).toBeNull();
    expect(resolvePdfSource('/\t/evil.example/a.pdf', id)).toBeNull();
    expect(resolvePdfSource('javascript:alert(1)', id)).toBeNull();
    expect(resolvePdfSource('//local.invalid/a.pdf', id)).toBeNull();
    expect(resolvePdfSource('/\\local.invalid/a.pdf', id)).toBeNull();
    expect(resolvePdfSource('/\\host:99999/a.pdf', id)).toBeNull();
    expect(
      resolvePdfSource('https://drive.google.com/file/d/abc/view', undefined),
    ).toBeNull();
    expect(resolvePdfSource(null, id)).toBeNull();
  });
});
