import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  formatContentDate,
  getSelfHostedVideo,
  matchesContentSearchText,
  normalizeContentSearchText,
} from './utils';

afterEach(() => vi.unstubAllEnvs());

describe('normalizeContentSearchText & matchesContentSearchText', () => {
  it('Türkçe İ/i ve I/ı büyük-küçük harf farklarını tutarlı normalize eder', () => {
    expect(normalizeContentSearchText('İfadeler')).toBe('ifadeler');
    expect(normalizeContentSearchText('ifadeler')).toBe('ifadeler');
    expect(normalizeContentSearchText('İFADELER')).toBe('ifadeler');
    expect(normalizeContentSearchText('i\u0307fadeler')).toBe('ifadeler');
    expect(normalizeContentSearchText('I\u0307fadeler')).toBe('ifadeler');
    expect(normalizeContentSearchText('SINIF')).toBe('sınıf');
    expect(normalizeContentSearchText('5. SINIF')).toBe('5. sınıf');
    expect(normalizeContentSearchText('  Kareköklü   İfadeler  ')).toBe(
      'kareköklü ifadeler',
    );
  });

  it('Türkçe İ/i ile I/ı harflerini birbirine karıştırmaz', () => {
    expect(matchesContentSearchText('Kareköklü İfadeler', 'ifadeler')).toBe(
      true,
    );
    expect(matchesContentSearchText('Kareköklü ifadeler', 'İfadeler')).toBe(
      true,
    );
    expect(matchesContentSearchText('Doğrusal İlişkiler', 'İLİŞKİ')).toBe(true);
    expect(matchesContentSearchText('Isı ve Sıcaklık', 'ISI')).toBe(true);
    expect(matchesContentSearchText('Isı ve Sıcaklık', 'İsi')).toBe(false);
  });
});

describe('formatContentDate', () => {
  it.each(['UTC', 'Europe/Istanbul', 'America/Los_Angeles'])(
    '%s ortamında belge tarihini İstanbul takvimine göre gösterir',
    (timeZone) => {
      vi.stubEnv('TZ', timeZone);

      expect(formatContentDate('2026-11-03T21:00:00.000Z')).toBe('04 Kas 2026');
      expect(formatContentDate('2026-12-31T22:30:00.000Z')).toBe('01 Oca 2027');
    },
  );

  it.each([null, undefined, ''])(
    'boş tarihte yer tutucu gösterir: %s',
    (value) => {
      expect(formatContentDate(value)).toBe('-');
    },
  );
});

describe('getSelfHostedVideo', () => {
  it('kendi alan adımızdaki videoyu yola indirger ve kapağını bulur', () => {
    const expected = {
      poster: '/videolar/benek-kesir-turta.webp',
      src: '/videolar/benek-kesir-turta.mp4',
    };
    expect(getSelfHostedVideo('/videolar/benek-kesir-turta.mp4')).toEqual(
      expected,
    );
    expect(
      getSelfHostedVideo(
        ' https://www.ugurhoca.com/videolar/benek-kesir-turta.mp4 ',
      ),
    ).toEqual(expected);
  });

  it('Supabase deposundaki videoyu kapaksız kabul eder', () => {
    expect(
      getSelfHostedVideo('https://abc.supabase.co/storage/v1/ders.webm?t=1'),
    ).toEqual({
      poster: null,
      src: 'https://abc.supabase.co/storage/v1/ders.webm?t=1',
    });
  });

  it.each([
    null,
    undefined,
    '',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://example.com/ders.mp4',
    '//example.com/ders.mp4',
    'http://www.ugurhoca.com/ders.mp4',
    'https://ugurhoca.com.example.com/ders.mp4',
    'javascript:alert(1)//.mp4',
    '/documents/foy.pdf',
  ])('%s için oynatıcı açmaz', (url) => {
    expect(getSelfHostedVideo(url)).toBeNull();
  });
});
