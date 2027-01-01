'use client';

import { useEffect, useState } from 'react';
import { readCookieConsent, subscribeToCookieConsent } from './CookieBanner';
import { SpeedInsights } from '@vercel/speed-insights/next';

type VitalEvent = {
  type: 'vital';
  url: string;
  route?: string;
};

// Collect performance only for known public pages. New routes are private by
// default until reviewed; classroom and authentication URLs never enter vitals.
const publicRoutes = new Set([
  '/',
  '/icerikler',
  '/araclar',
  '/araclar/ebob-ekok-hesaplayici',
  '/araclar/lgs-puan-hesaplama',
  '/araclar/pisagor-hesaplayici',
  '/araclar/yks-puan-hesaplama',
  '/programlar',
  '/programlar/lgs',
  '/programlar/yks',
  '/deneme-salonu',
  '/gizlilik',
  '/kvkk',
  '/cerez',
  '/iletisim',
]);

function getPublicRoute(pathname: string): string | null {
  if (publicRoutes.has(pathname)) return pathname;
  if (/^\/icerikler\/[^/]+$/.test(pathname)) return '/icerikler/[slug]';
  return null;
}

export function filterSpeedInsightsEvent<T extends VitalEvent>(
  event: T,
): T | null {
  let url: URL;
  try {
    url = new URL(event.url);
  } catch {
    return null;
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    return null;
  }

  const publicRoute = getPublicRoute(url.pathname);
  // During a soft navigation the SDK's route may lag behind the concrete URL.
  // Drop mismatches rather than sending either a private route or a mislabelled
  // public metric. The SDK keeps the original route independently of event.url.
  if (
    !publicRoute ||
    (event.route !== undefined && event.route !== publicRoute)
  ) {
    return null;
  }

  url.pathname = publicRoute;
  url.search = '';
  url.hash = '';
  return { ...event, url: url.href };
}

// The SDK leaves its collector installed after the React component unmounts.
function filterConsentedEvent(event: VitalEvent): VitalEvent | null {
  return readCookieConsent() === 'accepted'
    ? filterSpeedInsightsEvent(event)
    : null;
}

export function PublicSpeedInsights() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    const update = () => setConsented(readCookieConsent() === 'accepted');
    const unsubscribe = subscribeToCookieConsent(update);
    update();
    return unsubscribe;
  }, []);

  return consented ? <SpeedInsights beforeSend={filterConsentedEvent} /> : null;
}
