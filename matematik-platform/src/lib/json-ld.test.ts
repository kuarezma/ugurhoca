import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from './json-ld';

describe('serializeJsonLd', () => {
  it('script etiketini kapatamaz ve aynı veriye geri çözülür', () => {
    const value = { name: 'Test </script><script>alert(1)</script>' };
    const output = serializeJsonLd(value);

    expect(output).not.toContain('<');
    expect(JSON.parse(output)).toEqual(value);
  });
});
