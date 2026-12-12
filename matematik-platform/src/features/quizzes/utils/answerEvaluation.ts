/**
 * MEB Ortak Yazılı Uyumlu Kısa Cevaplı Matematik Cevap Değerlendirme Motoru
 * - Türkçe ondalık virgül ve nokta eşdeğerliği (2,5 === 2.5)
 * - Basit ve bileşik kesir sadeleştirme ve eşdeğerliği (2/4 === 1/2 === 0.5)
 * - Çoklu geçerli yanıt alternatifleri (örn. "1/2|0,5|0.5")
 * - Değişken öneki temizleme (örn. "x=5" === "5")
 * - Negatif sayılar ve işaret normalizasyonu (+3 === 3, -1/2 === -0.5)
 * - Kök ifadeleri (40√3 === 40\sqrt{3}); kısmi sayısal önekleri reddeder
 * - Farklı ölçü birimlerini eşitlemez (36 cm !== 36 m)
 */

const UNIT_PATTERN =
  /^(mm|cm|m|km|mg|gr|g|kg|ml|l|lt|derece|adet|tane|katı)$/i;

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function normalizeUnitToken(unit: string): string {
  const lower = unit.toLocaleLowerCase('tr-TR');
  if (lower === 'gr') return 'g';
  if (lower === 'lt') return 'l';
  return lower;
}

/**
 * Kök yazımlarını tek biçime indirger: 40√3, 40\sqrt{3}, 40sqrt(3), 40 kök 3 → 40sqrt3
 */
function normalizeRadicalForms(input: string): string {
  return input
    .replace(/\\sqrt\s*\{([^{}]+)\}/gi, 'sqrt$1')
    .replace(/√\s*/g, 'sqrt')
    .replace(/sqrt\s*\(\s*([^)]+)\s*\)/gi, 'sqrt$1')
    .replace(/(kök|kok)\s*/gi, 'sqrt');
}

export function parseFraction(
  str: string,
): { numerator: number; denominator: number; value: number } | null {
  const match = str.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (!match) return null;

  let num = parseInt(match[1], 10);
  let den = parseInt(match[2], 10);
  if (den === 0 || isNaN(num) || isNaN(den)) return null;

  if (den < 0) {
    num = -num;
    den = -den;
  }

  return {
    numerator: num,
    denominator: den,
    value: num / den,
  };
}

/**
 * Yalnızca ifadenin tamamı sayı / kesir / yüzde ise sayıya çevirir.
 * `parseFloat("40√3") === 40` türü yanlış pozitifleri engeller.
 */
export function parseNumericValue(str: string): number | null {
  const normalized = str.trim().replace(/,/g, '.');
  if (!normalized) return null;

  const fraction = parseFraction(normalized);
  if (fraction !== null) {
    return fraction.value;
  }

  if (/^%([+-]?\d+(?:\.\d+)?)$/.test(normalized)) {
    const val = parseFloat(normalized.slice(1));
    return isNaN(val) ? null : val / 100;
  }
  if (/^([+-]?\d+(?:\.\d+)?)%$/.test(normalized)) {
    const val = parseFloat(normalized.slice(0, -1));
    return isNaN(val) ? null : val / 100;
  }

  if (!/^[+-]?\d+(?:\.\d+)?$/.test(normalized)) {
    return null;
  }

  const num = parseFloat(normalized);
  return isNaN(num) ? null : num;
}

/**
 * Matematiksel kısa cevabı karşılaştırmaya hazır hale getirir.
 */
export function normalizeMathShortAnswer(input: string): string {
  if (!input) return '';

  let cleaned = input.trim();

  // "x = 5", "x=5", "çevresi = 24 cm" gibi durumlarda ön ekleri ayıkla
  cleaned = cleaned.replace(/^[a-zA-ZçğıöşüÇĞİÖŞÜ]\s*=\s*/, '');

  // Birimleri silmek yerine koru: 36 cm → 36cm, 36 m → 36m
  cleaned = cleaned.replace(
    /\s*(mm|cm|m|km|mg|gr|g|kg|ml|l|lt|derece|adet|tane|katı)\b/gi,
    (_, unit: string) => normalizeUnitToken(unit),
  );

  cleaned = normalizeRadicalForms(cleaned);
  cleaned = cleaned.replace(/\s+/g, '');

  // Türkçe virgülü noktaya çevir
  cleaned = cleaned.replace(/,/g, '.');

  // Başındaki artı işaretini temizle (+5 -> 5)
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.slice(1);
  }

  // Birimli ifadeyi sayı + birim olarak ayır
  const unitMatch = cleaned.match(
    /^([+-]?(?:\d+(?:\.\d+)?(?:\/\d+)?))([a-zçğıöşü]+)$/i,
  );
  if (unitMatch && UNIT_PATTERN.test(unitMatch[2])) {
    const numericPart = normalizeMathShortAnswer(unitMatch[1]);
    return `${numericPart}${normalizeUnitToken(unitMatch[2])}`;
  }

  // Kesir kontrolü ve sadeleştirme
  const frac = parseFraction(cleaned);
  if (frac) {
    const g = gcd(frac.numerator, frac.denominator);
    const simpNum = frac.numerator / g;
    const simpDen = frac.denominator / g;
    if (simpDen === 1) {
      return simpNum.toString();
    }
    return `${simpNum}/${simpDen}`;
  }

  // Ondalık sayı ise gereksiz sıfırları temizle (örn: 2.50 -> 2.5, 3.0 -> 3)
  if (/^[+-]?\d+(\.\d+)?$/.test(cleaned)) {
    return Number(cleaned).toString();
  }

  return cleaned.toLocaleLowerCase('tr-TR');
}

/**
 * Kullanıcı yanıtını beklenen yanıt veya yanıtlar kümesi ile karşılaştırır.
 * expectedAnswer "1/2|0,5|0.5" biçiminde ayrılmış alternatifler içerebilir.
 */
export function evaluateShortAnswer(
  userAnswer: string,
  expectedAnswer: string,
): boolean {
  if (!userAnswer || !expectedAnswer) return false;

  const normalizedUser = normalizeMathShortAnswer(userAnswer);
  if (!normalizedUser) return false;

  const userNum = parseNumericValue(normalizedUser);

  const alternatives = expectedAnswer
    .split(/[|;]/)
    .map((alt) => alt.trim())
    .filter(Boolean);

  for (const alt of alternatives) {
    const normalizedAlt = normalizeMathShortAnswer(alt);
    if (!normalizedAlt) continue;

    // 1. Doğrudan normalize string eşitliği
    if (normalizedUser === normalizedAlt) {
      return true;
    }

    // 2. Sayısal değer eşitliği (kesir-ondalık eşdeğerliği: 1/2 === 0.5)
    // Yalnızca her iki taraf da saf sayı/kesir ise uygulanır.
    if (userNum !== null) {
      const altNum = parseNumericValue(normalizedAlt);
      if (altNum !== null && Math.abs(userNum - altNum) < 1e-7) {
        return true;
      }
    }
  }

  return false;
}
