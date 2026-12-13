import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  UnitNotebookIllustration,
  resolveIllustrationKind,
} from './UnitNotebookIllustration';

describe('resolveIllustrationKind', () => {
  it('maps Turkish math curriculum topics across all 6 illustration kinds', () => {
    expect(resolveIllustrationKind('Kesirlerle Dört İşlem')).toBe('fractions');
    expect(resolveIllustrationKind('Uzunluk Ölçme')).toBe('measurement');
    expect(resolveIllustrationKind('Dik Üçgen ve Pisagor')).toBe('geometry');
    expect(resolveIllustrationKind('Doğrusal Denklemler ve Cebir')).toBe(
      'algebra',
    );
    expect(resolveIllustrationKind('Kategorik Veri Dağılımları')).toBe('data');
    expect(resolveIllustrationKind('Genel Matematik Tekrarı')).toBe('general');
    expect(resolveIllustrationKind(null)).toBe('general');
  });
});

describe('UnitNotebookIllustration', () => {
  it('sets aria-hidden when decorative is true (default) and role="img" with aria-label when false', () => {
    const { container, rerender } = render(
      <UnitNotebookIllustration unitOrTopic="Uzunluk Ölçme" />,
    );
    const svgDecorative = container.querySelector('svg');
    expect(svgDecorative).toHaveAttribute('aria-hidden', 'true');
    expect(svgDecorative).not.toHaveAttribute('role');

    rerender(
      <UnitNotebookIllustration
        unitOrTopic="Uzunluk Ölçme"
        decorative={false}
      />,
    );
    const svgImg = screen.getByRole('img', {
      name: /ölçme ve cetvel temalı matematik defteri çizimi/i,
    });
    expect(svgImg).toBeInTheDocument();
    expect(svgImg).not.toHaveAttribute('aria-hidden');
  });

  it('renders horizontal fraction bars for fractions without slanted slash text', () => {
    const { container } = render(
      <UnitNotebookIllustration kind="fractions" decorative={false} />,
    );
    const textContent = container.textContent ?? '';
    expect(textContent).not.toContain('1/2');
    expect(textContent).not.toContain('1/4');
    expect(textContent).not.toContain('3/4');

    const lines = container.querySelectorAll('svg line');
    expect(lines.length).toBeGreaterThanOrEqual(3);
  });
});
