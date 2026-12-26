import { describe, expect, it, vi } from 'vitest';
import { isValidElement } from 'react';

const mocks = vi.hoisted(() => ({
  loadInitialHomeFeed: vi.fn(),
  loadRecentHomeDocuments: vi.fn(),
  loadActiveQuizCount: vi.fn(),
  loadWeeklyWorksheets: vi.fn(),
  loadWeeklyQuizzes: vi.fn(),
}));

vi.mock('@/features/home/server/loadHomeFeed', () => ({
  loadInitialHomeFeed: mocks.loadInitialHomeFeed,
  loadRecentHomeDocuments: mocks.loadRecentHomeDocuments,
  loadActiveQuizCount: mocks.loadActiveQuizCount,
  loadWeeklyWorksheets: mocks.loadWeeklyWorksheets,
  loadWeeklyQuizzes: mocks.loadWeeklyQuizzes,
}));

vi.mock('@/features/home/server/weeklyPlan', () => ({
  buildWeeklyPlan: () => ({}),
}));

vi.mock('@/features/home/server/weeklyCurriculum', () => ({
  resolveWeeklyCurriculumForDate: () => ({
    items: [],
    weekLabel: '1. Hafta',
    period: 'current',
  }),
}));

vi.mock('@/features/home/containers/HomePage', () => ({
  default: () => null,
}));

import Home from './page';

describe('Home server page', () => {
  it('duyuru, belge ve etkin test sayısı isteklerini paralel başlatır ve ilk HTML için beklemez', () => {
    const neverResolving = new Promise<never>(() => {});
    mocks.loadInitialHomeFeed.mockReturnValue(neverResolving);
    mocks.loadRecentHomeDocuments.mockReturnValue(neverResolving);
    mocks.loadActiveQuizCount.mockReturnValue(neverResolving);
    mocks.loadWeeklyWorksheets.mockReturnValue(neverResolving);
    mocks.loadWeeklyQuizzes.mockReturnValue(neverResolving);

    const element = Home();

    expect(isValidElement(element)).toBe(true);
    expect(mocks.loadInitialHomeFeed).toHaveBeenCalledTimes(1);
    expect(mocks.loadRecentHomeDocuments).toHaveBeenCalledTimes(1);
    expect(mocks.loadActiveQuizCount).toHaveBeenCalledTimes(1);
    expect(element.props.activeQuizCountPromise).toBe(neverResolving);
    expect(element.props.worksheetsPromise).toBe(neverResolving);
  });
});
