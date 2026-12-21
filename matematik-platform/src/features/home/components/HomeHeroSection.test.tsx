import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import type { AppUser } from '@/types';
import { HomeHeroSection } from './HomeHeroSection';
import type { CurriculumCardInput } from './HomeWeeklyCurriculumSection';

const weeklyItems: readonly CurriculumCardInput[] = [
  {
    grade: 5,
    unit: 'Sayılar',
    topic: 'Doğal sayılar',
    outcomeCode: 'MAT.5.1.1',
    outcomeSummary: 'Doğal sayıları oku.',
  },
  {
    grade: 6,
    unit: 'Geometrik nicelikler',
    topic: 'Uzunluk ölçme',
    outcomeCode: 'MAT.6.1.8',
    outcomeSummary: 'Metreyi santimetreye çevir.',
    period: 'upcoming',
    shortDateLabel: '14–18 Aralık',
    periodBadgeLabel: 'Sıradaki hafta · 14–18 Aralık',
  },
  {
    grade: 7,
    unit: 'Geometrik nicelikler',
    topic: 'Prizmanın yüzey alanı',
    outcomeCode: 'MAT.7.4.2',
    outcomeSummary: 'Prizmanın açınımını çiz.',
  },
  {
    grade: 8,
    unit: 'Sayılar ve işlemler',
    topic: 'Kareköklü ifadeler',
    outcomeCode: 'M.8.1.3.5',
    outcomeSummary: 'Kareköklü ifadeleri topla.',
  },
];

const student: AppUser = {
  id: 'student-1',
  name: 'Öğrenci',
  email: 'student@example.test',
  grade: 6,
};

type Summary = NonNullable<ComponentProps<typeof HomeHeroSection>['summary']>;
const emptySummary: Summary = {
  authenticated: true,
  userId: student.id,
  grade: 6,
  primaryAssignment: null,
  activePendingCount: 0,
  staleOverdueCount: 0,
  returnedAssignment: null,
  unreadSharedDocsCount: 0,
};
const pendingSummary: Summary = {
  ...emptySummary,
  primaryAssignment: {
    id: 'assignment-1',
    title: 'Kesirlerle dört işlem',
    description: 'Kesirlerle işlem problemlerini çöz.',
    unitOrTopic: 'Kesirler',
    dueAt: null,
    badgeLabel: 'Ödev · Yarın teslim',
    isOverdue: false,
    href: '/odevler?assignmentId=assignment-1',
  },
  activePendingCount: 3,
};

afterEach(() => window.localStorage.clear());

