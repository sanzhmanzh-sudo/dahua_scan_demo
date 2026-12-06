const CACHE_NAME = 'scanner-cache-v13'; // <-- ОБНОВЛЕНО
const ASSETS = [
    './',
    './index.html',
    './manifest.json',
    'https://telegram.org/js/telegram-web-app.js',
    'https://unpkg.com/html5-qrcode'
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys().then((keys) => Promise.all(
        keys.map((key) => key !== CACHE_NAME && caches.delete(key))
    )));
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;
    if (e.request.url.includes('script.google.com')) {
        e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
        return;
    }
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((response) => {
        return response || fetch(e.request);
    }));
});
