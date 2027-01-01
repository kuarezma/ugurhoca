import { act, render, screen } from '@testing-library/react';
import { computeRoute, injectSpeedInsights } from '@vercel/speed-insights';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  filterSpeedInsightsEvent,
  PublicSpeedInsights,
} from './PublicSpeedInsights';

import {
  COOKIE_CONSENT_STORAGE_KEY,
  dispatchCookieConsentChange,
} from './CookieBanner';

vi.mock('@vercel/speed-insights/next', () => ({
  SpeedInsights: vi.fn(() => <div data-testid="speed-insights" />),
}));

beforeEach(() => vi.clearAllMocks());

afterEach(() => {
  localStorage.clear();
  document
    .querySelectorAll('script[data-sdkn]')
    .forEach((script) => script.remove());
  delete window.si;
  delete window.siq;
});

const origin = 'https://synthetic.invalid';
const event = (path: string, route?: string) =>
  ({ type: 'vital', url: origin + path, route }) as const;

describe('PublicSpeedInsights privacy filter', () => {
  it.each([
    '/',
    '/icerikler',
    '/programlar',
    '/programlar/lgs',
    '/programlar/yks',
    '/deneme-salonu',
    '/araclar',
    '/araclar/ebob-ekok-hesaplayici',
  ])('retains the public route %s without queries or fragments', (path) => {
    const input = event(path + '?q=synthetic-private-value#fixture', path);
    expect(filterSpeedInsightsEvent(input)).toEqual({
      ...input,
      url: origin + path,
    });
    expect(input.url).toContain('synthetic-private-value');
  });

  it('retains document route metrics without concrete document identifiers', () => {
    const input = event(
      '/icerikler/synthetic-document--00000000-0000-4000-8000-000000000001?q=fixture#fragment',
      '/icerikler/[slug]',
    );
    expect(filterSpeedInsightsEvent(input)).toEqual({
      ...input,
      url: origin + '/icerikler/[slug]',
    });
  });

  it.each([
    '/cikis-bileti?pin=123456',
    '/canli-ders',
    '/canli-ders/d/synthetic-room?token=fixture#fragment',
    '/giris',
    '/kayit',
    '/sifre-sifirla#access_token=fixture',
    '/sifremi-unuttum',
    '/profil',
    '/ilerleme',
    '/odevler',
    '/admin',
    '/unknown-future-route',
    '/icerikler/private/nested',
  ])('drops private or unknown paths %s', (path) => {
    expect(filterSpeedInsightsEvent(event(path))).toBeNull();
  });

  it('fails closed across stale public/private route transitions', () => {
    expect(
      filterSpeedInsightsEvent(event('/cikis-bileti?pin=123456', '/icerikler')),
    ).toBeNull();
    expect(
      filterSpeedInsightsEvent(
        event('/programlar/lgs?q=fixture', '/canli-ders/d/[roomId]'),
      ),
    ).toBeNull();
    expect(
      filterSpeedInsightsEvent(event('/programlar/lgs', '/icerikler')),
    ).toBeNull();
  });

  it('supports direct public loads where the SDK has not supplied a route', () => {
    expect(filterSpeedInsightsEvent(event('/?fixture=1'))?.url).toBe(
      origin + '/',
    );
  });

  it.each([
    'invalid-url',
    'javascript:example()',
    'https://user:password@synthetic.invalid/',
  ])('drops invalid or credential-bearing URLs', (url) => {
    expect(filterSpeedInsightsEvent({ type: 'vital', url })).toBeNull();
  });

  it('queues the filter in the real SDK injection and retains it across route changes', () => {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, 'accepted');
    render(<PublicSpeedInsights />);
    const beforeSend = vi.mocked(SpeedInsights).mock.calls[0]?.[0].beforeSend;
    expect(beforeSend).toBeTypeOf('function');
    const injected = injectSpeedInsights({
      route: '/',
      scriptSrc: '/synthetic-speed-insights-fixture.js',
      beforeSend,
    });
    const script =
      document.querySelector<HTMLScriptElement>('script[data-sdkn]');
    expect(script?.dataset.route).toBe('/');
    const filter = window.siq?.find(([action]) => action === 'beforeSend')?.[1];
    expect(filter).toBe(beforeSend);

    // Use the installed SDK's generic injector and route helpers. jsdom does
    // not load the fixture script or send telemetry; its callback queue is real.
    injected?.setRoute(computeRoute('/cikis-bileti', { pin: '123456' }));
    expect(script?.dataset.route).toBe('/cikis-bileti');
    expect(
      filter?.(event('/cikis-bileti?pin=123456', script?.dataset.route)),
    ).toBeNull();

    injected?.setRoute(computeRoute('/programlar/lgs', { q: 'fixture' }));
    expect(script?.dataset.route).toBe('/programlar/lgs');
    const retained = filter?.(
      event('/programlar/lgs?q=fixture', script?.dataset.route),
    );
    expect(retained && retained.url).toBe(origin + '/programlar/lgs');

    injected?.setRoute(
      computeRoute('/icerikler/synthetic-document', {
        slug: 'synthetic-document',
      }),
    );
    expect(script?.dataset.route).toBe('/icerikler/[slug]');
    const detail = filter?.(
      event('/icerikler/synthetic-document', script?.dataset.route),
    );
    expect(detail && detail.url).toBe(origin + '/icerikler/[slug]');

    act(() => {
      localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
      dispatchCookieConsentChange(null);
    });
    expect(screen.queryByTestId('speed-insights')).not.toBeInTheDocument();
    expect(filter?.(event('/'))).toBeNull();
  });
});

it('only mounts after acceptance and synchronizes cross-tab rejection', () => {
  render(<PublicSpeedInsights />);
  expect(SpeedInsights).not.toHaveBeenCalled();

  act(() => {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, 'accepted');
    dispatchCookieConsentChange('accepted');
  });
  expect(screen.getByTestId('speed-insights')).toBeInTheDocument();

  act(() => {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, 'rejected');
    const storageEvent = new StorageEvent('storage', {
      key: COOKIE_CONSENT_STORAGE_KEY,
      newValue: 'rejected',
    });
    // The test setup supplies a plain-object Storage substitute.
    Object.defineProperty(storageEvent, 'storageArea', { value: localStorage });
    window.dispatchEvent(storageEvent);
  });
  expect(screen.queryByTestId('speed-insights')).not.toBeInTheDocument();
});
