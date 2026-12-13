'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SIGNED_URL_EXPIRES_IN,
  extractObjectPath,
  getCachedPrivateFileUrl,
  isLegacyPublicSupportUrl,
  resolvePrivateFileUrlEntry,
} from '@/lib/storage/private-files';

export type PrivateFileUrlStatus = 'idle' | 'loading' | 'ready' | 'error';

export type UsePrivateFileUrlOptions = {
  /** Legacy public `documents/support_*` URL'lerini göç tamamlanana kadar doğrudan açar. */
  allowLegacyPublicUrl?: boolean;
  /** Özel kova dışı harici http(s) URL'lerini (eski avatar vb.) doğrudan gösterir. */
  allowExternalUrlFallback?: boolean;
  expiresIn?: number;
};

export type UsePrivateFileUrlResult = {
  retry: () => void;
  status: PrivateFileUrlStatus;
  url: string | null;
};

const REFRESH_BACKOFF_DELAYS_MS = [5_000, 15_000, 45_000];

const wakeListeners = new Set<() => void>();
let sharedListenersAttached = false;

const handleSharedVisibilityChange = () => {
  if (
    typeof document !== 'undefined' &&
    document.visibilityState !== 'visible'
  ) {
    return;
  }
  for (const listener of wakeListeners) {
    listener();
  }
};

const handleSharedFocus = () => {
  for (const listener of wakeListeners) {
    listener();
  }
};

const subscribeWakeListener = (listener: () => void) => {
  wakeListeners.add(listener);
  if (!sharedListenersAttached && typeof window !== 'undefined') {
    sharedListenersAttached = true;
    document.addEventListener('visibilitychange', handleSharedVisibilityChange);
    window.addEventListener('focus', handleSharedFocus);
  }

  return () => {
    wakeListeners.delete(listener);
    if (
      sharedListenersAttached &&
      wakeListeners.size === 0 &&
      typeof window !== 'undefined'
    ) {
      sharedListenersAttached = false;
      document.removeEventListener(
        'visibilitychange',
        handleSharedVisibilityChange,
      );
      window.removeEventListener('focus', handleSharedFocus);
    }
  };
};

