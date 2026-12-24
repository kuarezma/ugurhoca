/**
 * Arama metnini Türkçe karaktersiz küçük harfe indirger; böylece "cagri"
 * yazan öğretmen "Çağrı"yı, "isik" yazan "Işık"ı bulur.
 */
export function normalizeSearchText(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .trim();
}
