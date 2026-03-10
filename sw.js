const CACHE_NAME = 'densha-clock-v1';

const CACHE_URLS = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/clock.js',
  './js/quiz.js',
  './js/storage.js',
  './js/trains.js',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  // キャッシュ優先、なければネットワーク
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
