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
  './manifest.json',
  // BGM
  './assets/sounds/2_23_AM.mp3',
  // 称号画像
  './assets/titles/title_tram.png',
  './assets/titles/title_local.png',
  './assets/titles/title_rapid.png',
  './assets/titles/title_express.png',
  './assets/titles/title_thunderbird.png',
  './assets/titles/title_railstar.png',
  './assets/titles/title_kodama.png',
  './assets/titles/title_hikari.png',
  './assets/titles/title_nozomi.png',
  './assets/titles/title_doctoryellow.png',
  './assets/titles/title_maglev.png',
  './assets/titles/title_secret.png',
  // スタンプ画像
  './assets/stamps/stamp_tokyo.png',
  './assets/stamps/stamp_shinjuku.png',
  './assets/stamps/stamp_shibuya.png',
  './assets/stamps/stamp_osaka.png',
  './assets/stamps/stamp_kyoto.png',
  './assets/stamps/stamp_nagoya.png',
  './assets/stamps/stamp_hakata.png',
  './assets/stamps/stamp_sapporo.png',
  './assets/stamps/stamp_hakodate.png',
  './assets/stamps/stamp_kanazawa.png',
  './assets/stamps/stamp_omiya.png',
  './assets/stamps/stamp_saitama.png',
  './assets/stamps/stamp_washinomiya.png',
  './assets/stamps/stamp_secret.png',
  // PWAアイコン
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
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
