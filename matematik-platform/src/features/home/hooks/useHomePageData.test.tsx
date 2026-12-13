import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HomeStudentSummaryResponse } from '@/app/api/home/summary/route';
import {
  clearUserProfileCache,
  getCurrentUserProfile,
  redirectToHome,
  signOutClient,
} from '@/lib/auth-client';
import { getStorageUserId } from '@/lib/userScopedStorage';
import type { AppUser } from '@/types';
import { useHomePageData } from './useHomePageData';

const { mockRouter, authListeners, mockUnsubscribe } = vi.hoisted(() => ({
  mockRouter: { push: vi.fn(), replace: vi.fn() },
  authListeners: new Set<
    (event: string, session: { user?: { id: string } } | null) => void
  >(),
  mockUnsubscribe: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
}));

vi.mock('@/lib/auth-client', () => ({
  clearUserProfileCache: vi.fn(),
  getCurrentUserProfile: vi.fn(),
  redirectToHome: vi.fn(),
  signOutClient: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/lib/userScopedStorage', () => ({
  getStorageUserId: vi.fn(),
}));

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      onAuthStateChange: vi.fn(
        (
          cb: (
            event: string,
            session: { user?: { id: string } } | null,
          ) => void,
        ) => {
          authListeners.add(cb);
          return {
            data: {
              subscription: {
                unsubscribe: () => {
                  authListeners.delete(cb);
                  mockUnsubscribe();
                },
              },
            },
          };
        },
      ),
    },
  },
}));

const studentA: AppUser = {
  id: 'student-a',
  name: 'Ayşe Yılmaz',
  email: 'ayse@example.com',
  grade: 7,
  isAdmin: false,
};

const studentB: AppUser = {
  id: 'student-b',
  name: 'Mehmet Kaya',
  email: 'mehmet@example.com',
  grade: 8,
  isAdmin: false,
};

const summaryFor = (userId: string): HomeStudentSummaryResponse => ({
  authenticated: true,
  userId,
  grade: 7,
  role: 'student',
  primaryAssignment: {
    id: `assign-${userId}`,
    title: 'Oran Orantı Testi',
    description: 'Sayfa 10',
    unitOrTopic: 'Oran Orantı',
    dueAt: '2026-12-15T18:00:00+03:00',
    isOverdue: false,
    badgeLabel: 'ÖDEV · 15 ARALIK TESLİM',
    href: `/odevler?assignmentId=assign-${userId}`,
  },
  activePendingCount: 1,
  staleOverdueCount: 0,
  returnedAssignment: null,
  unreadSharedDocsCount: 2,
});

