import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Spatial3DRush } from './Spatial3DRush';

vi.mock('@/features/games/utils/gameAudio', () => ({
  gameAudio: {
    playCorrect: vi.fn(),
    playWrong: vi.fn(),
  },
}));

describe('Spatial3DRush', () => {
  it('renders track selection, starts a 3D spatial round, and accepts option clicks', () => {
    const onScore = vi.fn();
    render(<Spatial3DRush onScore={onScore} scoreMultiplier={1} />);

    expect(screen.getByText('3B Uzamsal Hız Yarışı')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /5\. Sınıf/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /8\. Sınıf & LGS/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /5\. Sınıf/i }));
    fireEvent.click(screen.getByRole('button', { name: /Yarışı Başlat/i }));

    expect(screen.getByText(/90 sn/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Seçenek A' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Seçenek D' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Seçenek A' }));
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
