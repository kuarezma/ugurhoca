import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HomeNavbar } from './HomeNavbar';

vi.mock('@/components/ThemeSelectorDropdown', () => ({
  ThemeSelectorDropdown: () => null,
}));

vi.mock('@/components/ThemeToggle', () => ({
  ThemeToggle: () => null,
}));

vi.mock('./HomeNavbarNotificationBell', () => ({
  HomeNavbarNotificationBell: () => null,
}));

vi.mock('./HomeNavbarMessagesButton', () => ({
  HomeNavbarMessagesButton: () => <button type="button">Mesajlar</button>,
}));

describe('HomeNavbar', () => {
  it('üst menüyü alt menüden ayıran bir erişilebilir ad verir', () => {
    render(<HomeNavbar user={null} onLogout={vi.fn()} />);

    expect(
      screen.getByRole('navigation', { name: 'Ana menü' }),
    ).toContainElement(screen.getByRole('button', { name: 'Menüyü aç' }));
  });

  it('masaüstünde ve açılır menüde ana bağlantıları aynı sırayla gösterir', () => {
    render(<HomeNavbar user={null} onLogout={vi.fn()} />);

    const expected = [
      'İçerikler',
      'Testler',
      'Oyunlar',
      'Araçlar',
      'Rehberlik',
    ];
    const desktopContents = screen.getByRole('link', { name: 'İçerikler' });
    expect(desktopContents).toHaveAttribute('href', '/icerikler');
    expect(screen.getAllByRole('link').slice(1, 6)).toEqual(
      expected.map((name) => screen.getByRole('link', { name })),
    );

    const toggle = screen.getByRole('button', { name: 'Menüyü aç' });
    fireEvent.click(toggle);
    const panel = document.getElementById(
      toggle.getAttribute('aria-controls')!,
    );
    expect(within(panel!).getAllByRole('link').slice(0, 5)).toEqual(
      expected.map((name) => within(panel!).getByRole('link', { name })),
    );
  });

  it('oturum açan kullanıcıya mesaj, profil ve arama kontrollerini sunar', () => {
    render(
      <HomeNavbar
        user={{
          id: 'test',
          name: 'Deneme',
          email: 'test@example.test',
          grade: 8,
        }}
        onLogout={vi.fn()}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Mesajlar' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Profilim' })).toHaveAttribute(
      'href',
      '/profil',
    );
    expect(
      screen.getAllByRole('button', { name: 'Konu veya test ara' }),
    ).toHaveLength(2);
  });

  it('Escape ile açık menüyü kapatıp odağı menü düğmesine döndürür', () => {
    render(<HomeNavbar user={null} onLogout={vi.fn()} />);

    const toggle = screen.getByRole('button', { name: 'Menüyü aç' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const panel = document.getElementById(
      toggle.getAttribute('aria-controls') ?? '',
    );
    if (!panel) throw new Error('Mobil menü paneli bulunamadı.');
    expect(panel).toBeVisible();
    const link = within(panel).getByRole('link', { name: 'Oyunlar' });
    link.focus();
    expect(link).toHaveFocus();

    fireEvent.keyDown(link, { key: 'Escape' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAccessibleName('Menüyü aç');
    expect(toggle).toHaveFocus();
    expect(panel).not.toBeInTheDocument();
  });

  it('menü dışında Escape kullanıldığında odağa müdahale etmez', () => {
    render(
      <>
        <HomeNavbar user={null} onLogout={vi.fn()} />
        <button type="button">Sayfa eylemi</button>
      </>,
    );

    const toggle = screen.getByRole('button', { name: 'Menüyü aç' });
    fireEvent.click(toggle);
    const outsideButton = screen.getByRole('button', { name: 'Sayfa eylemi' });
    outsideButton.focus();
    fireEvent.keyDown(outsideButton, { key: 'Escape' });

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(outsideButton).toHaveFocus();
  });
});
