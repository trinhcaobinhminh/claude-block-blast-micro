const CACHE_VERSION = 'micro-blast-v8';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './styles.css?v=8',
  './manifest.webmanifest',
  './manifest.webmanifest?v=8',
  './js/questions.js',
  './js/sound.js',
  './js/engine.js',
  './js/app.js',
  './icons/icon-180.png',
  './icons/icon-180.png?v=8',
  './icons/icon-192.png?v=8',
  './icons/icon-512.png?v=8'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Instant-boot Stale-While-Revalidate for same-origin app assets (<50ms PWA launch)
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_VERSION).then((cache) => (
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.status === 200 && response.type === 'basic') {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => {
              if (cached) return cached;
              if (request.mode === 'navigate') {
                return cache.match('./index.html');
              }
              return undefined;
            });
          return cached || networkFetch;
        })
      ))
    );
    return;
  }

  // Stale-while-revalidate for Google Fonts
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request).then((response) => {
          if (response && (response.status === 200 || response.type === 'opaque')) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        }).catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
});
