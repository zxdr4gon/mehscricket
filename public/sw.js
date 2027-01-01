// Minimal service worker. Its only job is to let the browser treat the site as installable.
// It caches NOTHING and does not answer any request itself: every request goes straight to the
// network, so cricket statistics are never served offline or from a stale copy.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {
  // Intentionally no event.respondWith(): the browser handles the request as normal.
});
