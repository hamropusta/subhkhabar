const CACHE_NAME = 'subhkhabar-v1';
const STATIC_ASSETS = [
  '/',
  '/css/portal.css',
  '/images/subhkhabar-mark.svg',
  '/images/pwa-192x192.png',
  '/images/pwa-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache CMS, auth, or mutating pages
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/login') || url.pathname.startsWith('/logout') || url.pathname.startsWith('/account')) {
    return;
  }

  // Network-first for fresh news, falling back to cache offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && (req.destination === 'style' || req.destination === 'image' || req.destination === 'document')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => undefined);
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('/')))
  );
});
