import { fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LgsProgramPage from './LgsProgramPage';

vi.mock('@/components/ThemeProvider', () => ({
  useTheme: () => ({ theme: 'light' }),
}));

vi.mock('@/features/programs/hooks/useLgsSchoolTargets', () => ({
  useLgsSchoolTargets: () => ({
    dataYear: 2026,
    error: '',
    historyYears: [],
    loading: false,
    schools: [],
    retry: vi.fn(),
  }),
}));

describe('LgsProgramPage', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/programlar/lgs');
  });

  it('shows the heading and calculator without waiting for hydration or animation', () => {
    const html = renderToString(<LgsProgramPage />);
    const document = new DOMParser().parseFromString(html, 'text/html');
    const heading = document.querySelector('h1');

    expect(heading?.textContent).toBe(
      'LGS Puan Hesaplama ve Lise Hedef Belirleme',
    );
    const section = heading?.closest('section');
    expect(section).not.toBeNull();
    expect(section?.style.opacity).not.toBe('0');
    expect(section?.style.transform).toBe('');
    expect(section?.querySelector('#lgs-matematik-correct')).not.toBeNull();
  });

  it('keeps entered net values when switching between the three steps', () => {
    const { container } = render(<LgsProgramPage />);
    const correct = container.querySelector<HTMLInputElement>(
      '#lgs-matematik-correct',
    )!;
    const wrong = container.querySelector<HTMLInputElement>(
      '#lgs-matematik-wrong',
    )!;
    fireEvent.change(correct, { target: { value: '15' } });
    fireEvent.change(wrong, { target: { value: '3' } });
    expect(
      within(screen.getByText('Toplam Net').parentElement!).getByText('14'),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Adım 2 Hedef Filtreleri/ }),
    );
    expect(screen.getByText('Lise Tercih Filtreleri')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Adım 3 Lise Önerileri/ }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Adım 1 Puan Hesapla/ }),
    );
    expect(container.querySelector('#lgs-matematik-correct')).toHaveValue(15);
    expect(container.querySelector('#lgs-matematik-wrong')).toHaveValue(3);
  });
});