const getDirectFallbackUrl = (
  bucket: string,
  value: string | null | undefined,
  options: UsePrivateFileUrlOptions,
): string | null => {
  if (!value || typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith('blob:')) {
    return trimmed;
  }

  if (extractObjectPath(bucket, trimmed) !== null) {
    return null;
  }

  if (options.allowLegacyPublicUrl && isLegacyPublicSupportUrl(trimmed)) {
    return trimmed;
  }

  if (options.allowExternalUrlFallback && /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return null;
};

const computeRefreshLeadMs = (expiresIn: number) => {
  if (expiresIn <= 60) {
    return Math.max(1_000, Math.floor(expiresIn * 0.2) * 1_000);
  }
  return 60_000;
};

export function usePrivateFileUrl(
  bucket: string,
  value: string | null | undefined,
  options: UsePrivateFileUrlOptions = {},
): UsePrivateFileUrlResult {
  const {
    allowExternalUrlFallback = false,
    allowLegacyPublicUrl = false,
    expiresIn = DEFAULT_SIGNED_URL_EXPIRES_IN,
  } = options;

  const trimmedValue = typeof value === 'string' ? value.trim() : '';
  const directUrl = getDirectFallbackUrl(bucket, trimmedValue, {
    allowExternalUrlFallback,
    allowLegacyPublicUrl,
  });

  const [retryCount, setRetryCount] = useState(0);
  const currentKey = `${bucket}::${trimmedValue}::${expiresIn}::${retryCount}`;

  const [state, setState] = useState<{
    key: string;
    status: PrivateFileUrlStatus;
    url: string | null;
  }>(() => {
    if (!trimmedValue) {
      return { key: currentKey, status: 'idle', url: null };
    }
    if (directUrl) {
      return { key: currentKey, status: 'ready', url: directUrl };
    }
    const cached = getCachedPrivateFileUrl(bucket, trimmedValue, expiresIn);
    if (cached) {
      return { key: currentKey, status: 'ready', url: cached.url };
    }
    return { key: '', status: 'loading', url: null };
  });

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!trimmedValue || directUrl) {
      return;
    }

    let cancelled = false;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    let expiresAt: number | null = null;
    let hasReadyUrl = false;
    let refreshFailureCount = 0;
    let refreshInProgress = false;
    const refreshLeadMs = computeRefreshLeadMs(expiresIn);

    const clearTimer = () => {
      if (refreshTimer !== undefined) {
        clearTimeout(refreshTimer);
        refreshTimer = undefined;
      }
    };

    const scheduleNextRefresh = (targetExpiresAt: number) => {
      clearTimer();
      const delayMs = Math.max(
        1_000,
        targetExpiresAt - refreshLeadMs - Date.now(),
      );
      refreshTimer = setTimeout(() => {
        void loadSignedUrl(true, true);
      }, delayMs);
    };

    const scheduleBackoffRetry = () => {
      clearTimer();
      if (refreshFailureCount > REFRESH_BACKOFF_DELAYS_MS.length) {
        return;
      }
      const delayMs =
        REFRESH_BACKOFF_DELAYS_MS[refreshFailureCount - 1] ??
        REFRESH_BACKOFF_DELAYS_MS[REFRESH_BACKOFF_DELAYS_MS.length - 1];
      refreshTimer = setTimeout(() => {
        void loadSignedUrl(true, true);
      }, delayMs);
    };

    const loadSignedUrl = async (isRefresh: boolean, forceRefresh: boolean) => {
      if (refreshInProgress && isRefresh) {
        return;
      }
      refreshInProgress = true;

      if (!isRefresh && !hasReadyUrl) {
        const cached = !forceRefresh
          ? getCachedPrivateFileUrl(bucket, trimmedValue, expiresIn)
          : null;
        if (cached) {
          hasReadyUrl = true;
          expiresAt = cached.expiresAt;
          setState({ key: currentKey, status: 'ready', url: cached.url });
          scheduleNextRefresh(cached.expiresAt);
          refreshInProgress = false;
          return;
        }
        setState({ key: currentKey, status: 'loading', url: null });
      }

      try {
        const entry = await resolvePrivateFileUrlEntry(bucket, trimmedValue, {
          expiresIn,
          forceRefresh,
        });

        if (cancelled) {
          return;
        }

        if (!entry?.url) {
          if (hasReadyUrl) {
            refreshFailureCount += 1;
            scheduleBackoffRetry();
            return;
          }
          setState({ key: currentKey, status: 'error', url: null });
          return;
        }

        hasReadyUrl = true;
        refreshFailureCount = 0;
        expiresAt = entry.expiresAt;
        setState({ key: currentKey, status: 'ready', url: entry.url });
        scheduleNextRefresh(entry.expiresAt);
      } catch {
        if (cancelled) {
          return;
        }
        if (hasReadyUrl) {
          refreshFailureCount += 1;
          scheduleBackoffRetry();
          return;
        }
        setState({ key: currentKey, status: 'error', url: null });
      } finally {
        refreshInProgress = false;
      }
    };

    const unsubscribeWake = subscribeWakeListener(() => {
      if (cancelled || !hasReadyUrl || expiresAt === null) {
        return;
      }
      if (Date.now() >= expiresAt - refreshLeadMs) {
        refreshFailureCount = 0;
        void loadSignedUrl(true, true);
      } else {
        scheduleNextRefresh(expiresAt);
      }
    });

    // Manuel retry'da önbelleği atlayıp taze imzalı URL iste
    void loadSignedUrl(false, retryCount > 0);

    return () => {
      cancelled = true;
      clearTimer();
      unsubscribeWake();
    };
  }, [bucket, currentKey, directUrl, expiresIn, retryCount, trimmedValue]);

  if (!trimmedValue) {
    return { retry, status: 'idle', url: null };
  }

  if (directUrl) {
    return { retry, status: 'ready', url: directUrl };
  }

  if (state.key !== currentKey) {
    const cached = getCachedPrivateFileUrl(bucket, trimmedValue, expiresIn);
    if (cached && retryCount === 0) {
      return { retry, status: 'ready', url: cached.url };
    }
    return { retry, status: 'loading', url: null };
  }

  return { retry, status: state.status, url: state.url };
}

/**
 * Görüntülenen görselin imzalı URL yenilendiğinde yeniden yüklenmesini önler;
 * `src` yalnızca kaynak yol değişirse veya görsel yükleme hatası alırsa güncellenir.
 */
export function useStableMediaUrl(
  sourceKey: string | null | undefined,
  freshUrl: string | null,
  onRetry?: () => void,
) {
  const normalizedKey = typeof sourceKey === 'string' ? sourceKey.trim() : '';
  const [locked, setLocked] = useState<{ key: string; url: string | null }>({
    key: normalizedKey,
    url: freshUrl,
  });
  const displayUrl =
    locked.key === normalizedKey ? (locked.url ?? freshUrl) : freshUrl;
  const freshUrlRef = useRef(freshUrl);
  const displayUrlRef = useRef(displayUrl);

  useEffect(() => {
    freshUrlRef.current = freshUrl;
    displayUrlRef.current = displayUrl;
  }, [displayUrl, freshUrl]);

  useEffect(() => {
    setLocked((prev) => {
      if (prev.key !== normalizedKey) {
        return { key: normalizedKey, url: freshUrl };
      }
      if (!prev.url && freshUrl) {
        return { key: normalizedKey, url: freshUrl };
      }
      return prev;
    });
  }, [freshUrl, normalizedKey]);

  const handleError = useCallback(() => {
    const latest = freshUrlRef.current;
    if (latest && displayUrlRef.current !== latest) {
      setLocked({ key: normalizedKey, url: latest });
      return;
    }
    onRetry?.();
  }, [normalizedKey, onRetry]);

  return { displayUrl, handleError };
}
