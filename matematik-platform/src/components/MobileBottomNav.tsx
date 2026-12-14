'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { SafeLink } from '@/components/SafeLink';
import { usePathname } from 'next/navigation';
import {
  Home,
  BookOpen,
  FileCheck,
  Ellipsis,
  MessageCircle,
} from 'lucide-react';
import { useHydrated } from '@/hooks/useClientPathname';

const NAV_ITEMS = [
  { href: '/', label: 'Ana Sayfa', icon: Home },
  { href: '/icerikler', label: 'İçerikler', icon: BookOpen },
  { href: '/testler', label: 'Testler', icon: FileCheck },
];
const MORE_ITEMS = [
  { href: '/oyunlar', label: 'Oyunlar' },
  { href: '/araclar', label: 'Araçlar' },
  { href: '/programlar', label: 'Rehberlik' },
  { href: '/profil', label: 'Profil' },
];

const HIDDEN_PREFIXES = [
  '/canli-ders/d/',
  '/admin',
  '/giris',
  '/kayit',
  '/sifremi-unuttum',
  '/sifre-sifirla',
];

export function MobileBottomNav() {
  const routerPathname = usePathname();
  const hydrated = useHydrated();
  // ISR kaynak yolu tarayıcı URL'sinden farklı olabilir; ilk HTML sabit kalır.
  const pathname = hydrated ? routerPathname : null;

  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const moreId = useId();

  useEffect(() => {
    const updateChatState = (event: Event) => {
      const state = (
        event as CustomEvent<{ unreadCount?: unknown; open?: unknown }>
      ).detail;
      if (!state) return;
      if (
        typeof state.unreadCount === 'number' &&
        Number.isFinite(state.unreadCount)
      ) {
        setUnreadCount(Math.max(0, state.unreadCount));
      }
      if (typeof state.open === 'boolean') setChatOpen(state.open);
    };
    window.addEventListener('ugurhoca:chat-state', updateChatState);
    return () =>
      window.removeEventListener('ugurhoca:chat-state', updateChatState);
  }, []);

  // Rota değiştiğinde bekleyen seçimi temizle
  useEffect(() => {
    setPendingHref(null);
    setMoreOpen(false);
  }, [pathname]);

  const closeMoreWithEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !moreOpen) return;
    event.preventDefault();
    setMoreOpen(false);
    moreButtonRef.current?.focus();
  };

  const isMoreRouteActive = MORE_ITEMS.some((item) =>
    pathname?.startsWith(item.href),
  );
  const isMoreActive = pendingHref ? false : isMoreRouteActive;

  // Yönetici, giriş/kayıt ve canlı ders odası ekranlarında gizle
  if (
    routerPathname &&
    HIDDEN_PREFIXES.some((prefix) => routerPathname.startsWith(prefix))
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Mobil alt menü"
      className="fixed bottom-0 left-0 right-0 z-40 block md:hidden pointer-events-none"
    >
      <div className="mx-auto max-w-md px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 pointer-events-auto">
        <div className="flex items-center justify-around rounded-full border border-border-subtle bg-surface-1 shadow-lg px-2 py-1.5 transition-all duration-300">
          {NAV_ITEMS.map((item) => {
            const isRouteActive =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href);
            const isActive = pendingHref
              ? pendingHref === item.href
              : isRouteActive;
            const Icon = item.icon;

            return (
              <SafeLink
                key={item.href}
                href={item.href}
                aria-current={isRouteActive ? 'page' : undefined}
                onClick={(e) => {
                  if (isRouteActive) {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                  }
                  setPendingHref(item.href);
                }}
                className={`relative flex min-h-[46px] min-w-11 flex-1 flex-col items-center justify-center rounded-2xl px-1 py-1.5 font-display text-[11px] font-bold transition-all duration-150 active:scale-95 select-none ${
                  isActive
                    ? 'text-sky-700 dark:text-sky-400 font-extrabold'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -top-1 h-1 rounded-full bg-action-primary-bg"
                  />
                )}
                <Icon
                  className={`h-5 w-5 transition-transform duration-150 ${
                    isActive ? 'scale-110' : ''
                  }`}
                  aria-hidden="true"
                />
                <span className="mt-1 text-center leading-none">
                  {item.label}
                </span>
              </SafeLink>
            );
          })}
          <div className="relative flex min-w-11 flex-1">
            <button
              ref={moreButtonRef}
              type="button"
              aria-expanded={moreOpen}
              aria-controls={moreOpen ? moreId : undefined}
              onClick={() => setMoreOpen((open) => !open)}
              onKeyDown={closeMoreWithEscape}
              className={`relative flex min-h-[46px] w-full flex-col items-center justify-center rounded-2xl px-1 py-1.5 font-display text-[11px] font-bold transition-all duration-150 active:scale-95 select-none ${
                isMoreActive
                  ? 'text-accent-fg font-extrabold'
                  : 'text-secondary hover:text-primary aria-expanded:text-accent-fg'
              }`}
            >
              {isMoreActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 -top-1 h-1 rounded-full bg-action-primary-bg"
                />
              )}
              <Ellipsis
                className={`h-5 w-5 transition-transform duration-150 ${
                  isMoreActive ? 'scale-110' : ''
                }`}
                aria-hidden="true"
              />
              <span className="mt-1 whitespace-nowrap text-center leading-none">
                Menü
              </span>
            </button>
            {moreOpen ? (
              <div
                id={moreId}
                className="absolute bottom-full right-0 mb-2 min-w-36 rounded-2xl border border-border-subtle bg-surface-1 p-1 shadow-lg"
              >
                {MORE_ITEMS.map(({ href, label }) => (
                  <SafeLink
                    key={href}
                    href={href}
                    aria-current={
                      pathname?.startsWith(href) ? 'page' : undefined
                    }
                    onClick={() => setMoreOpen(false)}
                    onKeyDown={closeMoreWithEscape}
                    className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-primary hover:bg-surface-2 aria-[current=page]:bg-accent-bg aria-[current=page]:text-accent-fg"
                  >
                    {label}
                  </SafeLink>
                ))}
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(
                new Event(chatOpen ? 'close-chat-bubble' : 'open-chat-bubble'),
              )
            }
            data-chat-toggle
            aria-haspopup="dialog"
            aria-expanded={chatOpen}
            aria-label={
              unreadCount > 0
                ? `Uğur Hoca'ya yaz, ${unreadCount} okunmamış mesaj`
                : "Uğur Hoca'ya yaz"
            }
            className="relative flex min-h-[46px] min-w-11 flex-1 flex-col items-center justify-center rounded-2xl px-1 py-1.5 font-display text-[11px] font-bold text-secondary hover:text-primary"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span className="mt-1 leading-none">Destek</span>
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-0 top-0 rounded-full bg-tone-danger-bg px-1.5 text-[10px] font-bold text-tone-danger-fg"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}
