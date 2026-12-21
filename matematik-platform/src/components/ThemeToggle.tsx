'use client';

import { Moon, Sun } from 'lucide-react';
import { useClientPathname } from '@/hooks/useClientPathname';
import { useTheme } from '@/components/ThemeProvider';

type ThemeToggleProps = {
  compact?: boolean;
  className?: string;
};

export function ThemeToggle({
  compact = false,
  className = '',
}: ThemeToggleProps) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Temayı değiştir"
      title="Temayı değiştir"
      className={[
        'theme-toggle inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2',
        compact ? 'h-11 w-11' : 'h-11 px-4',
        className,
      ].join(' ')}
    >
      <Sun className="h-5 w-5 hidden dark:block" aria-hidden="true" />
      <Moon className="h-5 w-5 block dark:hidden" aria-hidden="true" />
      {!compact && (
        <>
          <span className="text-sm font-semibold hidden dark:inline">
            Açık Mod
          </span>
          <span className="text-sm font-semibold inline dark:hidden">
            Koyu Mod
          </span>
        </>
      )}
    </button>
  );
}

export function FloatingThemeToggle() {
  const pathname = useClientPathname();
  if (
    !pathname ||
    pathname === '/' ||
    pathname.startsWith('/icerikler') ||
    pathname.startsWith('/araclar') ||
    pathname.startsWith('/programlar') ||
    pathname.startsWith('/testler') ||
    pathname.startsWith('/oyunlar') ||
    pathname.startsWith('/odevler') ||
    pathname.startsWith('/ilerleme') ||
    pathname.startsWith('/profil') ||
    pathname === '/deneme-salonu'
  )
    return null;

  return (
    // Üst menüsü olan sayfada tema düğmesi zaten menüde durur (404 gibi yolu
    // önceden bilinemeyen sayfalar için listeye ek olarak CSS ile gizlenir).
    <div className="hidden md:block fixed bottom-5 left-5 z-[90] [body:has(.site-nav-panel)_&]:hidden">
      <ThemeToggle compact className="shadow-lg backdrop-blur-lg" />
    </div>
  );
}
