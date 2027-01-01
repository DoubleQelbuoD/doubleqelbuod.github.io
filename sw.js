/* Double.Q — pass-through service worker (no caching, avoids stale content) */
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function () {
  /* Pass-through: let the network handle every request as usual. */
});
