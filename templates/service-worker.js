/* service-worker.js — minimal, honest offline layer. SPDX-License-Identifier: MIT
 *
 * How to install (one snippet at the bottom of your pages):
 *
 *   <script>
 *     if ('serviceWorker' in navigator) {
 *       navigator.serviceWorker.register('sw.js');
 *     }
 *   </script>
 *
 * Contract:
 *  - Bump CACHE_VERSION on every deploy that changes shell files.
 *  - Navigations: network-first (fresh HTML), fall back to cached copy.
 *  - Same-origin assets: cache-first (they are versioned by your deploy).
 *  - Cross-origin requests are never cached or intercepted beyond passthrough.
 *  - No tracking, no opaque responses, no third-party script caching.
 */

const CACHE_VERSION = 'v1';
const CACHE_NAME = `site-shell-${CACHE_VERSION}`;
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Only same-origin GET — never cache POST/API/cross-origin.
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Navigations: try network, fall back to cache (offline shell).
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('index.html', copy));
          return response;
        })
        .catch(() => caches.match('index.html').then((hit) => hit || Response.error()))
    );
    return;
  }

  // Static assets: cache-first, then network (and cache the result).
  event.respondWith(
    caches.match(event.request).then((hit) => {
      if (hit) return hit;
      return fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
