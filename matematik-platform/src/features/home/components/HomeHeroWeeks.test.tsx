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
      [worksheetKey(6, '6. sınıf konu 6')]: [],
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

    // Testi olup olmadığı bilinmeyen haftada arama bağlantısına düşer.
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Sonraki hafta' }));
    });
    expect(
      screen.getByRole('link', { name: 'Yaprak testleri gör' }),
    ).toHaveAttribute('href', expect.stringContaining('type=yaprak-test'));

    // Testi olmadığı bilinen haftada boş listeye göndermez.
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Sonraki hafta' }));
    });
    expect(screen.getByText('Bu konunun testi hazırlanıyor')).toBeVisible();
    expect(
      screen.queryByRole('link', { name: 'Yaprak testleri gör' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tüm konular' })).toBeVisible();
  });
});

describe('HomeHeroSection sitede çöz', () => {
  const key = worksheetKey(6, '6. sınıf konu 4');
  const student = {
    id: 'u1',
    name: 'Öğrenci',
    email: 'ogrenci@example.com',
    grade: 6,
    isAdmin: false,
  };
  const renderCard = async (
    user: React.ComponentProps<typeof HomeHeroSection>['user'],
    quizzes: Record<string, { id: string; no: number }>,
    summary?: React.ComponentProps<typeof HomeHeroSection>['summary'],
  ) => {
    await act(async () => {
      render(
        <HomeHeroSection
          user={user}
          summary={summary}
          weeklyPlan={plan}
          worksheetsPromise={Promise.resolve({ [key]: [] })}
          quizzesPromise={Promise.resolve(quizzes)}
        />,
      );
    });
  };
  const link = () => screen.queryByRole('link', { name: 'Sitede çöz' });
  const quizzes = { [key]: { id: 'quiz-6', no: 1 } };

  it('misafiri kayıtsız çözme sayfasına götürür, yaprak testi yokken de görünür', async () => {
    await renderCard(null, quizzes);
    expect(link()).toHaveAttribute('href', '/test-coz/quiz-6');
  });

  it('sınıfı uyan öğrenciyi sonucu kaydeden testler sayfasına götürür', async () => {
    await renderCard(student, quizzes);
    expect(link()).toHaveAttribute('href', '/testler?quizId=quiz-6');
  });

  it('sınıfı seçilmemiş öğrenciyi kayıtsız sayfaya götürür', async () => {
    await renderCard({ ...student, grade: undefined as never }, quizzes);
    expect(link()).toHaveAttribute('href', '/test-coz/quiz-6');
  });

  const summary = {
    authenticated: true as const,
    userId: student.id,
    grade: 6,
    primaryAssignment: null,
    activePendingCount: 0,
    staleOverdueCount: 0,
    returnedAssignment: null,
    unreadSharedDocsCount: 0,
  };

  it('doğrulanmış sınıfı boşsa görüntüleme varsayılanına güvenmez', async () => {
    await renderCard(student, quizzes, { ...summary, grade: null });
    expect(link()).toHaveAttribute('href', '/test-coz/quiz-6');
  });

  it('bekleyen ödevi olan öğrenciye haftanın testini yine gösterir', async () => {
    await renderCard(student, quizzes, {
      ...summary,
      primaryAssignment: {
        id: 'a1',
        title: 'Bekleyen ödev',
        description: 'Ödev açıklaması',
        unitOrTopic: 'Kesirler',
        dueAt: null,
        badgeLabel: 'Ödev',
        isOverdue: false,
        href: '/odevler?assignmentId=a1',
      },
      activePendingCount: 1,
    });
    expect(screen.getByRole('link', { name: 'Ödevi aç' })).toBeVisible();
    expect(link()).toHaveAttribute('href', '/testler?quizId=quiz-6');
  });

  it('konunun testi yoksa düğme göstermez', async () => {
    await renderCard(null, {});
    expect(link()).not.toBeInTheDocument();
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
  const stubMotion = (reduce: boolean, mobile = false) =>
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(max-width: 639px)' ? mobile : reduce,
      })),
    );

  const animationRequest = (scene: string) =>
    [
      `/images/konular/${scene}-hareket.webp`,
      { priority: 'low', signal: expect.any(AbortSignal) },
    ] as const;

  /** Ortamdaki sahte gözlemci bildirim vermez; görünme oranını test bildirir. */
  const stubVisibility = () => {
    let report: (ratio: number) => void = () => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          report = (intersectionRatio) =>
            callback(
              [{ intersectionRatio } as IntersectionObserverEntry],
              this as unknown as IntersectionObserver,
            );
        }
        observe() {}
        disconnect() {}
      },
    );
    return (ratio: number) => act(async () => report(ratio));
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'connection');
  });

  it('görsel görününce bir kez oynatır, başka görsele geçince yeniden', async () => {
    const fetchMock = stubFetch();
    stubMotion(false);
    const see = stubVisibility();
    const { rerender } = render(<WeekVisual scene="aci5" alt="Açı" />);
    await see(1);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      ...animationRequest('aci5'),
    );
    expect(screen.getByTestId('week-animation')).toHaveAttribute(
      'src',
      'blob:animasyon',
    );

    rerender(<WeekVisual scene="cizim5" alt="Çizim" />);
    await see(1);
    expect(fetchMock).toHaveBeenLastCalledWith(...animationRequest('cizim5'));
  });

  it('dar ekranda yalnız mevcut hafif veri6 animasyonunu seçer, tekrar için önbelleğe alır', async () => {
    const fetchMock = stubFetch();
    stubMotion(false, true);
    const see = stubVisibility();
    const { rerender } = render(<WeekVisual scene="veri6" alt="Veri" />);
    await see(1);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      '/images/konular/veri6-hareket-mobil.webp',
      { priority: 'low', signal: expect.any(AbortSignal) },
    );
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Oynat' }));
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    rerender(<WeekVisual scene="aci5" alt="Açı" />);
    await see(1);
    expect(fetchMock).toHaveBeenLastCalledWith(...animationRequest('aci5'));
  });

  it('geniş ekranda özgün animasyonu kullanır', async () => {
    const fetchMock = stubFetch();
    stubMotion(false);
    const see = stubVisibility();
    render(<WeekVisual scene="veri6" alt="Veri" />);
    await see(1);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      ...animationRequest('veri6'),
    );
  });

  it('mobil dosya yoksa özgün animasyonla oynatmayı korur', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValueOnce({ ok: false });
    stubMotion(false, true);
    const see = stubVisibility();
    render(<WeekVisual scene="veri6" alt="Veri" />);
    await see(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith(...animationRequest('veri6'));
    expect(screen.getByTestId('week-animation')).toBeInTheDocument();
  });

  it('konu değişince indirilmekte olan eski animasyonu iptal eder', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementationOnce(() => new Promise(() => {}));
    stubMotion(false);
    const see = stubVisibility();
    const { rerender } = render(<WeekVisual scene="aci5" alt="Açı" />);
    await see(1);
    const signal = fetchMock.mock.calls[0]?.[1]?.signal as AbortSignal;
    expect(signal).toBeDefined();
    expect(signal.aborted).toBe(false);

    rerender(<WeekVisual scene="cizim5" alt="Çizim" />);
    expect(signal.aborted).toBe(true);
    await see(1);
    expect(screen.getByTestId('week-animation')).toBeInTheDocument();
  });

  it('aynı animasyon indirilirken oynata tekrar basmak yeni istek açmaz', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementationOnce(() => new Promise(() => {}));
    stubMotion(false);
    const see = stubVisibility();
    render(<WeekVisual scene="aci5" alt="Açı" />);
    await see(1);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Oynat' }));
    });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('görsel kaldırılırken devam eden dosya indirmesini iptal eder', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValueOnce({
      ok: true,
      blob: () => new Promise(() => {}),
    });
    stubMotion(false);
    const see = stubVisibility();
    const { unmount } = render(<WeekVisual scene="aci5" alt="Açı" />);
    await see(1);
    const signal = fetchMock.mock.calls[0]?.[1]?.signal as AbortSignal;
    expect(signal).toBeDefined();
    unmount();
    expect(signal.aborted).toBe(true);
  });

  it('görsel yeterince görünmeden animasyonu başlatmaz', async () => {
    const fetchMock = stubFetch();
    stubMotion(false);
    const see = stubVisibility();
    render(<WeekVisual scene="aci5" alt="Açı" />);
    await see(0.1);
    expect(fetchMock).not.toHaveBeenCalled();

    await see(1);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('veri tasarrufunda kendiliğinden oynatmaz, istenince oynatır', async () => {
    const fetchMock = stubFetch();
    stubMotion(false);
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { saveData: true },
    });
    await act(async () => {
      render(<WeekVisual scene="aci5" alt="Açı" />);
    });
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Oynat' }));
    });
    expect(fetchMock).toHaveBeenCalledOnce();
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
