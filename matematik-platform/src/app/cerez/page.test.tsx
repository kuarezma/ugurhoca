import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import {
  DATA_CONTROLLER_EMAIL,
  DATA_CONTROLLER_NAME,
  LEGAL_LAST_UPDATED_LABEL,
  LEGAL_TEXT_VERSION,
} from '@/lib/legal';
import CerezPage from './page';

vi.mock('@/components/SitePageNavigation', () => ({
  SitePageNavigation: () => null,
}));

describe('CerezPage (/cerez)', () => {
  it('renders cookie policy title, version, and controller contact', () => {
    render(<CerezPage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /çerez politikası/i,
    );
    expect(
      screen.getByText(new RegExp(LEGAL_LAST_UPDATED_LABEL)),
    ).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(LEGAL_TEXT_VERSION)),
    ).toBeInTheDocument();
    expect(screen.getByText(DATA_CONTROLLER_NAME)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: DATA_CONTROLLER_EMAIL }),
    ).toHaveAttribute('href', `mailto:${DATA_CONTROLLER_EMAIL}`);
  });

  it('explains required cookies, localStorage preferences, and consent-gated Speed Insights', () => {
    render(<CerezPage />);

    expect(
      screen.getAllByText(/zorunlu oturum çerezleri/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(/ugurhoca_access_token/i)).toBeInTheDocument();
    expect(screen.getByText(/ugurhoca_auth_snapshot/i)).toBeInTheDocument();
    expect(screen.getByText(/ugurhoca:cookie-consent/i)).toBeInTheDocument();
    expect(screen.getByText(/Vercel Speed Insights/i)).toBeInTheDocument();
    expect(screen.getAllByText(/accepted/i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/reklam veya üçüncü taraf takip çerezi/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /çerez tercihini yönet/i }),
    ).toBeInTheDocument();
    const section = document.getElementById('cerez-tercihini-yonet')!;
    expect(
      within(section).getByRole('button', {
        name: 'Çerez tercihimi değiştir',
      }),
    ).toBeInTheDocument();
  });

  it('contains links to privacy policy and kvkk', () => {
    render(<CerezPage />);

    expect(
      screen.getByRole('link', { name: /gizlilik politikası/i }),
    ).toHaveAttribute('href', '/gizlilik');
    expect(
      screen.getByRole('link', { name: /kvkk aydınlatma metni/i }),
    ).toHaveAttribute('href', '/kvkk');
  });
});
