import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ContentCategoryChips } from './ContentCategoryChips';

describe('ContentCategoryChips', () => {
  it('renders grade and type chips and handles selection', () => {
    const onSelectGrade = vi.fn();
    const onSelectType = vi.fn();

    render(
      <ContentCategoryChips
        selectedGrade="8"
        selectedType="yaprak-test"
        onSelectGrade={onSelectGrade}
        onSelectType={onSelectType}
      />,
    );

    expect(screen.getByText('Sınıf Seviyesi')).toBeInTheDocument();
    expect(screen.getByText('İçerik Türü')).toBeInTheDocument();

    const gradeChip = screen.getByRole('button', { name: '8. Sınıf (LGS)' });
    expect(gradeChip).toBeInTheDocument();

    const typeChip = screen.getByRole('button', { name: /Ders Notları/i });
    fireEvent.click(typeChip);
    expect(onSelectType).toHaveBeenCalledWith('ders-notu');

    expect(
      screen.queryByRole('button', { name: '12. Sınıf (YKS)' }),
    ).not.toBeInTheDocument();

    const secondaryToggle = screen.getByRole('button', {
      name: /Lise & YKS/i,
    });
    expect(secondaryToggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(secondaryToggle);
    expect(secondaryToggle).toHaveAttribute('aria-expanded', 'true');

    const grade12Chip = screen.getByRole('button', { name: '12. Sınıf (YKS)' });
    fireEvent.click(grade12Chip);
    expect(onSelectGrade).toHaveBeenCalledWith('12');
  });

  it.each([
    ['sinav', /Denemeler/i],
    ['deneme', /Denemeler/i],
    ['test', /Denemeler/i],
    ['deneme-sinav', /Denemeler/i],
    ['deneme-sinavi', /Denemeler/i],
    ['ders-notlari', /Ders Notları/i],
    ['ders-notu', /Ders Notları/i],
    ['writing', /Ders Notları/i],
    ['video', /Videolar/i],
    ['ders-videolari', /Videolar/i],
    ['worksheet', /Yaprak Testler/i],
    ['yaprak-test', /Yaprak Testler/i],
    ['all', /Tüm Türler/i],
  ])('marks the correct category for URL type %s', (type, label) => {
    const onSelectType = vi.fn();
    render(
      <ContentCategoryChips
        selectedGrade="6"
        selectedType={type}
        onSelectGrade={vi.fn()}
        onSelectType={onSelectType}
      />,
    );
    expect(screen.getByRole('button', { name: label })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(2);
    expect(screen.getByRole('button', { name: '6. Sınıf' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(onSelectType).not.toHaveBeenCalled();
  });

  it('auto-expands secondary grades when a high school grade is selected or content exists', () => {
    render(
      <ContentCategoryChips
        selectedGrade="12"
        selectedType="all"
        onSelectGrade={vi.fn()}
        onSelectType={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: '12. Sınıf (YKS)' }),
    ).toBeInTheDocument();
  });
});
