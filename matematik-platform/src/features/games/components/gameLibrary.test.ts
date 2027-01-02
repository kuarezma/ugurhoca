import { describe, expect, it } from 'vitest';
import type { GameCategoryId } from '../types';
import { gameCategories, games } from './gameLibrary';

const categoryGameIds: Record<GameCategoryId, number[]> = {
  'speed-race': [1, 11, 15, 16, 19, 20, 26],
  'fractions-ratio': [7, 9, 13, 21],
  'geometry-coord': [17, 22, 25, 28],
  'algebra-logic': [2, 4, 8, 10, 24],
  'space-action': [12, 14, 23, 27],
  'memory-puzzle': [3, 5, 6, 18],
};

describe('gameLibrary', () => {
  it('contains 28 registered games with unique ids', () => {
    expect(games.length).toBe(28);
    const ids = games.map((g) => g.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(28);
    expect(ids).toEqual(Array.from({ length: 28 }, (_, i) => i + 1));
  });

  it('ensures all games have valid metadata and components', () => {
    games.forEach((game) => {
      expect(game.title).toBeTruthy();
      expect(game.description).toBeTruthy();
      expect(game.grade).toBeTruthy();
      expect(game.grades.length).toBeGreaterThan(0);
      const sorted = [...game.grades].sort((a, b) => a - b);
      const expectedRange =
        sorted.length === 1
          ? String(sorted[0])
          : `${sorted[0]}-${sorted[sorted.length - 1]}`;
      expect(game.grade).toBe(expectedRange);
      expect(game.difficulty).toBeTruthy();
      expect(game.color).toBeTruthy();
      expect(game.icon).toBeDefined();
      expect(game.component).toBeDefined();
    });
  });

  it('assigns all games to their expected categories and illustrated covers', () => {
    expect(gameCategories.map(({ id }) => id)).toEqual(
      Object.keys(categoryGameIds),
    );

    for (const { id, coverImage, coverAlt } of gameCategories) {
      const categoryGames = games.filter((game) => game.category === id);
      expect(categoryGames.map((game) => game.id)).toEqual(categoryGameIds[id]);
      expect(coverImage).toBe(`/images/games/cat-${id}.webp`);
      expect(coverAlt.trim()).not.toBe('');

      for (const game of categoryGames) {
        expect(game.coverImage).toBe(coverImage);
        expect(game.coverAlt).toBe(coverAlt);
      }
    }
  });

  it('includes the newly added games with correct identifiers', () => {
    const expectedTitles = [
      'Pizza Ustası',
      'Matematik Ninja',
      'Köstebek Avı',
      'Hızlı Şoför',
      'Koordinat Korsanı',
      'Sayı Kulesi',
      'Matematik Düellosu',
      'Penaltı Şampiyonu',
      'İksir Laboratuvarı',
      'Dinozor Macerası',
      'Meteor Savunması',
      'Gizli Ajan: Kasa Şifresi',
      'Okçu Şampiyonu',
      'TOGG & Süper Garaj Yarışı',
      'Pac-Matik: Ok Labirenti',
      '3B Uzamsal Hız Yarışı',
    ];

    expectedTitles.forEach((title) => {
      const found = games.find((g) => g.title === title);
      expect(found).toBeDefined();
      expect(found?.id).toBeGreaterThanOrEqual(13);
      expect(found?.id).toBeLessThanOrEqual(28);
    });
  });
});
