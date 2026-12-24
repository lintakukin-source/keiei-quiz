/* 経営の惑星 service worker — network-first so home-screen launches always get the latest version.
   Cache is only an offline fallback, never the primary source for app code. */
var CACHE = 'keiei-planet-preview-v2026-12-18.75';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
function isFreshFirst(url) {
  return /\/(models|voices)\//.test(url.pathname) || url.pathname.endsWith('/') ||
    /\.(html|json|webmanifest)$/.test(url.pathname) ||
    /(planets-main|planets-quiz|planets-book|planets-member|planets-bh)\.(js|css)$/.test(url.pathname) ||
    /planets(-bh)?\.css$/.test(url.pathname);
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; // Supabase/CDN untouched
  if (isFreshFirst(url) || req.mode === 'navigate') {
    // Always ask the network, bypassing the HTTP cache (GitHub Pages sends max-age=600).
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true });
      })
    );
  } else {
    // Heavy static assets (fonts, three.js, card data): cache-first, refresh in background.
    e.respondWith(
      caches.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      })
    );
  }
});
