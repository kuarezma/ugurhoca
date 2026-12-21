import { useState } from 'react';
import { HydratedInput } from '@/components/ui/HydratedInput';

type NumberFieldProps = {
  id: string;
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  integer?: boolean;
  focusRingClass: string;
};

export function NumberField({
  id,
  label,
  value,
  onValueChange,
  min,
  max,
  step,
  integer = false,
  focusRingClass,
}: NumberFieldProps) {
  // Yazım sürerken alan boş ya da yarım kalabilir; hesap son geçerli değerle
  // sürer, alandan çıkınca o değer geri yazılır.
  const [draft, setDraft] = useState<string | null>(null);

  const parse = (raw: string) => {
    const parsed = Number(raw);
    const valid =
      raw.trim() !== '' &&
      Number.isFinite(parsed) &&
      parsed >= min &&
      parsed <= max &&
      (!integer || Number.isInteger(parsed));
    return valid ? parsed : null;
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-secondary"
      >
        {label}
      </label>
      <HydratedInput
        id={id}
        type="number"
        inputMode={integer ? 'numeric' : 'decimal'}
        min={min}
        max={max}
        step={step}
        value={draft ?? value}
        aria-invalid={draft !== null && parse(draft) === null}
        onChange={(event) => {
          const raw = event.target.value;
          setDraft(raw);
          const parsed = parse(raw);
          if (parsed !== null) onValueChange(parsed);
        }}
        onBlur={() => setDraft(null)}
        className={`h-11 w-full rounded-xl border border-default bg-surface-2 px-4 font-mono text-base font-bold text-primary focus:outline-none focus:ring-2 aria-[invalid=true]:border-tone-danger-border ${focusRingClass}`}
      />
    </div>
  );
}
