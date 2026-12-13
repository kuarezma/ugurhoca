import { supabase } from '@/lib/supabase/client';

export type PrivateStorageBucket =
  'avatars' | 'submissions' | 'support-attachments';

const STORAGE_OBJECT_PATH_REGEX =
  /^\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+)$/;

const SAFE_SEGMENT_REGEX = /^[a-zA-Z0-9._-]+$/;
const PROTOCOL_PREFIX_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const EMOJI_REGEX = /\p{Extended_Pictographic}/u;

export const DEFAULT_SIGNED_URL_EXPIRES_IN = 600;
export const DEFAULT_UPLOAD_TIMEOUT_MS = 120_000;
const BATCH_MAX_SIZE = 100;

export type SignedPrivateFileEntry = {
  expiresAt: number;
  url: string;
};

type BatchWaiter = {
  objectPath: string;
  resolve: (entry: SignedPrivateFileEntry | null) => void;
};

const signedUrlCache = new Map<string, SignedPrivateFileEntry>();
const inFlightRequests = new Map<
  string,
  Promise<SignedPrivateFileEntry | null>
>();
const pendingBatches = new Map<
  string,
  {
    bucket: string;
    expiresIn: number;
    scheduled: boolean;
    waiters: BatchWaiter[];
  }
>();

let cacheEpoch = 0;
let authListenerAttached = false;
let lastAuthUserId: string | null | undefined = undefined;

const makeCacheKey = (bucket: string, objectPath: string) =>
  `${bucket}::${objectPath}`;

const getCacheSafetyMarginMs = (expiresIn: number) =>
  Math.min(60_000, Math.max(5_000, Math.floor(expiresIn * 200)));

export const clearPrivateFileUrlCache = () => {
  cacheEpoch += 1;
  signedUrlCache.clear();
  inFlightRequests.clear();
};

const ensureAuthCacheInvalidation = () => {
  if (authListenerAttached || typeof window === 'undefined') {
    return;
  }
  const authApi = (
    supabase as {
      auth?: {
        onAuthStateChange?: (
          callback: (
            event: string,
            session: { user?: { id?: string } | null } | null,
          ) => void,
        ) => unknown;
      };
    }
  ).auth;

  if (typeof authApi?.onAuthStateChange !== 'function') {
    return;
  }

  authListenerAttached = true;
  authApi.onAuthStateChange((event, session) => {
    const nextUserId = session?.user?.id ?? null;
    if (
      event === 'SIGNED_OUT' ||
      event === 'USER_UPDATED' ||
      (lastAuthUserId !== undefined && lastAuthUserId !== nextUserId)
    ) {
      clearPrivateFileUrlCache();
    }
    lastAuthUserId = nextUserId;
  });
};

const isAllowedSupabaseHost = (hostname: string) => {
  const normalized = hostname.toLowerCase();
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (configuredUrl) {
    try {
      const configuredHost = new URL(configuredUrl).hostname.toLowerCase();
      if (normalized === configuredHost) {
        return true;
      }
    } catch {
      // Ignore malformed env URL and fall back to standard Supabase domains.
    }
  }

  return (
    normalized.endsWith('.supabase.co') || normalized.endsWith('.supabase.in')
  );
};

/**
 * Yeni yazılan depolama yolları için sıkı doğrulama (URL yok, boşluk/Türkçe/% yok).
 */
const validateStrictObjectPath = (rawPath: string): string | null => {
  if (
    !rawPath ||
    rawPath.startsWith('/') ||
    rawPath.endsWith('/') ||
    rawPath.includes('\\') ||
    rawPath.includes('//') ||
    rawPath.includes('..') ||
    rawPath.includes('\0') ||
    /\s/.test(rawPath) ||
    EMOJI_REGEX.test(rawPath)
  ) {
    return null;
  }

  const segments = rawPath.split('/');
  if (segments.length < 2) {
    return null;
  }

  for (const segment of segments) {
    if (
      !segment ||
      segment === '.' ||
      segment === '..' ||
      segment.includes('..') ||
      !SAFE_SEGMENT_REGEX.test(segment)
    ) {
      return null;
    }
  }

  return segments.join('/');
};

/**
 * Eski tam URL veya göreli yol okuması:
 * - Tam URL'den çıkan yol segment bazında TEK kez çözülür (çift kodlama bozulmaz).
 * - Boşluk, Türkçe karakter, `%` ve uzantısız ad kabul edilir.
 * - `..` segmenti, `.`, `\`, NUL ve boş segment reddedilir.
 */
