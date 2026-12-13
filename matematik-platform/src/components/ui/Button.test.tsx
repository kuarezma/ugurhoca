import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click</Button>);
    expect(screen.getByRole('button', { name: /click/i })).toBeInTheDocument();
  });

  it('defaults to type="button"', () => {
    render(<Button>Default</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Press</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled and aria-busy while loading', () => {
    render(<Button loading>Saving</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('does not fire onClick when disabled', () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Off
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('uzun Türkçe eylem etiketini kesmeden büyür ve eylem renklerini kullanır', () => {
    const label = 'Tamamladığım çalışmaları ve çözümleri yeniden incele';
    render(
      <Button variant="action" size="lg">
        {label}
      </Button>,
    );

    const button = screen.getByRole('button', { name: label });
    expect(button).toHaveClass(
      'min-h-[3.25rem]',
      'bg-action-primary-bg',
      'text-action-primary-fg',
      'hover:bg-action-primary-hover',
    );
    expect(screen.getByText(label)).toHaveClass('break-words', 'items-center');
    expect(screen.getByText(label)).not.toHaveClass('truncate');
  });

  it('yan ikonları ve doğrudan verilen ikonu metinle hizalar', () => {
    render(
      <Button
        leadingIcon={<svg data-testid="leading" aria-hidden="true" />}
        trailingIcon={<svg data-testid="trailing" aria-hidden="true" />}
      >
        <svg data-testid="inline" aria-hidden="true" />
        Çalışmayı aç
      </Button>,
    );

    expect(
      screen.getByRole('button', { name: 'Çalışmayı aç' }),
    ).toBeInTheDocument();
    for (const icon of ['leading', 'trailing']) {
      expect(screen.getByTestId(icon).parentElement).toHaveClass(
        'inline-flex',
        'items-center',
        'shrink-0',
      );
    }
    expect(screen.getByTestId('inline').parentElement).toHaveClass(
      'inline-flex',
      'items-center',
      '[&>svg]:shrink-0',
    );
  });

  it('applies fullWidth class', () => {
    render(<Button fullWidth>Wide</Button>);
    expect(screen.getByRole('button').className).toContain('w-full');
  });
});
