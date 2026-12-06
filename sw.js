const CACHE_NAME = 'scanner-cache-v13'; // Обязательно поднимите версию
const ASSETS = [
    './',
    './index.html',
    './manifest.json',
    'https://telegram.org/js/telegram-web-app.js',
    'https://unpkg.com/html5-qrcode'
];

// Установка: кэшируем файлы по одному (чтобы ошибка одного не ломала всё)
self.addEventListener('install', (e) => {
    self.skipWaiting();
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.all(
                ASSETS.map(url => {
                    return fetch(url).then(response => {
                        // Сохраняем только успешные ответы
                        if (response.ok || response.type === 'opaque') {
                            return cache.put(url, response);
                        }
                    }).catch(err => console.log('Не удалось закэшировать:', url, err));
                })
            );
        })
    );
});

// Активация: удаляем старые версии кэша
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) => Promise.all(
            keys.map((key) => key !== CACHE_NAME && caches.delete(key))
        ))
    );
    self.clients.claim();
});

// Перехват запросов
self.addEventListener('fetch', (e) => {
    // Работаем только с GET-запросами
    if (e.request.method !== 'GET') return;

    // Игнорируем запросы к Google Apps Script (они всегда должны идти в сеть)
    if (e.request.url.includes('script.google.com')) {
        e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
        return;
    }

    // Для всех остальных файлов (HTML, JS, CSS) ищем в кэше, игнорируя параметры ?tgWebAppData...
    e.respondWith(
        caches.match(e.request, { ignoreSearch: true }).then((response) => {
            if (response) {
                return response; // Нашли в кэше - отдаем (работает офлайн)
            }
            // Не нашли - идем в сеть
            return fetch(e.request);
        })
    );
});
