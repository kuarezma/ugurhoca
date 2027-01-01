import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, it, expect, vi } from 'vitest';

const authMocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
  updateUser: vi.fn(),
}));

vi.mock('@/lib/supabase/client', () => ({
  supabase: { auth: authMocks },
}));

import ChangePasswordForm from './ChangePasswordForm';

describe('ChangePasswordForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authMocks.getUser.mockResolvedValue({
      data: { user: { email: 'student@example.com' } },
    });
    authMocks.signInWithPassword.mockResolvedValue({ error: null });
    authMocks.updateUser.mockResolvedValue({ error: null });
  });

  it('mevcut şifre alanı varsayılan olarak gizlidir ve göz düğmesiyle açılıp kapanır', () => {
    render(<ChangePasswordForm />);
    const input = screen.getByLabelText('Mevcut Şifre');
    expect(input).toHaveAttribute('type', 'password');

    fireEvent.click(
      screen.getByRole('button', { name: 'Mevcut şifreyi göster' }),
    );
    expect(input).toHaveAttribute('type', 'text');

    fireEvent.click(
      screen.getByRole('button', { name: 'Mevcut şifreyi gizle' }),
    );
    expect(input).toHaveAttribute('type', 'password');
  });

  it('yeni şifre alanında güçlendirilmiş politika placeholder ve doğrulamasını uygular', async () => {
    render(<ChangePasswordForm />);
    const newInput = screen.getByLabelText('Yeni Şifre');
    expect(newInput).toHaveAttribute(
      'placeholder',
      'En az 8 karakter (harf ve rakam)',
    );

    fireEvent.change(screen.getByLabelText('Mevcut Şifre'), {
      target: { value: '123456' },
    });
    fireEvent.change(newInput, { target: { value: 'abcdefg' } });
    fireEvent.change(screen.getByLabelText('Yeni Şifre Tekrar'), {
      target: { value: 'abcdefg' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Şifreyi Güncelle' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Şifre en az 8 karakter olmalı.',
    );
    expect(authMocks.updateUser).not.toHaveBeenCalled();

    fireEvent.change(newInput, { target: { value: 'abcdefgh' } });
    fireEvent.change(screen.getByLabelText('Yeni Şifre Tekrar'), {
      target: { value: 'abcdefgh' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Şifreyi Güncelle' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Şifre en az bir rakam içermeli.',
    );
    expect(authMocks.updateUser).not.toHaveBeenCalled();
  });

  it('eski 6 karakterli mevcut şifreyi kabul edip güçlü yeni şifreyi kaydeder', async () => {
    render(<ChangePasswordForm />);
    fireEvent.change(screen.getByLabelText('Mevcut Şifre'), {
      target: { value: '123456' },
    });
    fireEvent.change(screen.getByLabelText('Yeni Şifre'), {
      target: { value: 'YeniSifre9' },
    });
    fireEvent.change(screen.getByLabelText('Yeni Şifre Tekrar'), {
      target: { value: 'YeniSifre9' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Şifreyi Güncelle' }));

    await waitFor(() =>
      expect(authMocks.signInWithPassword).toHaveBeenCalledWith({
        email: 'student@example.com',
        password: '123456',
      }),
    );
    expect(authMocks.updateUser).toHaveBeenCalledWith({
      password: 'YeniSifre9',
    });
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Şifren başarıyla güncellendi.',
    );
  });
});
