import {
  canonicalNameSlug,
  canonicalRateLimitSlug,
  foldTurkishToAscii,
  formatSignupError,
  normalizeFullNameForMatch,
  studentLoginEmail,
} from '@/lib/student-identity';

describe('student-identity', () => {
  it('normalizes Turkish names for matching', () => {
    expect(normalizeFullNameForMatch('  İREM   ÇALIŞKAN  ')).toBe(
      'irem çalışkan',
    );
  });

  it('folds Turkish characters to ASCII', () => {
    expect(foldTurkishToAscii('Çağrı Şenol İĞÜŞÖÇ')).toBe('cagri senol igusoc');
  });

  it('produces the same canonical rate-limit slug across Turkish and punctuation variants', () => {
    expect(canonicalRateLimitSlug('Şükrü!')).toBe('sukru');
    expect(canonicalRateLimitSlug('Su.kru')).toBe('sukru');
    expect(canonicalRateLimitSlug('şükrü')).toBe('sukru');
    expect(canonicalNameSlug('  Ahmet. Yılmaz! ')).toBe('ahmetyilmaz');
  });

  it('builds a deterministic local login email', () => {
    expect(studentLoginEmail('Çağrı Şenol')).toBe(
      'cagri_senol@ugurhoca.local',
    );
    expect(studentLoginEmail('Ahmet Yılmaz 8-A')).toBe(
      'ahmet_yilmaz_8a@ugurhoca.local',
    );
  });

  it('maps duplicate signup errors to a friendly message', () => {
    expect(
      formatSignupError({
        code: '23505',
        message: 'duplicate key value violates unique constraint',
      }),
    ).toBe(
      'Bu ad soyad ile zaten hesap var. Aynı isimde farklı bir öğrenciysen adının sonuna sınıfını ekleyerek (örn: Ahmet Yılmaz 8-A) kayıt olabilirsin. Şifreni unuttuysan öğretmenine başvurabilirsin.',
    );
  });
});
