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

describe('HomeNavbar', () => {
  it('üst menüyü alt menüden ayıran bir erişilebilir ad verir', () => {
    render(<HomeNavbar user={null} onLogout={vi.fn()} />);

    expect(screen.getByRole('navigation', { name: 'Ana menü' })).toContainElement(
      screen.getByRole('button', { name: 'Menüyü aç' }),
    );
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
    const link = within(panel).getByRole('link', { name: /Matematik Oyunları/i });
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