describe('HomeHeroSection', () => {
  it('misafir sınıfı değişince konuyu ve yaprak testi bağlantısını günceller', () => {
    render(<HomeHeroSection user={null} weeklyItems={weeklyItems} />);

    const picker = within(screen.getByRole('group', { name: 'Sınıfını seç' }));
    expect(
      picker.getByRole('button', { name: '6. Sınıf', pressed: true }),
    ).toBeInTheDocument();

    for (const item of weeklyItems) {
      fireEvent.click(
        picker.getByRole('button', { name: `${item.grade}. Sınıf` }),
      );
      expect(picker.getByRole('button', { pressed: true })).toHaveTextContent(
        `${item.grade}. Sınıf`,
      );
      expect(
        screen.getByRole('heading', { level: 1, name: item.topic }),
      ).toBeInTheDocument();
      const link = screen.getByRole('link', { name: 'Yaprak testleri gör' });
      const url = new URL(
        link.getAttribute('href') ?? '',
        window.location.href,
      );
      expect(url.pathname).toBe('/icerikler');
      expect(url.searchParams.get('type')).toBe('yaprak-test');
      expect(url.searchParams.get('grade')).toBe(String(item.grade));
      expect(url.searchParams.get('q')).toBe(item.topic);
    }

    expect(window.localStorage.getItem('ugurhoca-guest-grade')).toBe('8');
    expect(
      screen.getByRole('link', { name: 'Giriş yapmadan soru ve oyun dene' }),
    ).toHaveAttribute('href', '/deneme-salonu');
  });

  it('tarayıcıdaki misafir sınıfını açılışta geri yükler', () => {
    window.localStorage.setItem('ugurhoca-guest-grade', '7');
    render(<HomeHeroSection user={null} weeklyItems={weeklyItems} />);
    expect(
      screen.getByRole('button', { name: '7. Sınıf', pressed: true }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Prizmanın yüzey alanı' }),
    ).toBeInTheDocument();
  });

  it('oturum ipucu varken misafir seçicisi yerine nötr iskeleti gösterir', () => {
    render(<HomeHeroSection user={null} hasAuthHint summaryStatus="loading" />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Çalışma ekranı hazırlanıyor',
    );
    expect(
      screen.queryByRole('group', { name: 'Sınıfını seç' }),
    ).not.toBeInTheDocument();
  });

  it('oturum ipucu olmayan ziyaretçide yükleme sırasında kartı gizlemez', () => {
    render(<HomeHeroSection user={null} summaryStatus="loading" />);
    expect(screen.getByRole('group', { name: 'Sınıfını seç' })).toBeVisible();
  });

  it('ödevli öğrencide ödevi öne alır ve haftalık konuyu altta ayrı bağlantıda sunar', () => {
    render(
      <HomeHeroSection
        user={student}
        summary={pendingSummary}
        summaryStatus="ready"
        weeklyItems={weeklyItems}
      />,
    );

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Kesirlerle dört işlem',
    });
    expect(screen.getByText('Ödev · Yarın teslim')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ödevi aç' })).toHaveAttribute(
      'href',
      '/odevler?assignmentId=assignment-1',
    );
    expect(
      screen.getByRole('link', { name: '3 ödevin tümünü gör' }),
    ).toHaveAttribute('href', '/odevler');
    const weeklyLink = screen.getByRole('link', {
      name: /Sıradaki hafta · 14–18 Aralık Uzunluk ölçme/,
    });
    expect(heading.compareDocumentPosition(weeklyLink)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(weeklyLink).toHaveAttribute(
      'href',
      '/icerikler?type=yaprak-test&grade=6&q=Uzunluk+%C3%B6l%C3%A7me',
    );
  });

  it('bekleyen ödev yoksa kendi sınıfının haftalık konusunu ve geri bildirimleri gösterir', () => {
    const summary = {
      ...emptySummary,
      returnedAssignment: {
        id: 'returned-1',
        title: 'Kesir çalışması',
        href: '/odevler?assignmentId=returned-1',
      },
      unreadSharedDocsCount: 2,
    };
    render(
      <HomeHeroSection
        user={student}
        summary={summary}
        summaryStatus="ready"
        weeklyItems={weeklyItems}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Uzunluk ölçme' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Metreyi santimetreye çevir.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tüm konular' })).toHaveAttribute(
      'href',
      '/icerikler?grade=6',
    );
    expect(
      screen.queryByRole('link', { name: 'Ödevi aç' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('Öğretmen teslimini inceledi: Kesir çalışması'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Teslimi incele' }),
    ).toHaveAttribute('href', '/odevler?assignmentId=returned-1');
    expect(
      screen.getByText('Uğur Hoca sana 2 yeni belge gönderdi'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Profilde aç' })).toHaveAttribute(
      'href',
      '/profil',
    );
  });

  it('ödev özeti hatasında haftalık konuyu korur ve yeniden denemeye izin verir', () => {
    const onReloadSummary = vi.fn();
    render(
      <HomeHeroSection
        user={student}
        summaryStatus="error"
        onReloadSummary={onReloadSummary}
        weeklyItems={weeklyItems}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Uzunluk ölçme' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Ödevin yok')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Ödevlerini getiremedik',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Yeniden dene' }));
    expect(onReloadSummary).toHaveBeenCalledOnce();
  });

  it('öğretmenin sınıf önizlemesini misafir tercihinden bağımsız değiştirir', () => {
    window.localStorage.setItem('ugurhoca-guest-grade', '5');
    render(
      <HomeHeroSection
        user={{ ...student, role: 'admin' }}
        weeklyItems={weeklyItems}
      />,
    );

    expect(screen.getByText('Öğretmen görünümü')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Yönetim paneli' }),
    ).toHaveAttribute('href', '/admin');
    const picker = within(
      screen.getByRole('group', { name: 'Sınıf önizlemesi' }),
    );
    fireEvent.click(picker.getByRole('button', { name: '8. Sınıf' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Kareköklü ifadeler' }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem('ugurhoca-guest-grade')).toBe('5');
  });

  it('kompakt hızlı araç düğmelerinden modalleri açar', () => {
    const onOpenCalculator = vi.fn();
    const onOpenPomodoro = vi.fn();
    const onOpenFlashcards = vi.fn();
    const onOpenScratchpad = vi.fn();
    render(
      <HomeHeroSection
        user={null}
        {...{
          onOpenCalculator,
          onOpenPomodoro,
          onOpenFlashcards,
          onOpenScratchpad,
        }}
      />,
    );

    const tools = within(
      screen.getByRole('navigation', { name: 'Hızlı araçlar' }),
    );
    expect(tools.getByRole('link', { name: 'Hızlı araçlar' })).toHaveAttribute(
      'href',
      '/araclar',
    );
    fireEvent.click(tools.getByRole('button', { name: 'LGS Puan' }));
    fireEvent.click(tools.getByRole('button', { name: 'Pomodoro' }));
    fireEvent.click(tools.getByRole('button', { name: 'Formül Kartları' }));
    fireEvent.click(tools.getByRole('button', { name: 'İşlem Tahtası' }));
    expect(onOpenCalculator).toHaveBeenCalledWith('lgs');
    expect(onOpenPomodoro).toHaveBeenCalledOnce();
    expect(onOpenFlashcards).toHaveBeenCalledOnce();
    expect(onOpenScratchpad).toHaveBeenCalledOnce();
  });

  it('etkin test sayısı 0 iken test kartında yakında mesajı gösterir ve yaprak testlere götürür', () => {
    render(
      <HomeHeroSection
        user={null}
        weeklyItems={weeklyItems}
        activeQuizCount={0}
      />,
    );

    const card = screen.getByRole('link', {
      name: /Yakında · Yeni testler hazırlanıyor/i,
    });
    expect(card).toHaveAttribute('href', '/icerikler?type=yaprak-test');
  });

  it('etkin test sayısı 0 dan büyük veya null iken bugünkü testler bağlantısını korur', () => {
    const { rerender } = render(
      <HomeHeroSection
        user={null}
        weeklyItems={weeklyItems}
        activeQuizCount={2}
      />,
    );

    expect(
      screen.getByRole('link', {
        name: /Çevrim içi testler\s*Giriş yaparak çöz/i,
      }),
    ).toHaveAttribute('href', '/testler');

    rerender(
      <HomeHeroSection
        user={student}
        weeklyItems={weeklyItems}
        activeQuizCount={null}
      />,
    );

    expect(
      screen.getByRole('link', { name: /Çevrim içi testler\s*Kendini dene/i }),
    ).toHaveAttribute('href', '/testler');
  });
});
