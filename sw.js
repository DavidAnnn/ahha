const CACHE = 'relnback-3cc5e1f018';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'sw-register.js',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});

// Only this app's old caches are removed: other apps on the same github.io address keep theirs.
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf('relnback-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // Opening the app (any query string): the cached page, so it starts instantly and works offline.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      caches.match('index.html').then(function (hit) { return hit || fetch(e.request); })
        .catch(function () { return caches.match('index.html'); })
    );
    return;
  }
  // Other files: cache first, then the network; only good same-origin answers are kept.
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      });
    })
  );
});
