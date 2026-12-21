'use client';

import {
  useLayoutEffect,
  useSyncExternalStore,
  type ChangeEvent,
  type RefObject,
} from 'react';

type Field = HTMLInputElement | HTMLSelectElement;

const subscribe = () => () => {};

/**
 * Sayfa React'e bağlanmadan yazılan ya da tarayıcının otomatik doldurduğu değeri
 * forma bildirir. React bu değer için change olayı almaz; bildirilmezse alan dolu
 * görünür ama boş gönderilir veya ilk yeniden çizimde silinir.
 *
 * Birden çok alan aynı anda bildirilebilir: `onChange` içinde state işlevsel
 * güncellenmelidir (`setForm((form) => …)`).
 */
export function useHydratedValue<T extends Field>(
  ref: RefObject<T | null>,
  value: unknown,
  onChange: ((event: ChangeEvent<T>) => void) | undefined,
) {
  const isHydrating = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );

  useLayoutEffect(() => {
    const field = ref.current;
    if (!isHydrating || !field || value === undefined || !field.value) return;
    if (field.value === String(value ?? '')) return;
    onChange?.({ target: field, currentTarget: field } as ChangeEvent<T>);
    // Yalnız ilk bağlanma anında çalışır; sonrasını React'in kendi olayları taşır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