const validateReadableObjectPath = (
  rawPath: string,
  options: { allowSingleSegment: boolean; decodeOnce: boolean },
): string | null => {
  if (!rawPath || rawPath.startsWith('/') || rawPath.endsWith('/')) {
    return null;
  }

  if (
    rawPath.includes('\\') ||
    rawPath.includes('//') ||
    rawPath.includes('\0')
  ) {
    return null;
  }

  const rawSegments = rawPath.split('/');
  if (!options.allowSingleSegment && rawSegments.length < 2) {
    return null;
  }

  const decodedSegments: string[] = [];

  for (const rawSegment of rawSegments) {
    if (!rawSegment) {
      return null;
    }

    let segment = rawSegment;
    if (options.decodeOnce) {
      try {
        segment = decodeURIComponent(rawSegment);
      } catch {
        return null;
      }
    } else if (rawSegment.toLowerCase() === '%2e%2e') {
      return null;
    }

    if (
      !segment ||
      segment === '.' ||
      segment === '..' ||
      segment.includes('/') ||
      segment.includes('\\') ||
      segment.includes('\0')
    ) {
      return null;
    }

    decodedSegments.push(segment);
  }

  return decodedSegments.join('/');
};

const extractRawPathnameFromHttpUrl = (trimmedUrl: string): string | null => {
  const withoutQueryOrHash = trimmedUrl.split(/[?#]/, 1)[0] ?? '';
  const schemeEnd = withoutQueryOrHash.indexOf('://');
  if (schemeEnd < 0) {
    return null;
  }
  const pathStart = withoutQueryOrHash.indexOf('/', schemeEnd + 3);
  if (pathStart < 0) {
    return null;
  }
  return withoutQueryOrHash.slice(pathStart);
};

export const isSafeStorageObjectPath = (
  value: string | null | undefined,
): value is string => {
  if (!value || typeof value !== 'string') {
    return false;
  }

  const trimmed = value.trim();
  if (
    !trimmed ||
    trimmed !== value ||
    trimmed.includes('?') ||
    trimmed.includes('#') ||
    PROTOCOL_PREFIX_REGEX.test(trimmed) ||
    trimmed.startsWith('/')
  ) {
    return false;
  }

  return validateStrictObjectPath(trimmed) === trimmed;
};

export const extractObjectPath = (
  bucket: string,
  value: string | null | undefined,
): string | null => {
  if (!bucket || !value || typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith('/storage/v1/object/')) {
    const pathname = trimmed.split(/[?#]/, 1)[0] ?? '';
    const match = STORAGE_OBJECT_PATH_REGEX.exec(pathname);
    if (!match || match[1] !== bucket) {
      return null;
    }
    return validateReadableObjectPath(match[2] ?? '', {
      allowSingleSegment: bucket === 'documents',
      decodeOnce: true,
    });
  }

  if (PROTOCOL_PREFIX_REGEX.test(trimmed)) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      return null;
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    if (!isAllowedSupabaseHost(parsed.hostname)) {
      return null;
    }

    // new URL() `..` segmentlerini sadeleştirdiği için ham pathname üzerinden doğrulama yapılır.
    const rawPathname = extractRawPathnameFromHttpUrl(trimmed);
    if (!rawPathname) {
      return null;
    }

    const match = STORAGE_OBJECT_PATH_REGEX.exec(rawPathname);
    if (!match || match[1] !== bucket) {
      return null;
    }

    return validateReadableObjectPath(match[2] ?? '', {
      allowSingleSegment: bucket === 'documents',
      decodeOnce: true,
    });
  }

  if (trimmed.startsWith('/')) {
    return null;
  }

  const withoutQuery = trimmed.split(/[?#]/, 1)[0] ?? '';
  return validateReadableObjectPath(withoutQuery, {
    allowSingleSegment: false,
    decodeOnce: false,
  });
};

export const isLegacyPublicSupportUrl = (
  value: string | null | undefined,
): boolean => {
  if (!value || typeof value !== 'string') {
    return false;
  }

  const objectPath = extractObjectPath('documents', value);
  return Boolean(objectPath && objectPath.startsWith('support_'));
};

export const getCachedPrivateFileUrl = (
  bucket: string,
  value: string | null | undefined,
  expiresIn = DEFAULT_SIGNED_URL_EXPIRES_IN,
): SignedPrivateFileEntry | null => {
  const objectPath = extractObjectPath(bucket, value);
  if (!objectPath) {
    return null;
  }
  const entry = signedUrlCache.get(makeCacheKey(bucket, objectPath));
  if (!entry) {
    return null;
  }
  if (entry.expiresAt - Date.now() <= getCacheSafetyMarginMs(expiresIn)) {
    return null;
  }
  return entry;
};

const flushBatch = async (batchKey: string) => {
  const batch = pendingBatches.get(batchKey);
  if (!batch) {
    return;
  }
  pendingBatches.delete(batchKey);

  const { bucket, expiresIn, waiters } = batch;
  if (waiters.length === 0) {
    return;
  }

  const epochAtStart = cacheEpoch;
  const uniquePaths = [...new Set(waiters.map((w) => w.objectPath))];
  const resolvedByPath = new Map<string, SignedPrivateFileEntry | null>();
  const storageBucket = supabase.storage.from(bucket);

  const hasBatchMethod = typeof storageBucket?.createSignedUrls === 'function';

  try {
    if (hasBatchMethod) {
      for (let i = 0; i < uniquePaths.length; i += BATCH_MAX_SIZE) {
        const slice = uniquePaths.slice(i, i + BATCH_MAX_SIZE);
        const signedAt = Date.now();
        const { data, error } = await storageBucket.createSignedUrls(
          slice,
          expiresIn,
        );

        if (error || !Array.isArray(data)) {
          for (const p of slice) {
            resolvedByPath.set(p, null);
          }
          continue;
        }

        const expiresAt = signedAt + expiresIn * 1000;
        for (let idx = 0; idx < slice.length; idx += 1) {
          const expectedPath = slice[idx];
          const item =
            data.find((entry) => entry?.path === expectedPath) ?? data[idx];
          if (item && !item.error && item.signedUrl) {
            const cacheEntry: SignedPrivateFileEntry = {
              expiresAt,
              url: item.signedUrl,
            };
            resolvedByPath.set(expectedPath, cacheEntry);
            if (epochAtStart === cacheEpoch) {
              signedUrlCache.set(
                makeCacheKey(bucket, expectedPath),
                cacheEntry,
              );
            }
          } else {
            resolvedByPath.set(expectedPath, null);
          }
        }
      }
    } else if (typeof storageBucket?.createSignedUrl === 'function') {
      await Promise.all(
        uniquePaths.map(async (objectPath) => {
          const signedAt = Date.now();
          const { data, error } = await storageBucket.createSignedUrl(
            objectPath,
            expiresIn,
          );
          if (!error && data?.signedUrl) {
            const cacheEntry: SignedPrivateFileEntry = {
              expiresAt: signedAt + expiresIn * 1000,
              url: data.signedUrl,
            };
            resolvedByPath.set(objectPath, cacheEntry);
            if (epochAtStart === cacheEpoch) {
              signedUrlCache.set(makeCacheKey(bucket, objectPath), cacheEntry);
            }
          } else {
            resolvedByPath.set(objectPath, null);
          }
        }),
      );
    }
  } catch {
    for (const p of uniquePaths) {
      if (!resolvedByPath.has(p)) {
        resolvedByPath.set(p, null);
      }
    }
  }

  for (const waiter of waiters) {
    waiter.resolve(resolvedByPath.get(waiter.objectPath) ?? null);
  }
};

export const resolvePrivateFileUrlEntry = async (
  bucket: string,
  value: string | null | undefined,
  options: { expiresIn?: number; forceRefresh?: boolean } = {},
): Promise<SignedPrivateFileEntry | null> => {
  ensureAuthCacheInvalidation();

  const expiresIn = options.expiresIn ?? DEFAULT_SIGNED_URL_EXPIRES_IN;
  const forceRefresh = options.forceRefresh ?? false;
  const objectPath = extractObjectPath(bucket, value);
  if (!objectPath) {
    return null;
  }

  const cacheKey = makeCacheKey(bucket, objectPath);

  if (!forceRefresh) {
    const cached = signedUrlCache.get(cacheKey);
    if (
      cached &&
      cached.expiresAt - Date.now() > getCacheSafetyMarginMs(expiresIn)
    ) {
      return cached;
    }

    const existingInFlight = inFlightRequests.get(cacheKey);
    if (existingInFlight) {
      return existingInFlight;
    }
  }

  const batchKey = `${bucket}::${expiresIn}`;
  const requestPromise = new Promise<SignedPrivateFileEntry | null>(
    (resolve) => {
      let batch = pendingBatches.get(batchKey);
      if (!batch) {
        batch = {
          bucket,
          expiresIn,
          scheduled: false,
          waiters: [],
        };
        pendingBatches.set(batchKey, batch);
      }
      batch.waiters.push({ objectPath, resolve });

      if (!batch.scheduled) {
        batch.scheduled = true;
        queueMicrotask(() => {
          void flushBatch(batchKey);
        });
      }
    },
  );

  if (!forceRefresh) {
    inFlightRequests.set(cacheKey, requestPromise);
  }

  try {
    return await requestPromise;
  } finally {
    if (inFlightRequests.get(cacheKey) === requestPromise) {
      inFlightRequests.delete(cacheKey);
    }
  }
};

export const createPrivateFileUrl = async (
  bucket: string,
  value: string | null | undefined,
  expiresIn = DEFAULT_SIGNED_URL_EXPIRES_IN,
): Promise<string | null> => {
  const entry = await resolvePrivateFileUrlEntry(bucket, value, {
    expiresIn,
  });
  return entry?.url ?? null;
};

export const normalizeImageUploadFile = (file: File): File => {
  const normalizedType = file.type.split(';')[0]?.trim().toLowerCase() || '';
  if (normalizedType !== 'image/jpg') {
    return file;
  }
  return new File([file], file.name, {
    lastModified: file.lastModified,
    type: 'image/jpeg',
  });
};

const createUploadAbortError = () => {
  const err = new Error('Yükleme iptal edildi.');
  err.name = 'AbortError';
  return err;
};

export const isUploadAbortError = (error: unknown): boolean =>
  error instanceof Error && error.name === 'AbortError';

type UploadWithProgressOptions = {
  cacheControl?: string;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
  timeoutMs?: number;
  upsert?: boolean;
};

export const uploadPrivateFileWithProgress = async (
  bucket: string,
  path: string,
  file: Blob | File,
  options: UploadWithProgressOptions = {},
): Promise<string> => {
  const {
    cacheControl = '3600',
    onProgress,
    signal,
    timeoutMs = DEFAULT_UPLOAD_TIMEOUT_MS,
    upsert = false,
  } = options;

  if (signal?.aborted) {
    throw createUploadAbortError();
  }

  const uploadBlob =
    file instanceof File ? normalizeImageUploadFile(file) : file;

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(path, { upsert });

  if (signal?.aborted) {
    throw createUploadAbortError();
  }

  if (error || !data?.signedUrl) {
    throw error ?? new Error('Yükleme bağlantısı oluşturulamadı.');
  }

  const formData = new FormData();
  formData.append('cacheControl', cacheControl);
  formData.append('', uploadBlob);

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let settled = false;

    const cleanup = () => {
      signal?.removeEventListener('abort', handleAbort);
    };

    const finishResolve = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };

    const finishReject = (err: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    };

    const handleAbort = () => {
      if (typeof xhr.abort === 'function') {
        xhr.abort();
      }
      finishReject(createUploadAbortError());
    };

    if (signal?.aborted) {
      finishReject(createUploadAbortError());
      return;
    }

    signal?.addEventListener('abort', handleAbort, { once: true });

    xhr.open('PUT', data.signedUrl, true);
    xhr.timeout = timeoutMs;
    xhr.setRequestHeader('x-upsert', upsert ? 'true' : 'false');

    let lastReported = -1;
    const reportProgress = (percent: number) => {
      if (percent !== lastReported) {
        lastReported = percent;
        onProgress?.(percent);
      }
    };

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.min(
          100,
          Math.max(0, Math.round((event.loaded / event.total) * 100)),
        );
        reportProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        reportProgress(100);
        finishResolve();
        return;
      }

      let message = `Dosya yüklenemedi (HTTP ${xhr.status}).`;
      try {
        const parsed = JSON.parse(xhr.responseText) as {
          error?: string;
          message?: string;
        };
        if (typeof parsed.message === 'string' && parsed.message.trim()) {
          message = parsed.message;
        } else if (typeof parsed.error === 'string' && parsed.error.trim()) {
          message = parsed.error;
        }
      } catch {
        if (xhr.statusText) {
          message = xhr.statusText;
        }
      }
      finishReject(new Error(message));
    };

    xhr.onerror = () => {
      finishReject(new Error('Ağ hatası nedeniyle dosya yüklenemedi.'));
    };

    xhr.ontimeout = () => {
      finishReject(
        new Error('Yükleme zaman aşımına uğradı. Lütfen tekrar deneyin.'),
      );
    };

    xhr.onabort = () => {
      finishReject(createUploadAbortError());
    };

    xhr.send(formData);
  });

  return data.path || path;
};
