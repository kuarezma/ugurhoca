import { act, useState } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Input, Select } from '@/components/ui/Input';

let root: Root | undefined;

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
});

function Form() {
  const [form, setForm] = useState({ name: '', grade: '', password: '' });
  const set = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <form>
      <Input
        id="name"
        value={form.name}
        onChange={(event) => set('name', event.target.value)}
      />
      <Select
        id="grade"
        value={form.grade}
        onChange={(event) => set('grade', event.target.value)}
      >
        <option value="" disabled>
          Seçiniz
        </option>
        <option value="6">6</option>
      </Select>
      <Input
        id="password"
        value={form.password}
        onChange={(event) => set('password', event.target.value)}
      />
      <output>{JSON.stringify(form)}</output>
    </form>
  );
}

const field = (id: string) => document.getElementById(id) as HTMLInputElement;

const hydrate = (beforeHydration: () => void) => {
  const container = document.createElement('div');
  document.body.append(container);
  container.innerHTML = renderToString(<Form />);
  beforeHydration();
  act(() => {
    root = hydrateRoot(container, <Form />);
  });
  return JSON.parse(container.querySelector('output')?.textContent ?? '{}');
};

describe('useHydratedValue', () => {
  it('sayfa hazır olmadan doldurulan tüm alanları forma taşır', () => {
    const form = hydrate(() => {
      field('name').value = 'Ali Can';
      field('grade').value = '6';
      field('password').value = 'gizli1';
    });

    expect(form).toEqual({ name: 'Ali Can', grade: '6', password: 'gizli1' });
    expect(field('name')).toHaveDisplayValue('Ali Can');
  });

  it('dokunulmamış formu değiştirmez', () => {
    expect(hydrate(() => {})).toEqual({ name: '', grade: '', password: '' });
  });

  it('istemcide sonradan açılan alanda onChange çağırmaz', () => {
    const onChange = vi.fn();
    const container = document.createElement('div');
    document.body.append(container);
    act(() => {
      root = hydrateRoot(container, null);
    });
    act(() =>
      root?.render(<Input type="date" value="gecersiz" onChange={onChange} />),
    );

    expect(onChange).not.toHaveBeenCalled();
  });
});
