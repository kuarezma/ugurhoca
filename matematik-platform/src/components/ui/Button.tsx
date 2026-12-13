'use client';

import {
  forwardRef,
  useCallback,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant =
  | 'primary'
  | 'action'
  | 'secondary'
  | 'ghost'
  | 'outline'
  | 'destructive'
  | 'success'
  | 'xp'
  | 'playful-green'
  | 'playful-blue'
  | 'playful-yellow'
  | 'playful-white'
  | 'playful-purple';

export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
  ripple?: boolean;
};

const BASE =
  'inline-flex items-center justify-center gap-2 font-display font-bold rounded-2xl transition-all duration-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-primary disabled:opacity-60 disabled:cursor-not-allowed select-none ripple-container active:translate-y-1';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-[0_5px_0_#46a302] active:shadow-[0_1px_0_#46a302]',
  action:
    'bg-action-primary-bg hover:bg-action-primary-hover text-action-primary-fg shadow-[0_4px_0_var(--action-primary-edge)] active:shadow-[0_1px_0_var(--action-primary-edge)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1 focus-visible:ring-[var(--action-primary-bg)]',
  secondary:
    'bg-brand-secondary hover:bg-brand-secondary-soft text-slate-950 dark:text-slate-950 shadow-[0_5px_0_#1899d6] active:shadow-[0_1px_0_#1899d6]',
  ghost:
    'bg-transparent text-current hover:bg-slate-100 dark:hover:bg-white/5 active:translate-y-0.5',
  outline:
    'bg-transparent border-2 border-default text-primary hover:bg-surface-2 active:translate-y-0.5',
  destructive:
    'bg-brand-danger hover:bg-brand-danger/90 text-slate-950 dark:text-slate-950 shadow-[0_5px_0_#ea2b2b] active:shadow-[0_1px_0_#ea2b2b]',
  success:
    'bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-[0_5px_0_#46a302] active:shadow-[0_1px_0_#46a302]',
  xp: 'bg-brand-accent hover:bg-brand-accent-soft text-amber-950 shadow-[0_5px_0_#e5b400] active:shadow-[0_1px_0_#e5b400]',
  'playful-green':
    'bg-brand-primary hover:bg-brand-primary-soft text-slate-950 dark:text-slate-950 shadow-[0_5px_0_#46a302] active:shadow-[0_1px_0_#46a302]',
  'playful-blue':
    'bg-brand-secondary hover:bg-brand-secondary-soft text-slate-950 dark:text-slate-950 shadow-[0_5px_0_#1899d6] active:shadow-[0_1px_0_#1899d6]',
  'playful-yellow':
    'bg-brand-accent hover:bg-brand-accent-soft text-amber-950 shadow-[0_5px_0_#e5b400] active:shadow-[0_1px_0_#e5b400]',
  'playful-white':
    'bg-white text-slate-900 border-2 border-slate-200 shadow-[0_4px_0_#cbd5e1] hover:bg-slate-50 dark:bg-slate-800 dark:text-white dark:border-slate-700 dark:shadow-[0_4px_0_#0f172a] active:shadow-[0_1px_0_#cbd5e1] dark:active:shadow-[0_1px_0_#0f172a]',
  'playful-purple':
    'bg-brand-pink hover:bg-brand-pink/90 text-slate-950 dark:text-slate-950 shadow-[0_5px_0_#a545e8] active:shadow-[0_1px_0_#a545e8]',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 py-2 text-sm min-w-[2.75rem]',
  md: 'min-h-11 px-5 py-2.5 text-sm sm:text-base min-w-[2.75rem]',
  lg: 'min-h-[3.25rem] px-6 py-3 font-display text-base sm:text-lg min-w-[2.75rem]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      leadingIcon,
      trailingIcon,
      fullWidth = false,
      ripple: _ripple = true,
      onClick,
      children,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    const handleClick = useCallback(
      (event: MouseEvent<HTMLButtonElement>) => {
        if (disabled || loading) return;
        onClick?.(event);
      },
      [disabled, loading, onClick],
    );

    return (
      <button
        ref={ref}
        type={type}
        onClick={handleClick}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        className={cn(
          BASE,
          VARIANTS[variant],
          SIZES[size],
          fullWidth && 'w-full',
          className,
        )}
        {...rest}
      >
        {loading || leadingIcon ? (
          <span className="inline-flex shrink-0 items-center">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              leadingIcon
            )}
          </span>
        ) : null}
        <span className="inline-flex min-w-0 items-center justify-center gap-2 break-words text-center leading-snug [overflow-wrap:anywhere] [&>svg]:shrink-0">
          {children}
        </span>
        {!loading && trailingIcon ? (
          <span className="inline-flex shrink-0 items-center">
            {trailingIcon}
          </span>
        ) : null}
      </button>
    );
  },
);
