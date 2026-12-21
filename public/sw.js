const CACHE_NAME = 'saheb-world-v1.6.0';
const MEDIA_CACHE_NAME = 'saheb-world-media-v1';
const MEDIA_MAX_ENTRIES = 300;
const PRESERVED_CACHES = new Set([
  CACHE_NAME,
  MEDIA_CACHE_NAME,
  'sahebworld-sacred-scriptures-v3',
  'sahebworld-pinned-audio-v1',
]);

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/images/saheb_world_logo_main.webp',
  '/images/seal_01.webp',
  '/images/seal_02.webp',
  '/images/seal_03.webp',
  '/images/Charoyug_01.webp',
  '/images/Satguru_ji_02.webp',
  '/images/Satguru_ji_03.webp',
  '/images/Satguruji_04.webp',
  '/images/Satguru_ji_05.webp',
  '/images/Sahebji_20.webp',
  '/images/Ulta_variksh.webp',
  '/pwa-192x192.webp',
  '/pwa-512x512.webp',
  '/pwa-maskable-192x192.webp',
  '/pwa-maskable-512x512.webp',
  '/apple-touch-icon.webp',
  '/icon-192.png',
  '/icon-512.png',
  '/favicon-32x32.png',
  '/favicon-16x16.png',
  '/apple-touch-icon.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-192x192.png',
  '/pwa-maskable-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        // Fetch precache entries in small batches to avoid bursting proxy/CDN rate limits
        for (let i = 0; i < PRECACHE_URLS.length; i += 3) {
          const batch = PRECACHE_URLS.slice(i, i + 3);
          await Promise.allSettled(
            batch.map((url) =>
              fetch(url, { credentials: 'same-origin' })
                .then((res) => (res && res.status === 200 ? cache.put(url, res) : undefined))
                .catch(() => {})
            )
          );
        }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) => {
            if (!PRESERVED_CACHES.has(cacheName) && !cacheName.startsWith('sahebworld-')) {
              return caches.delete(cacheName);
            }
            return Promise.resolve(false);
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

async function putWithCap(cacheName, request, response, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response);
    if (maxEntries) {
      const keys = await cache.keys();
      if (keys.length > maxEntries) {
        const overflow = keys.length - maxEntries;
        for (let i = 0; i < overflow; i++) {
          await cache.delete(keys[i]);
        }
      }
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function isMediaUrl(url) {
  return (
    url.hostname.endsWith('.imgur.com') ||
    url.hostname.endsWith('.githubusercontent.com')
  );
}

function isViteDevAsset(url) {
  return (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/@') ||
      url.pathname.startsWith('/src/') ||
      url.pathname.startsWith('/node_modules/') ||
      url.pathname.startsWith('/__aistudio') ||
      url.searchParams.has('t') ||
      url.searchParams.has('import'))
  );
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  let reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch {
    return;
  }

  if (reqUrl.protocol !== 'http:' && reqUrl.protocol !== 'https:') return;
  if (isViteDevAsset(reqUrl)) return;
  if (reqUrl.origin === self.location.origin && reqUrl.pathname.startsWith('/api/')) return;

  if (reqUrl.origin === self.location.origin && reqUrl.pathname === '/version.json') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/version.json'))
    );
    return;
  }

  // Cache-First strategy for static remote mirror assets
  if (isMediaUrl(reqUrl)) {
    event.respondWith(
      caches.open(MEDIA_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const networkResponse = await fetch(event.request);
        if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
          putWithCap(MEDIA_CACHE_NAME, event.request, networkResponse.clone(), MEDIA_MAX_ENTRIES);
        }
        return networkResponse;
      })
    );
    return;
  }

  // Navigation requests: NetworkFirst with immediate offline HTML shell fallback
  if (
    event.request.mode === 'navigate' ||
    (reqUrl.origin === self.location.origin &&
      (reqUrl.pathname === '/' || reqUrl.pathname === '/index.html'))
  ) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            putWithCap(CACHE_NAME, event.request, networkResponse.clone());
          }
          return networkResponse;
        })
        .catch(async () => {
          const exact = await caches.match(event.request, { ignoreSearch: true });
          if (exact) return exact;
          const indexMatch = await caches.match('/index.html');
          if (indexMatch) return indexMatch;
          const rootMatch = await caches.match('/');
          if (rootMatch) return rootMatch;
          return new Response(
            '<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>Saheb World Offline</title></head><body><h1>Saheb World</h1><p>Offline cache ready.</p></body></html>',
            { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        })
    );
    return;
  }

  // Same-origin static assets: CacheFirst / StaleWhileRevalidate
  if (reqUrl.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
        if (cachedResponse) {
          fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                putWithCap(CACHE_NAME, event.request, networkResponse.clone());
              }
            })
            .catch(() => {});
          return cachedResponse;
        }

        return fetch(event.request).then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            putWithCap(CACHE_NAME, event.request, response.clone());
          }
          return response;
        });
      })
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('/');
      }
      return undefined;
    })
  );
});
