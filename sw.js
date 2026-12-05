const CACHE_NAME = 'scanner-cache-v1';
const ASSETS = [
  './',
  './index.html',
  'https://telegram.org/js/telegram-web-app.js' // Кэшируем и скрипт Telegram
];

// Установка (скачиваем файлы в память)
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

// Перехват запросов (отдаем из памяти, если нет сети)
self.addEventListener('fetch', (e) => {
  // Не кэшируем запросы к Google Apps Script (чтобы проверка дублей работала только онлайн)
  if (e.request.url.includes('script.google.com')) return;

  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    })
  );
});
