import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import {
  worksheetKey,
  type GradePlan,
  type WeeklyPlan,
} from '@/features/home/weekly-plan-types';
import { HomeHeroSection } from './HomeHeroSection';
import { WeekVisual } from './WeekVisual';

function gradePlan(grade: number): GradePlan {
  const weeks = Array.from({ length: 8 }, (_, index) => ({
    no: index + 1,
    dateLabel: `${index + 1}. tarih`,
    topic: `${grade}. sınıf konu ${index + 1}`,
    short: `Kısa ${index + 1}`,
    summary: `Özet ${index + 1}`,
  }));
  return {
    weeks,
    topics: Object.fromEntries(
      weeks.map((week) => [week.topic, { scene: 'aci5', alt: week.topic }]),
    ),
    currentNo: 4,
    period: 'current',
  };
}

const plan: WeeklyPlan = {
  5: gradePlan(5),
  6: gradePlan(6),
  7: gradePlan(7),
  8: gradePlan(8),
};

const heading = () => screen.getByRole('heading', { level: 1 });

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe('HomeHeroSection hafta çizgisi', () => {
  it('içinde bulunulan haftayla açılır, haftalar arasında gezer ve geri döner', () => {
    render(<HomeHeroSection user={null} weeklyPlan={plan} />);
    expect(heading()).toHaveTextContent('6. sınıf konu 4');
    expect(
      screen.queryByRole('button', { name: 'Bu haftaya dön' }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sonraki hafta' }));
    expect(heading()).toHaveTextContent('6. sınıf konu 5');

    const line = within(screen.getByRole('group', { name: 'Ders haftaları' }));
    fireEvent.click(line.getByRole('button', { name: /7\. hafta/ }));
    expect(heading()).toHaveTextContent('6. sınıf konu 7');

    fireEvent.click(screen.getByRole('button', { name: '8. Sınıf' }));
    expect(heading()).toHaveTextContent('8. sınıf konu 7');

    fireEvent.click(screen.getByRole('button', { name: 'Bu haftaya dön' }));
    expect(heading()).toHaveTextContent('8. sınıf konu 4');
  });

  it('hafta sonunda sıradaki haftayı "bu hafta" diye göstermez', () => {
    const upcoming = {
      ...plan,
      6: { ...plan[6], period: 'upcoming' as const },
    };
    render(<HomeHeroSection user={null} weeklyPlan={upcoming} />);
    const line = within(screen.getByRole('group', { name: 'Ders haftaları' }));
    const week = line.getByRole('button', { name: /4\. hafta/ });
    expect(week).not.toHaveAttribute('aria-current');
    expect(week).toHaveTextContent('sıradaki');
    expect(week).not.toHaveTextContent('bu hafta');

    fireEvent.click(screen.getByRole('button', { name: 'Önceki hafta' }));
    expect(
      screen.getByRole('button', { name: 'Sıradaki haftaya dön' }),
    ).toBeInTheDocument();
  });

  it('konunun yaprak testlerini tek tek bağlar', async () => {
    const worksheetsPromise = Promise.resolve({
      [worksheetKey(6, '6. sınıf konu 4')]: [
        { no: 1, href: '/icerikler/test-1' },
        { no: 2, href: '/icerikler/test-2' },
      ],
    });
    await act(async () => {
      render(
        <HomeHeroSection
          user={null}
          weeklyPlan={plan}
          worksheetsPromise={worksheetsPromise}
        />,
      );
    });

    expect(
      screen.getByRole('link', { name: 'Yaprak test 1’i aç' }),
    ).toHaveAttribute('href', '/icerikler/test-1');
    expect(screen.getByRole('link', { name: 'Test 2' })).toHaveAttribute(
      'href',
      '/icerikler/test-2',
    );

    // Testi olmayan haftada arama bağlantısına düşer.
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Sonraki hafta' }));
    });
    expect(
      screen.getByRole('link', { name: 'Yaprak testleri gör' }),
    ).toHaveAttribute('href', expect.stringContaining('type=yaprak-test'));
  });
});

describe('WeekVisual', () => {
  const stubFetch = () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      blob: () => Promise.resolve(new Blob(['x'])),
    });
    vi.stubGlobal('fetch', fetchMock);
    URL.createObjectURL = vi.fn(() => 'blob:animasyon');
    URL.revokeObjectURL = vi.fn();
    return fetchMock;
  };
  const stubMotion = (reduce: boolean) =>
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: reduce })),
    );

  it('açılışta animasyon indirmez, konu değişince oynatır', async () => {
    const fetchMock = stubFetch();
    stubMotion(false);
    const { rerender } = render(<WeekVisual scene="aci5" alt="Açı" />);
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      rerender(<WeekVisual scene="cizim5" alt="Çizim" />);
    });
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      '/images/konular/cizim5-hareket.webp',
    );
    expect(screen.getByTestId('week-animation')).toHaveAttribute(
      'src',
      'blob:animasyon',
    );
  });

  it('hareketi azalt açıkken animasyon indirmez', async () => {
    const fetchMock = stubFetch();
    stubMotion(true);
    render(<WeekVisual scene="aci5" alt="Açı" />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Oynat' }));
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByTestId('week-animation')).not.toBeInTheDocument();
  });
});
