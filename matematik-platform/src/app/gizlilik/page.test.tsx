import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  DATA_CONTROLLER_EMAIL,
  DATA_CONTROLLER_NAME,
  LEGAL_LAST_UPDATED_LABEL,
  LEGAL_TEXT_VERSION,
} from '@/lib/legal';
import GizlilikPage from './page';

vi.mock('@/components/SitePageNavigation', () => ({
  SitePageNavigation: () => null,
}));

describe('GizlilikPage (/gizlilik)', () => {
  it('renders legal metadata constants and privacy guardrails', () => {
    const { container } = render(<GizlilikPage />);
    const text = container.textContent ?? '';

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /gizlilik politikası/i,
    );
    expect(
      screen.getByText(new RegExp(LEGAL_LAST_UPDATED_LABEL)),
    ).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(LEGAL_TEXT_VERSION)),
    ).toBeInTheDocument();
    expect(screen.getByText(DATA_CONTROLLER_NAME)).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: DATA_CONTROLLER_EMAIL }).length,
    ).toBeGreaterThan(0);

    expect(text).not.toMatch(
      /okul müdürü|özel ders|bireysel kurs|abonelik|ücretli paket|premium/i,
    );
    expect(text).toMatch(/@ugurhoca\.local/);
    for (const provider of [
      'Supabase',
      'Vercel',
      'Upstash',
      'Google',
      'Resend',
      'LiveKit Cloud',
      'Sentry',
    ]) {
      expect(text).toContain(provider);
    }
    expect(text).toMatch(/90 gün/);
    expect(text).toMatch(/12 ay \(365 gün\)/);
    expect(text).toMatch(/akademik yıl \+ 2 yıl/i);
    expect(text).toMatch(/30 \(otuz\) gün/);
  });

  it('links to cookie policy and kvkk pages', () => {
    render(<GizlilikPage />);

    expect(
      screen.getByRole('link', { name: /çerez politikası/i }),
    ).toHaveAttribute('href', '/cerez');
    expect(
      screen.getByRole('link', { name: /kvkk aydınlatma metni/i }),
    ).toHaveAttribute('href', '/kvkk');
  });
});
