'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { isDataSaverOrSlowConnection } from '@/lib/performance-runtime';
import { SafeLink, type SafeLinkProps } from './SafeLink';

// Yalnızca ana sayfadaki görünür arşiv bağlantısı tam rota verisini hazırlar.
// Diğer bağlantılar SafeLink'in kullanıcı niyetine bağlı davranışını korur.
export function HomeNavigationLink(props: SafeLinkProps) {
  return props.href === '/icerikler' ? (
    <ArchiveLink {...props} />
  ) : (
    <SafeLink {...props} />
  );
}

function ArchiveLink({ href, children, ...props }: SafeLinkProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: EventTarget })
      .connection;
    let loaded = document.readyState === 'complete';
    const allowed = () =>
      loaded && !document.hidden && !isDataSaverOrSlowConnection();
    let cancel: (() => void) | undefined;
    const enable = () => {
      setReady(allowed());
    };
    const schedule = () => {
      cancel?.();
      cancel = undefined;
      if (!allowed()) {
        setReady(false);
        return;
      }
      if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(enable);
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(enable, 350);
        cancel = () => window.clearTimeout(id);
      }
    };
    const onLoad = () => {
      loaded = true;
      schedule();
    };
    if (loaded) schedule();
    else window.addEventListener('load', onLoad, { once: true });
    document.addEventListener('visibilitychange', schedule);
    connection?.addEventListener?.('change', schedule);
    return () => {
      window.removeEventListener('load', onLoad);
      document.removeEventListener('visibilitychange', schedule);
      connection?.removeEventListener?.('change', schedule);
      cancel?.();
    };
  }, []);

  return (
    <Link {...props} href={href} prefetch={ready}>
      {children}
    </Link>
  );
}
