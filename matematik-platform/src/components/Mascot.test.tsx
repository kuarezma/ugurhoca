import { existsSync } from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MASCOT_POSES, Mascot } from './Mascot';

describe('Mascot', () => {
  it.each(MASCOT_POSES)('%s pozunun görsel dosyası vardır', (pose) => {
    expect(
      existsSync(
        path.join(process.cwd(), 'public/images/maskot', `${pose}.webp`),
      ),
    ).toBe(true);
  });

  it('pozun görselini istenen boyda ve açıklamasıyla gösterir', () => {
    render(<Mascot pose="study" size={200} ariaLabel="Kitap okuyan maskot" />);

    const image = screen.getByRole('img', { name: 'Kitap okuyan maskot' });
    expect(decodeURIComponent(image.getAttribute('src') ?? '')).toContain(
      '/images/maskot/study.webp',
    );
    expect(image).toHaveAttribute('width', '200');
    expect(image).toHaveAttribute('height', '200');
  });
});
