import { beforeEach, describe, expect, it, vi } from 'vitest';
import IceriklerPage from './page';
import { getServerAuthSnapshot } from '@/lib/auth-snapshot.server';
import type { AuthSnapshot } from '@/lib/auth-snapshot';

const redirect = vi.hoisted(() =>
  vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
);
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/lib/auth-snapshot.server', () => ({
  getServerAuthSnapshot: vi.fn(),
}));
vi.mock('@/features/content/containers/ContentsPage', () => ({
  default: () => null,
}));
vi.mock('@/features/content/server', () => {
  const empty = { count: 0, documents: [], isHydrated: true };
  return {
    loadInitialContentDocuments: vi.fn(async () => empty),
    loadInitialWorksheetDocuments: vi.fn(async () => empty),
  };
});

const snapshot = (overrides: Partial<AuthSnapshot> = {}): AuthSnapshot => ({
  email: 'ogrenci@example.com',
  grade: 7,
  id: 'ogrenci',
  isAdmin: false,
  name: 'Öğrenci',
  ...overrides,
});
const open = (params: Record<string, string> = {}) =>
  IceriklerPage({ searchParams: Promise.resolve(params) });

describe('/icerikler açılışı', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getServerAuthSnapshot).mockResolvedValue(null);
  });

  it.each([
    [7, '/icerikler?grade=7'],
    [10, '/icerikler?grade=10'],
    ['Mezun', '/icerikler?grade=Mezun'],
  ] as const)('%s öğrencisini kendi sınıfına götürür', async (grade, url) => {
    vi.mocked(getServerAuthSnapshot).mockResolvedValue(snapshot({ grade }));
    await expect(open()).rejects.toThrow(`REDIRECT ${url}`);
  });

  it('misafire ve yöneticiye sınıf kartlarını açar', async () => {
    expect((await open()).props.initialType).toBe('yaprak-test');
    vi.mocked(getServerAuthSnapshot).mockResolvedValue(
      snapshot({ isAdmin: true }),
    );
    expect((await open()).props).toMatchObject({
      initialGrade: 'all',
      initialType: 'yaprak-test',
    });
    expect(redirect).not.toHaveBeenCalled();
  });

  it.each<Record<string, string>>([
    { type: 'all' },
    { type: 'yaprak-test' },
    { grade: '5' },
    { q: 'x' },
  ])('öğrencinin açtığı %o adresini değiştirmez', async (params) => {
    vi.mocked(getServerAuthSnapshot).mockResolvedValue(snapshot());
    await open(params);
    expect(redirect).not.toHaveBeenCalled();
  });
});
