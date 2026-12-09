import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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
    expect(screen.getByText('Çarpım Yarışı')).toBeInTheDocument();
    expect(screen.getByText('Kesir Pizzacısı')).toBeInTheDocument();
    expect(screen.getByText('Sayı Düellosu')).toBeInTheDocument();
    expect(screen.getByText('Balon Patlatma')).toBeInTheDocument();

    // 4. Pratik Araçlar
    expect(screen.getByText('LGS Puan & Net Hesaplama')).toBeInTheDocument();
    expect(screen.getByText('Odak Pomodoro Sayacı')).toBeInTheDocument();
    expect(screen.getByText('Karalama & İşlem Tahtası')).toBeInTheDocument();
  });

  it('iki tamamlayıcı kartı ve beş ana sayfa görselini gösterir', () => {
    render(<HomeHeroSection {...defaultProps} />);

    expect(screen.getByRole('link', { name: 'Canlı Derslere Git' })).toHaveAttribute(
      'href',
      '/canli-ders',
    );
    expect(screen.getByRole('link', { name: 'Deneme Salonunu Aç' })).toHaveAttribute(
      'href',
      '/deneme-salonu',
    );

    const illustrations = [
      ['hero-math-studio', 'Pergel, cetvel, defter ve saydam geometrik cisimler', '960', '720'],
      ['feature-weekly-plan', 'Çalışma kâğıtları, işaretli takvim, kalem ve kum saati', '800', '600'],
      ['feature-math-games', 'Yeşil oyun kumandası, kesir dilimleri ve mor küp', '800', '600'],
      ['feature-live-lesson', 'Parabol ve üçgen çizimleri bulunan dijital tahta ve kamera simgesi', '800', '600'],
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
