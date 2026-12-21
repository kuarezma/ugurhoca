import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EbobEkokCalculatorContainer } from '../containers/EbobEkokCalculatorContainer';
import { PisagorCalculatorContainer } from '../containers/PisagorCalculatorContainer';

const type = (input: HTMLElement, value: string) =>
  fireEvent.change(input, { target: { value } });

describe('hesaplayıcı sayı alanları', () => {
  it('silinen alan boş kalır ve yeni sayı başına 1 eklemeden yazılır', () => {
    render(<PisagorCalculatorContainer />);
    const input = screen.getByLabelText('1. Dik Kenar (a)');

    type(input, '');
    expect(input).toHaveDisplayValue('');
    expect(input).toHaveAttribute('aria-invalid', 'true');

    type(input, '6');
    expect(input).toHaveDisplayValue('6');
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });

  it('boş bırakılan alan çıkışta son geçerli değere döner', () => {
    render(<PisagorCalculatorContainer />);
    const input = screen.getByLabelText('1. Dik Kenar (a)');

    type(input, '8');
    type(input, '');
    fireEvent.blur(input);

    expect(input).toHaveDisplayValue('8');
  });

  it('tam sonuçta eşittir, köklü sonuçta yaklaşık işareti gösterir', () => {
    render(<PisagorCalculatorContainer />);
    expect(screen.getByText('= 5')).toBeInTheDocument();

    type(screen.getByLabelText('2. Dik Kenar (b)'), '5');
    expect(screen.getByText('≈ 5.83')).toBeInTheDocument();
  });

  it('hipotenüs dik kenardan kısaysa sonuç uydurmaz', () => {
    render(<PisagorCalculatorContainer />);
    fireEvent.click(screen.getByRole('button', { name: 'Dik Kenar Bul (b)' }));
    type(screen.getByLabelText('Hipotenüs (c)'), '2');

    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText(/daima dik kenardan/)).toBeInTheDocument();
  });

  it('EBOB aracı sınırı aşan sayıyla hesaba girmez', () => {
    render(<EbobEkokCalculatorContainer />);
    const input = screen.getByLabelText('1. Sayı (a)');

    type(input, '9999999967');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('EBOB(36, 48)')).toBeInTheDocument();
  });
});