describe('useHomePageData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authListeners.clear();
    delete document.documentElement.dataset.auth;
    vi.mocked(getStorageUserId).mockReturnValue(null);
    vi.stubGlobal('fetch', vi.fn());
  });

  it('misafir açılışında summary null, summaryStatus ready ve dataset.auth 0 ayarlar', async () => {
    vi.mocked(getCurrentUserProfile).mockResolvedValue(null);

    const { result } = renderHook(() => useHomePageData());

    expect(result.current.hasAuthHint).toBe(false);

    await waitFor(() => {
      expect(result.current.summaryStatus).toBe('ready');
    });

    expect(result.current.user).toBeNull();
    expect(result.current.summary).toBeNull();
    expect(result.current.hasAuthHint).toBe(false);
    expect(document.documentElement.dataset.auth).toBe('0');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('ödevli öğrenci açılışında kimlik eşleşmesini doğrular ve özeti döndürür', async () => {
    vi.mocked(getStorageUserId).mockReturnValue(studentA.id);
    vi.mocked(getCurrentUserProfile).mockResolvedValue({
      profile: studentA,
      session: {} as never,
    });
    const expectedSummary = summaryFor(studentA.id);
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify(expectedSummary), { status: 200 }),
    );

    const { result } = renderHook(() => useHomePageData());

    await waitFor(() => {
      expect(result.current.summaryStatus).toBe('ready');
    });

    expect(fetch).toHaveBeenCalledWith(
      '/api/home/summary',
      expect.objectContaining({
        cache: 'no-store',
        credentials: 'same-origin',
        signal: expect.any(AbortSignal),
      }),
    );
    expect(result.current.user).toEqual(studentA);
    expect(result.current.hasAuthHint).toBe(true);
    expect(result.current.summary).toEqual(expectedSummary);
    expect(document.documentElement.dataset.auth).toBe('1');
  });

  it('ağ veya HTTP hatasında summaryStatus error döner ve reloadSummary ile tekrar dener', async () => {
    vi.mocked(getStorageUserId).mockReturnValue(studentA.id);
    vi.mocked(getCurrentUserProfile).mockResolvedValue({
      profile: studentA,
      session: {} as never,
    });
    vi.mocked(fetch)
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(summaryFor(studentA.id)), { status: 200 }),
      );

    const { result } = renderHook(() => useHomePageData());

    await waitFor(() => {
      expect(result.current.summaryStatus).toBe('error');
    });
    expect(result.current.summary).toBeNull();

    act(() => {
      result.current.reloadSummary();
    });

    expect(result.current.summaryStatus).toBe('loading');

    await waitFor(() => {
      expect(result.current.summaryStatus).toBe('ready');
    });
    expect(result.current.summary?.userId).toBe(studentA.id);
  });

  it('hesap değişiminde ve çıkışta önceki öğrencinin verisini anında temizler', async () => {
    vi.mocked(getStorageUserId).mockReturnValue(studentA.id);
    vi.mocked(getCurrentUserProfile).mockResolvedValue({
      profile: studentA,
      session: {} as never,
    });
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify(summaryFor(studentA.id)), { status: 200 }),
    );

    const { result } = renderHook(() => useHomePageData());

    await waitFor(() => {
      expect(result.current.summary?.userId).toBe(studentA.id);
    });

    let resolveNextProfile!: (
      value: { profile: AppUser; session: never } | null,
    ) => void;
    vi.mocked(getCurrentUserProfile).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveNextProfile = resolve;
        }),
    );

    act(() => {
      for (const listener of authListeners) {
        listener('SIGNED_IN', { user: { id: studentB.id } });
      }
    });

    // Hesap değiştiğinde yeni yanıt gelmeden önce eski öğrencinin verisi hemen null olur.
    expect(result.current.user).toBeNull();
    expect(result.current.summary).toBeNull();
    expect(document.documentElement.dataset.auth).toBe('0');
    expect(clearUserProfileCache).toHaveBeenCalled();

    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify(summaryFor(studentB.id)), { status: 200 }),
    );
    await act(async () => {
      resolveNextProfile({ profile: studentB, session: {} as never });
    });

    await waitFor(() => {
      expect(result.current.summary?.userId).toBe(studentB.id);
    });

    await act(async () => {
      await result.current.handleLogout();
    });

    expect(signOutClient).toHaveBeenCalledOnce();
    expect(redirectToHome).toHaveBeenCalledWith(mockRouter);
    expect(result.current.user).toBeNull();
    expect(result.current.summary).toBeNull();
    expect(document.documentElement.dataset.auth).toBe('0');
  });

  it('oturum çerezi varken profil çözümlemesi ağ hatası verirse takılı iskelette kalmaz', async () => {
    document.documentElement.dataset.auth = '1';
    vi.mocked(getStorageUserId).mockReturnValue(studentA.id);
    vi.mocked(getCurrentUserProfile).mockRejectedValueOnce(
      new Error('Token refresh network error'),
    );

    const { result } = renderHook(() => useHomePageData());

    await waitFor(() => {
      expect(result.current.summaryStatus).toBe('error');
    });

    expect(result.current.user).toBeNull();
    expect(result.current.hasAuthHint).toBe(false);
    expect(document.documentElement.dataset.auth).toBe('0');
  });
});
