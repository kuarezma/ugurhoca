import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { HomeSupportLockedState } from './HomeSupportLockedState';

it('ziyaretçiye giriş ve kayıt bağlantısı verir', () => {
  render(<HomeSupportLockedState />);
  expect(screen.getByRole('link', { name: 'Giriş yap' })).toHaveAttribute(
    'href',
    '/giris',
  );
  expect(screen.getByRole('link', { name: 'Ücretsiz Katıl' })).toHaveAttribute(
    'href',
    '/kayit',
  );
});

it('giriş yapmış öğretmenden yeniden giriş istemez', () => {
  render(<HomeSupportLockedState isAdmin />);
  expect(screen.queryByText(/giriş yapman gerekiyor/)).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Yönetim paneli' })).toHaveAttribute(
    'href',
    '/admin',
  );
});
