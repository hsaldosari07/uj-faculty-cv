/* Offline cache for the web/PWA build */
const CACHE = 'ujcv-v1.7.0';
const HELP_SHOTS = ['overview', 'm-edit', 'm-more', 'entries', 'custom', 'photo', 'gallery', 'download'];
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest',
  'css/fonts.css', 'css/app.css', 'css/cv.css', 'css/mobile.css',
  'js/assets.js', 'js/i18n.js', 'js/templates.js', 'js/sample.js', 'js/help.js', 'js/getapp.js', 'js/cv.js', 'js/carry.js', 'js/app.js',
  ...['ar', 'en'].flatMap((l) => HELP_SHOTS.map((s) => `help/${l}-${s}.webp`)),
  'vendor/html2canvas.min.js', 'vendor/jspdf.umd.min.js',
  'assets/logo-white.png', 'assets/logo-color.png', 'assets/icon-192.png', 'assets/icon-512.png',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || u.pathname.includes('/downloads/')) return; // never keep the big app files in the offline cache
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request))
  );
});
