/**
 * PEAC3Craft PDF Service Worker v55
 * Enables PWA installability on Desktop, Mobile, and Tablet
 * Network-First Strategy to ensure users always receive latest real-time updates!
 */
const CACHE_NAME = 'peac3craft-pdf-v55';
const ASSETS_TO_CACHE = [
  '/',
  '/view.html',
  '/js/modules/cloud-uploader.js',
  '/manifest.json',
  '/img/peacraft-hero.png',
  '/img/icon-192.svg',
  '/img/icon-512.svg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('SW pre-cache warning:', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('SW: Purging old cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Never intercept API calls
  if (event.request.url.includes('/api/')) {
    return;
  }

  // Network-First for all HTML navigation and pages
  if (event.request.mode === 'navigate' || event.request.destination === 'document' || event.request.url.endsWith('/') || event.request.url.includes('index.html')) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/')))
    );
    return;
  }

  // Network-First with cache fallback for all scripts, styles, and assets
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
