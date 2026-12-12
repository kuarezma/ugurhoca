'use client';

import { memo, useMemo } from 'react';
import katex from 'katex';
// KaTeX stilleri kok layout'tan buraya tasindi: artik TUM sayfalarda render'i
// bloke eden global CSS degil, yalnizca matematik render eden chunk'larla
// birlikte yuklenen bir stil sayfasi.
import 'katex/dist/katex.min.css';

type MathTextProps = {
  children?: string | null;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
};

type Segment =
  | { type: 'text'; value: string }
  | { type: 'math'; value: string; display: boolean };

// `$...$` inline ve `$$...$$` blok olarak LaTeX bölümlerini ayrıştır.
// Escaped `\$` kullanıcıya dolar işareti olarak kalır.
function tokenize(input: string): Segment[] {
  const segments: Segment[] = [];
  let buffer = '';
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // Escaped dollar: \$
    if (ch === '\\' && input[i + 1] === '$') {
      buffer += '$';
      i += 2;
      continue;
    }

    if (ch === '$') {
      const display = input[i + 1] === '$';
      const delim = display ? '$$' : '$';
      const start = i + delim.length;
      const end = input.indexOf(delim, start);

      if (end === -1) {
        // Kapanış yok, düz metin kabul et
        buffer += input.slice(i);
        break;
      }

      const math = input.slice(start, end);
      if (math.trim().length === 0) {
        buffer += delim + math + delim;
        i = end + delim.length;
        continue;
      }

      if (buffer) {
        segments.push({ type: 'text', value: buffer });
        buffer = '';
      }
      segments.push({ type: 'math', value: math, display });
      i = end + delim.length;
      continue;
    }

    buffer += ch;
    i += 1;
  }

  if (buffer) {
    segments.push({ type: 'text', value: buffer });
  }

  return segments;
}

// Tekrarlanan LaTeX ifadeleri için bellek içi önbellek (soru listeleri, şıklar ve kartlarda CPU yükünü sıfırlar)
const mathRenderCache = new Map<string, string>();
const MAX_MATH_CACHE_SIZE = 600;

function renderMath(expr: string, display: boolean): string {
  const cacheKey = `${display ? 'D:' : 'I:'}${expr}`;
  const cached = mathRenderCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  let html: string;
  try {
    html = katex.renderToString(expr, {
      displayMode: display,
      throwOnError: false,
      strict: 'ignore',
      output: 'htmlAndMathml',
      trust: false,
    });
  } catch {
    html = (display ? '$$' : '$') + expr + (display ? '$$' : '$');
  }

  if (mathRenderCache.size >= MAX_MATH_CACHE_SIZE) {
    // En eski 100 kaydı temizle
    const keysToDelete = Array.from(mathRenderCache.keys()).slice(0, 100);
    for (const key of keysToDelete) {
      mathRenderCache.delete(key);
    }
  }

  mathRenderCache.set(cacheKey, html);
  return html;
}

/** Şık veya kısa LaTeX ifadelerinde `$` olmadan gelen ham TeX'i yakala. */
function looksLikeBareLatex(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.includes('$')) return false;
  // Düz metindeki `_` / `^` karakterlerini tetiklemesin; TeX komutu zorunlu.
  return /\\[a-zA-Z]+/.test(trimmed);
}

function MathTextInner({ children, className, as: Tag = 'span' }: MathTextProps) {
  const text = typeof children === 'string' ? children : '';
  const segments = useMemo(() => {
    if (!text) return [];
    if (looksLikeBareLatex(text)) {
      return [{ type: 'math' as const, value: text.trim(), display: false }];
    }
    return tokenize(text);
  }, [text]);

  const hasMath = segments.some((s) => s.type === 'math');

  if (!hasMath) {
    const Component = Tag as React.ElementType;
    return <Component className={className}>{text}</Component>;
  }

  const Component = Tag as React.ElementType;
  return (
    <Component className={className}>
      {segments.map((segment, idx) =>
        segment.type === 'math' ? (
          <span
            // katex çıktısı güvenlidir (trust:false, strict:ignore); kullanıcı metnini asla ham render etmiyoruz.
            className={segment.display ? 'block max-w-full overflow-x-auto overflow-y-hidden my-1' : 'inline max-w-full'}
            dangerouslySetInnerHTML={{
              __html: renderMath(segment.value, segment.display),
            }}
            key={idx}
          />
        ) : (
          <span key={idx}>{segment.value}</span>
        ),
      )}
    </Component>
  );
}

const MathText = memo(MathTextInner);

export default MathText;
