/* eslint-disable */
/**
 * Service Worker Sürüm Artırma Prosedürü:
 * 1. CACHE_NAME değerini artırın (örn: 'ugurhoca-core-v4' -> 'ugurhoca-core-v5').
 * 2. STATIC_CACHE_NAME otomatik olarak `${CACHE_NAME}-static` olur.
 * 3. 'activate' dinleyicisi CACHE_NAME ve STATIC_CACHE_NAME dışındaki tüm eski önbellekleri siler.
 * 4. CORE_ASSETS içindeki tüm yolların public/ altında fiziksel olarak var olduğunu doğrulayın
 *    (eksik bir dosya install anında cache.addAll işlemini başarısız kılar).
 */
const CACHE_NAME = 'ugurhoca-core-v5';
const STATIC_CACHE_NAME = `${CACHE_NAME}-static`;
// Her deploy yeni özetli dosya adları üretir; sınır olmazsa eski chunk'lar birikir.
const MAX_STATIC_ENTRIES = 300;
const OFFLINE_URL = '/offline.html';

const CORE_ASSETS = [OFFLINE_URL, '/favicon.ico', '/icon-512.png'];

// src/proxy.ts (eski adı middleware.ts) matcher'ı ile birebir uyumlu korumalı rotalar listesi
const AUTH_ROUTES = [
  '/profil',
  '/odevler',
  '/ilerleme',
  '/canli-ders',
  '/testler',
  '/oyunlar',
  '/meydan-okuma',
  '/odak-pomodoro',
  '/admin',
];

function isAuthRoute(pathname) {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );
}

function isImmutableNextAsset(pathname) {
  return pathname.startsWith('/_next/static/');
}

function isStaticAsset(request, pathname) {
  return (
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'font' ||
    request.destination === 'image' ||
    isImmutableNextAsset(pathname)
  );
}

async function cleanOldCaches(
  cacheStorage = caches,
  currentCaches = [CACHE_NAME, STATIC_CACHE_NAME],
) {
  const keys = await cacheStorage.keys();
  const deletes = keys
    .filter((key) => !currentCaches.includes(key))
    .map((key) => cacheStorage.delete(key));
  return Promise.all(deletes);
}

async function trimCache(cache, maxEntries = MAX_STATIC_ENTRIES) {
  // keys() ekleme sırasıyla döner; en eski kayıtlar baştadır.
  const keys = await cache.keys();
  await Promise.all(
    keys.slice(0, Math.max(0, keys.length - maxEntries)).map((key) => cache.delete(key)),
  );
}

async function fetchAndCacheStatic(
  request,
  cacheStorage = caches,
  fetchFn = fetch,
) {
  const networkResponse = await fetchFn(request);
  if (networkResponse && networkResponse.status === 200) {
    const clone = networkResponse.clone();
    try {
      const cache = await cacheStorage.open(STATIC_CACHE_NAME);
      await cache.put(request, clone);
      await trimCache(cache);
    } catch (_) {}
    return networkResponse;
  }
  if (networkResponse && networkResponse.status === 404) {
    // Eski deploy'dan silinmiş bayat chunk; önbellekten de temizle
    try {
      const cache = await cacheStorage.open(STATIC_CACHE_NAME);
      await cache.delete(request);
    } catch (_) {}
    return networkResponse;
  }
  return networkResponse;
}

/**
 * İçerik özetli (content-hashed) `/_next/static/*` varlıkları için Cache-First (0 ms dönüş).
 * Görseller/ikonlar gibi diğer statik varlıklar için Stale-While-Revalidate (anında önbellek + arka planda tazeleme).
 */
async function handleStaticAssetRequest(
  request,
  cacheStorage = caches,
  fetchFn = fetch,
  pathname = '',
) {
  const resolvedPath =
    pathname ||
    (request && typeof request.url === 'string'
      ? new URL(request.url, 'https://local.invalid').pathname
      : '');
  const cached = await cacheStorage.match(request);

  if (cached) {
    if (!isImmutableNextAsset(resolvedPath)) {
      // Değişebilir görsel/ikon varlıklarını arka planda sessizce tazele
      fetchAndCacheStatic(request, cacheStorage, fetchFn).catch(() => {});
    }
    return cached;
  }

  return fetchAndCacheStatic(request, cacheStorage, fetchFn);
}

// Tarayıcı / Service Worker ortamında event dinleyicilerini bağla
if (typeof self !== 'undefined' && 'addEventListener' in self) {
  // 1. Kurulum: Kritik statik varlıkları ve offline sayfasını önbelleğe al
  self.addEventListener('install', (event) => {
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then((cache) => cache.addAll(CORE_ASSETS))
        .catch((err) => {
          console.error('[SW] Cache addAll hatası:', err);
        }),
    );
    self.skipWaiting();
  });

  // 2. Etkinleştirme: Eski önbellek sürümlerini temizle
  self.addEventListener('activate', (event) => {
    event.waitUntil(cleanOldCaches(caches, [CACHE_NAME, STATIC_CACHE_NAME]));
    if (self.clients && self.clients.claim) {
      self.clients.claim();
    }
  });

  // 3. Mesaj Dinleyicisi (SKIP_WAITING desteği)
  self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
      self.skipWaiting();
    }
  });

  // 4. İstek Yakalama & Akıllı Önbellek Stratejisi
  self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Sadece aynı kökenli (same-origin) GET isteklerini işle
    if (request.method !== 'GET' || url.origin !== self.location.origin) return;

    // API ve dinamik servis çağrılarını doğrudan ağa yönlendir (hiç önbelleklenmez)
    if (
      url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/monitoring')
    ) {
      return;
    }

    // Statik Varlıklar: /_next/static/* Cache-First (0 ms), görsel/ikon Stale-While-Revalidate
    if (isStaticAsset(request, url.pathname)) {
      event.respondWith(
        handleStaticAssetRequest(request, caches, fetch, url.pathname),
      );
      return;
    }

    // Navigasyon / HTML Sayfa İstekleri (her zaman ağ öncelikli, çevrimdışında offline.html)
    if (request.mode === 'navigate' || request.destination === 'document') {
      event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
    }
  });
}

// Test ortamı (Node/Vitest) için dışa aktarma (tarayıcıda etkisizdir)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CACHE_NAME,
    STATIC_CACHE_NAME,
    OFFLINE_URL,
    CORE_ASSETS,
    AUTH_ROUTES,
    isAuthRoute,
    isImmutableNextAsset,
    isStaticAsset,
    cleanOldCaches,
    trimCache,
    handleStaticAssetRequest,
  };
}
