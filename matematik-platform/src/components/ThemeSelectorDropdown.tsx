'use client';

import { useState, useRef, useEffect } from 'react';
import { Palette, Check, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { THEME_PALETTES } from '@/components/theme-constants';

interface ThemeSelectorDropdownProps {
  className?: string;
  buttonClassName?: string;
  align?: 'left' | 'right';
  compact?: boolean;
  variant?: 'default' | 'ghost';
}

export function ThemeSelectorDropdown({
  className = '',
  buttonClassName = '',
  align = 'right',
  compact = false,
  variant = 'default',
}: ThemeSelectorDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme, palette, setPalette } = useTheme();

  // Dışarı tıklama ve Escape tuşu ile kapatma
  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const currentPalette =
    THEME_PALETTES.find((p) => p.id === palette) || THEME_PALETTES[0];

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      {/* Tetikleyici Buton */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Tema ve Renk Paleti Seçimi"
        title="Tema ve Renk Paleti Seçimi"
        className={`inline-flex items-center justify-center gap-1.5 ${
          variant === 'ghost'
            ? 'h-10 rounded-full bg-transparent px-2.5 text-secondary hover:bg-surface-2 hover:text-primary'
            : `border border-strong bg-surface-2/85 shadow-xs hover:bg-surface-3 text-primary ${
                compact
                  ? 'h-11 rounded-full px-2.5'
                  : 'rounded-xl px-2.5 py-1.5'
              }`
        } text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${buttonClassName}`}
      >
        <Palette className="h-4 w-4 text-accent-fg shrink-0" />
        <span
          className="h-2.5 w-2.5 rounded-full ring-1 ring-border-default shrink-0"
          style={{ backgroundColor: currentPalette.previewColor }}
          aria-hidden="true"
        />
        {!compact && (
          <span className="hidden sm:inline">{currentPalette.name}</span>
        )}
      </button>

      {/* Açılır Menü (Semantik Yüzey Paneli) */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Tema Seçenekleri"
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } top-full mt-2 w-72 rounded-2xl border border-border-subtle bg-surface-1 p-3 shadow-xl z-50`}
        >
          {/* Üst Kısım: Açık / Koyu Mod Geçişi */}
          <div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">
              Görünüm Modu
            </span>
            <div className="flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-2 p-0.5">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                  theme === 'light'
                    ? 'bg-surface-1 text-primary shadow-xs'
                    : 'text-secondary hover:text-primary'
                }`}
                aria-label="Açık Mod"
              >
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <span>Açık</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                  theme === 'dark'
                    ? 'bg-surface-1 text-primary shadow-xs'
                    : 'text-secondary hover:text-primary'
                }`}
                aria-label="Koyu Mod"
              >
                <Moon className="h-3.5 w-3.5 text-accent-fg" />
                <span>Koyu</span>
              </button>
            </div>
          </div>

          {/* Renk Paleti Listesi */}
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-secondary">
              Renk Paleti
            </span>
            <div
              className="max-h-[65vh] space-y-1 overflow-y-auto"
              role="radiogroup"
              aria-label="Renk Paleti Listesi"
            >
              {THEME_PALETTES.map((item) => {
                const isSelected = palette === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setPalette(item.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border border-tone-success-border bg-tone-success-bg text-tone-success-fg'
                        : 'text-primary hover:bg-surface-2'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center">
                        <span
                          className="h-4 w-4 rounded-full ring-1 ring-border-default shrink-0"
                          style={{ backgroundColor: item.previewColor }}
                          aria-hidden="true"
                        />
                        <span
                          className="-ml-1 h-3 w-3 rounded-full opacity-80 ring-1 ring-border-default shrink-0"
                          style={{ backgroundColor: item.previewSecondary }}
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <span className="block font-semibold">{item.name}</span>
                        <span
                          className={`block text-[10px] ${
                            isSelected
                              ? 'text-tone-success-fg/90'
                              : 'text-secondary'
                          }`}
                        >
                          {item.description}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 text-tone-success-fg shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
