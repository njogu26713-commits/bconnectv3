const CACHE_NAME = 'bconnect-shell-v7';
const APP_SHELL = [
  '/',
  '/theme.css',
  '/global.css',
  '/desktop-frame.css',
  '/shared-layout.js?v=26',
  '/bconnect-badge-nobg.png',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Display notifications sent through the Web Push API. The payload is
// optional, so a plain push event still produces a useful BConnect alert.
self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {
    payload = { body: event.data ? event.data.text() : '' };
  }
  const title = payload.title || 'BConnect';
  const options = {
    body: payload.body || payload.message || 'You have a new BConnect notification.',
    icon: payload.icon || '/icons/icon-192.png',
    badge: payload.badge || '/icons/icon-192.png',
    image: payload.image || undefined,
    requireInteraction: Boolean(payload.requireInteraction),
    tag: payload.tag || 'bconnect-notification',
    renotify: Boolean(payload.renotify),
    data: { url: payload.url || (payload.data && payload.data.url) || '/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = event.notification.data && event.notification.data.url || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      for (const client of windowClients) {
        if ('focus' in client) {
          if ('navigate' in client && new URL(targetUrl, self.location.origin).origin === self.location.origin) {
            client.navigate(targetUrl);
          }
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
      return undefined;
    })
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  // Keep API data fresh; only the app shell and static assets are cached.
  if (new URL(request.url).pathname.startsWith('/api/')) return;

  // Never cache authenticated/admin documents. A cached HTML shell can contain
  // stale role state or a partially loaded sidebar and make the page appear
  // blank even after a successful deployment.
  const pathname = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
  const noCacheNavigation = ['/admin', '/login', '/seller-dashboard', '/landlord-dashboard', '/tenant-dashboard', '/tenant-portal', '/organizer-dashboard', '/settings'].some(path => pathname === path || pathname.startsWith(path + '/'));
  if (request.mode === 'navigate' && noCacheNavigation) {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      const network = fetch(request).then(response => {
        if (response.ok) cache.put(request, response.clone());
        return response;
      }).catch(() => null);
      // Returning the previous page immediately removes the network round-trip
      // from navigation. The next visit receives the refreshed version.
      return cached || await network || await cache.match('/') || Response.error();
    })());
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
