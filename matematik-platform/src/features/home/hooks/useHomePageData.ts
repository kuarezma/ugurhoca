'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { HomeStudentSummaryResponse } from '@/app/api/home/summary/route';
import {
  clearUserProfileCache,
  getCurrentUserProfile,
  redirectToHome,
  signOutClient,
} from '@/lib/auth-client';
import { supabase } from '@/lib/supabase/client';
import { getStorageUserId } from '@/lib/userScopedStorage';
import type { AppUser } from '@/types';

export type HomeSummaryStatus = 'idle' | 'loading' | 'ready' | 'error';
export type AuthenticatedHomeSummary = Extract<
  HomeStudentSummaryResponse,
  { authenticated: true }
>;

export type UseHomePageDataResult = {
  user: AppUser | null;
  hasAuthHint: boolean;
  summary: AuthenticatedHomeSummary | null;
  summaryStatus: HomeSummaryStatus;
  reloadSummary: () => void;
  handleLogout: () => Promise<void>;
};

const setHtmlAuthDataset = (value: '0' | '1') => {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.auth = value;
  }
};

const isAbortError = (error: unknown, signal?: AbortSignal): boolean =>
  Boolean(signal?.aborted) ||
  (error instanceof Error && error.name === 'AbortError');

/**
 * Ana sayfa için istemci oturum profilini ve doğrulanmış öğrenci ödev özetini yönetir.
 */
export const useHomePageData = (): UseHomePageDataResult => {
  const router = useRouter();

  const [user, setUser] = useState<AppUser | null>(null);
  const [hasAuthHint, setHasAuthHint] = useState(false);
  const [summary, setSummary] = useState<AuthenticatedHomeSummary | null>(null);
  const [summaryStatus, setSummaryStatus] = useState<HomeSummaryStatus>('idle');

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const currentUserIdRef = useRef<string | null>(null);
  const disposedRef = useRef(false);

  const loadHomeData = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const requestId = ++requestIdRef.current;

    setSummaryStatus('loading');

    try {
      const profileResult = await getCurrentUserProfile({
        redirectToLogin: false,
      });

      if (
        disposedRef.current ||
        controller.signal.aborted ||
        requestId !== requestIdRef.current
      ) {
        return;
      }

      if (!profileResult) {
        currentUserIdRef.current = null;
        setUser(null);
        setSummary(null);
        setHasAuthHint(false);
        setSummaryStatus('ready');
        setHtmlAuthDataset('0');
        return;
      }

      const profile = profileResult.profile;
      currentUserIdRef.current = profile.id;
      setUser(profile);
      setHasAuthHint(true);
      setHtmlAuthDataset('1');

      const response = await fetch('/api/home/summary', {
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller.signal,
      });

      if (
        disposedRef.current ||
        controller.signal.aborted ||
        requestId !== requestIdRef.current
      ) {
        return;
      }

      if (!response.ok) {
        setSummary(null);
        setSummaryStatus('error');
        return;
      }

      const data = (await response.json()) as HomeStudentSummaryResponse;

      if (
        disposedRef.current ||
        controller.signal.aborted ||
        requestId !== requestIdRef.current
      ) {
        return;
      }

      if (!data.authenticated) {
        currentUserIdRef.current = null;
        setSummary(null);
        setHasAuthHint(false);
        setSummaryStatus('ready');
        setHtmlAuthDataset('0');
        return;
      }

      if (data.userId !== profile.id) {
        setSummary(null);
        setSummaryStatus('error');
        return;
      }

      setSummary(data);
      setSummaryStatus('ready');
      setHtmlAuthDataset('1');
    } catch (error) {
      if (
        disposedRef.current ||
        isAbortError(error, controller.signal) ||
        requestId !== requestIdRef.current
      ) {
        return;
      }

      if (currentUserIdRef.current === null) {
        setUser(null);
        setHasAuthHint(false);
        setHtmlAuthDataset('0');
      }
      setSummary(null);
      setSummaryStatus('error');
    }
  }, []);

  useEffect(() => {
    disposedRef.current = false;
    setHasAuthHint(getStorageUserId() !== null);
    void loadHomeData();

    const authSubscription =
      typeof supabase?.auth?.onAuthStateChange === 'function'
        ? supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'INITIAL_SESSION') {
              return;
            }

            if (event === 'SIGNED_OUT' || !session?.user) {
              abortControllerRef.current?.abort();
              requestIdRef.current += 1;
              currentUserIdRef.current = null;
              setUser(null);
              setSummary(null);
              setHasAuthHint(false);
              setSummaryStatus('ready');
              setHtmlAuthDataset('0');
              return;
            }

            const nextUserId = session.user.id;
            const userChanged =
              currentUserIdRef.current !== null &&
              currentUserIdRef.current !== nextUserId;

            if (userChanged) {
              abortControllerRef.current?.abort();
              requestIdRef.current += 1;
              currentUserIdRef.current = null;
              setUser(null);
              setSummary(null);
              setHtmlAuthDataset('0');
            }

            if (
              userChanged ||
              event === 'SIGNED_IN' ||
              event === 'USER_UPDATED'
            ) {
              clearUserProfileCache();
              void loadHomeData();
            }
          }).data.subscription
        : null;

    return () => {
      disposedRef.current = true;
      abortControllerRef.current?.abort();
      authSubscription?.unsubscribe();
    };
  }, [loadHomeData]);

  const reloadSummary = useCallback(() => {
    void loadHomeData();
  }, [loadHomeData]);

  const handleLogout = useCallback(async () => {
    abortControllerRef.current?.abort();
    requestIdRef.current += 1;
    currentUserIdRef.current = null;
    setUser(null);
    setSummary(null);
    setHasAuthHint(false);
    setSummaryStatus('ready');
    setHtmlAuthDataset('0');
    await signOutClient();
    redirectToHome(router);
  }, [router]);

  return {
    user,
    hasAuthHint,
    summary,
    summaryStatus,
    reloadSummary,
    handleLogout,
  };
};
