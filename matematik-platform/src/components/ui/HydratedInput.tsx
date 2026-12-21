'use client';

import { useRef, type InputHTMLAttributes } from 'react';
import { useHydratedValue } from '@/hooks/useHydratedValue';

/** Sayfa hazır olmadan yazılanı kaybetmeyen kontrollü `<input>`. */
export function HydratedInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const ref = useRef<HTMLInputElement>(null);
  useHydratedValue(ref, props.value, props.onChange);

  return <input ref={ref} {...props} />;
}
