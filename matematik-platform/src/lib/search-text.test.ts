import { describe, expect, it } from 'vitest';
import { normalizeSearchText } from './search-text';

describe('normalizeSearchText', () => {
  it.each([
    ['cagri', 'Çağrı'],
    ['isik', 'Işık'],
    ['ISIK', 'ışık'],
    ['ilknur', 'İlknur'],
    ['omer', 'ÖMER'],
    ['gulsah', 'Gülşah'],
  ])('"%s" ile "%s" aynı metne iner', (query, name) => {
    expect(normalizeSearchText(query)).toBe(normalizeSearchText(name));
  });

  it('baştaki ve sondaki boşlukları atar', () => {
    expect(normalizeSearchText('  Çağrı  ')).toBe('cagri');
  });
});
