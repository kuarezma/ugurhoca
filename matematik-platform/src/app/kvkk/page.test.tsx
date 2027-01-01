import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  DATA_CONTROLLER_EMAIL,
  DATA_CONTROLLER_NAME,
  LEGAL_LAST_UPDATED_LABEL,
  LEGAL_TEXT_VERSION,
} from '@/lib/legal';
import KvkkPage from './page';

vi.mock('@/components/SitePageNavigation', () => ({
  SitePageNavigation: () => null,
}));

describe('KvkkPage (/kvkk)', () => {
  it('renders legal metadata constants and controller details', () => {
    const { container } = render(<KvkkPage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /kvkk aydınlatma metni/i,
    );
    expect(
      screen.getByText(new RegExp(LEGAL_LAST_UPDATED_LABEL)),
    ).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(LEGAL_TEXT_VERSION)),
    ).toBeInTheDocument();
    expect(screen.getAllByText(DATA_CONTROLLER_NAME).length).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', { name: DATA_CONTROLLER_EMAIL }).length,
    ).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(
      /okul müdürü|özel ders|bireysel kurs/i,
    );
  });

  it('reflects real data inventory, legal bases, processors, retention, and 30-day response', () => {
    const { container } = render(<KvkkPage />);
    const text = container.textContent ?? '';

    expect(text).toMatch(/@ugurhoca\.local/);
    expect(text).toMatch(/consent_records/);
    expect(text).toMatch(/parental_ack/);
    expect(text).toMatch(/adult_ack/);
    expect(text).toMatch(/password_reset_requests/);
    expect(text).toMatch(/student_activity_events/);
    expect(text).toMatch(/support-attachments/);
    expect(text).toMatch(/auth_event_counts/);
    expect(text).toMatch(/game_aliases/);
    expect(text).toMatch(/quiz_results/);

    for (const basis of ['5/2-c', '5/2-ç', '5/2-f', '5/1']) {
      expect(text).toContain(basis);
    }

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
    expect(text).toMatch(/Akademik yıl \+ 2 yıl/);
    expect(text).toMatch(/30 \(otuz\) gün/);
  });
});
