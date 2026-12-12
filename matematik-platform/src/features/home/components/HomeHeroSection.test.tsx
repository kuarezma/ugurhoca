import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { HomeHeroSection } from './HomeHeroSection';

describe('HomeHeroSection', () => {
  const defaultProps = {
    user: null,
    onOpenFlashcards: vi.fn(),
    onOpenScratchpad: vi.fn(),
    onOpenCalculator: vi.fn(),
    onOpenPomodoro: vi.fn(),
    onOpenCheatSheet: vi.fn(),
  };

  it('sınıf seçimini kompakt bir grupta ve içerik kartlarından önce sunar', () => {
    render(<HomeHeroSection {...defaultProps} />);

    const grades = screen.getByRole('region', { name: 'Sınıfını seç' });
    const gradeLinks = within(grades).getAllByRole('link');
    expect(gradeLinks.map((link) => link.getAttribute('href'))).toEqual(
      [5, 6, 7, 8].map(
        (grade) => `/icerikler?type=yaprak-test&grade=${grade}`,
      ),
    );
    expect(gradeLinks[0]).toHaveClass('min-h-24', 'sm:min-h-36');
    const firstPortal = screen.getByRole('link', {
      name: 'Yaprak Testler ve Ders İçerikleri',
    });
    expect(
      grades.compareDocumentPosition(firstPortal),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('misafir denemesi için örnek soruları, çözümleri ve 60 saniyelik oyunu tanıtır', () => {
    render(<HomeHeroSection {...defaultProps} />);

    const link = screen.getByRole('link', { name: /Misafir Deneme Salonu/i });
    expect(link).toHaveAttribute('href', '/deneme-salonu');
    expect(link).toHaveTextContent(
      /örnek soruları.*adım adım çözümleri.*60 saniyelik zihin oyunu/i,
    );
    expect(link).not.toHaveTextContent(/tempo|süre analizi/i);
  });

  it('renders Yaprak Testler, Oyunlar Dünyası, Sınıf Kartları ve Pratik Araçlar', () => {
    render(<HomeHeroSection {...defaultProps} />);

    // 1. En üstteki iki süper aksiyon kartı
    expect(screen.getByText('Yaprak Testler & İçerikler')).toBeInTheDocument();
    expect(screen.getByText('Matematik Oyunları Dünyası')).toBeInTheDocument();

    const testLink = screen.getByRole('link', { name: /Yaprak Testler ve Ders İçerikleri/i });
    expect(testLink).toHaveAttribute('href', '/icerikler?type=yaprak-test');

    const gamesLink = screen.getByRole('link', { name: /Matematik Oyunları Dünyası/i });
    expect(gamesLink).toHaveAttribute('href', '/oyunlar');

    // 2. 5, 6, 7 ve 8. Sınıf kartları
    expect(screen.getByText('5. Sınıf Matematik')).toBeInTheDocument();
    expect(screen.getByText('6. Sınıf Matematik')).toBeInTheDocument();
    expect(screen.getByText('7. Sınıf Matematik')).toBeInTheDocument();
    expect(screen.getAllByText('8. Sınıf (LGS)')[0]).toBeInTheDocument();

    // 3. Popüler Oyunlar
    expect(screen.getByText('Çarpım Tablosu')).toBeInTheDocument();
    expect(screen.getByText('Pizza Ustası')).toBeInTheDocument();
    expect(screen.getByText('Matematik Düellosu')).toBeInTheDocument();
    expect(screen.getByText('Balon Patlatma')).toBeInTheDocument();

    // 4. Pratik Araçlar
    expect(screen.getByText('LGS Puan & Net Hesaplama')).toBeInTheDocument();
    expect(screen.getByText('Odak Pomodoro Sayacı')).toBeInTheDocument();
    expect(screen.getByText('Karalama & İşlem Tahtası')).toBeInTheDocument();
  });

  it('iki tamamlayıcı kartı ve beş ana sayfa görselini gösterir', () => {
    render(<HomeHeroSection {...defaultProps} />);

    expect(
      screen.getByRole('link', { name: /Canlı Dersler/i }),
    ).toHaveAttribute('href', '/canli-ders');
    expect(
      screen.getByRole('link', { name: /Deneme Salonu/i }),
    ).toHaveAttribute('href', '/deneme-salonu');

    const illustrations = [
      ['hero-math-studio', 'Pergel, cetvel, defter ve saydam geometrik cisimler', '960', '720'],
      ['feature-weekly-plan', 'Çalışma kâğıtları, mavi kalem ve yeşil onay rozeti', '800', '600'],
      ['feature-math-games', 'Yeşil oyun kumandası, kesir dilimleri ve mor küp', '800', '600'],
      ['feature-live-lesson', 'Dik üçgen ve koordinat ekseni bulunan dijital tahta, kamera ve ampul simgesi', '800', '600'],
      ['feature-exam-hall', 'Mor kronometre ve onay işaretli deneme kontrol listesi', '800', '600'],
    ];

    expect(screen.getAllByRole('img')).toHaveLength(illustrations.length);
    for (const [file, alt, width, height] of illustrations) {
      const image = screen.getByRole('img', { name: alt });
      const url = new URL(image.getAttribute('src') ?? '', window.location.href);

      expect(url.searchParams.get('url') ?? url.pathname).toBe(
        `/images/home/${file}.webp`,
      );
      expect(image).toHaveAttribute('width', width);
      expect(image).toHaveAttribute('height', height);
      expect(image.getAttribute('sizes')?.trim()).toBeTruthy();
      expect(image).toHaveClass('dark:brightness-90');
    }
  });

  it('triggers tool modals when tool buttons are clicked', () => {
    render(<HomeHeroSection {...defaultProps} />);

    // LGS Puan Hesaplama
    const lgsBtn = screen.getByText('LGS Puan & Net Hesaplama');
    fireEvent.click(lgsBtn);
    expect(defaultProps.onOpenCalculator).toHaveBeenCalledWith('lgs');

    // Odak Pomodoro Sayacı
    const pomodoroBtn = screen.getByText('Odak Pomodoro Sayacı');
    fireEvent.click(pomodoroBtn);
    expect(defaultProps.onOpenPomodoro).toHaveBeenCalled();

    // Karalama Tahtası
    const scratchpadBtn = screen.getByText('Karalama & İşlem Tahtası');
    fireEvent.click(scratchpadBtn);
    expect(defaultProps.onOpenScratchpad).toHaveBeenCalled();
  });
});
