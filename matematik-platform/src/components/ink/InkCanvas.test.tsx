import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { InkStroke } from '@/lib/ink/ink';
import { InkCanvas } from './InkCanvas';

const setup = (extra: { penOnly?: boolean; cancelOnPinch?: boolean } = {}) => {
  const onCommit = vi.fn<(stroke: InkStroke) => void>();
  render(
    <div data-ink-area>
      <InkCanvas
        label="alan"
        page={1}
        items={[]}
        width={200}
        height={200}
        scale={2}
        tool="pen"
        color="#000"
        lineWidth={3}
        isLight
        onCommit={onCommit}
        {...extra}
      />
    </div>,
  );
  return { canvas: screen.getByLabelText('alan'), onCommit };
};
const touch = (pointerId: number, x: number) => ({
  pointerId,
  isPrimary: pointerId === 1,
  pointerType: 'touch',
  clientX: x,
  clientY: x,
});

describe('InkCanvas', () => {
  it('never joins two simultaneous touches into one line', () => {
    const { canvas, onCommit } = setup();
    fireEvent.pointerDown(canvas, touch(1, 10));
    fireEvent.pointerDown(canvas, touch(2, 100));
    fireEvent.pointerMove(canvas, touch(2, 120));
    fireEvent.pointerMove(canvas, touch(1, 20));
    fireEvent.pointerUp(canvas, touch(2, 120));
    fireEvent.pointerUp(canvas, touch(1, 20));
    expect(onCommit).toHaveBeenCalledOnce();
    expect(onCommit.mock.calls[0][0].points).toEqual([
      { x: 5, y: 5 },
      { x: 10, y: 10 },
    ]);
  });

  it('drops the line when a second finger starts a pinch', () => {
    const { canvas, onCommit } = setup({ cancelOnPinch: true });
    fireEvent.pointerDown(canvas, touch(1, 10));
    fireEvent.pointerDown(canvas, touch(2, 100));
    fireEvent.pointerUp(canvas, touch(1, 10));
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('drops the line on every page when a pinch spans two pages', () => {
    const first = vi.fn();
    const second = vi.fn();
    const props = {
      items: [],
      width: 200,
      height: 200,
      scale: 1,
      tool: 'pen' as const,
      color: '#000',
      lineWidth: 3,
      isLight: true,
      cancelOnPinch: true,
    };
    render(
      <div data-ink-area>
        <InkCanvas {...props} label="ust" page={1} onCommit={first} />
        <InkCanvas {...props} label="alt" page={2} onCommit={second} />
      </div>,
    );
    const top = screen.getByLabelText('ust');
    const bottom = screen.getByLabelText('alt');
    fireEvent.pointerDown(top, touch(1, 10));
    fireEvent.pointerDown(bottom, touch(2, 100));
    fireEvent.pointerUp(top, touch(1, 10));
    fireEvent.pointerUp(bottom, touch(2, 100));
    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();
  });

  it('ignores the palm once a pen is in use', () => {
    const { canvas, onCommit } = setup({ penOnly: true });
    fireEvent.pointerDown(canvas, touch(1, 10));
    fireEvent.pointerUp(canvas, touch(1, 10));
    expect(onCommit).not.toHaveBeenCalled();
  });
});
