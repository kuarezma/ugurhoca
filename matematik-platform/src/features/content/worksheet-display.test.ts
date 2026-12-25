import { describe, expect, it } from 'vitest';
import {
  isWorksheetTopicSearch,
  resolveContentTypeFromParams,
} from './worksheet-display';

describe('resolveContentTypeFromParams', () => {
  it.each([
    ['', 'yaprak-test'],
    ['id=belge-1', 'yaprak-test'],
    ['q=kesir', 'all'],
    ['type=all', 'all'],
    ['grade=7', 'yaprak-test'],
    ['grade=9', 'all'],
    ['grade=Mezun', 'all'],
    ['grade=7&type=all', 'all'],
    ['grade=7&q=kesir', 'all'],
    ['grade=7&type=kitaplar', 'kitaplar'],
    ['category=worksheet', 'yaprak-test'],
  ])('"%s" adresinde tür %s olur', (query, expected) => {
    expect(resolveContentTypeFromParams(new URLSearchParams(query))).toBe(
      expected,
    );
  });
});

describe('isWorksheetTopicSearch', () => {
  it.each([
    ['', false],
    ['8', false],
    ['8 sınıf', false],
    ['8.sınıf', false],
    ['mezun', false],
    ['kesir', true],
  ])('"%s" konu araması mı: %s', (search, expected) => {
    expect(isWorksheetTopicSearch(search)).toBe(expected);
  });
});
