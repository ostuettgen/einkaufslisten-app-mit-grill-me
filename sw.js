// Hält die App offline bereit. Bei jeder Änderung an den Dateien VERSION erhöhen, sonst bleibt die alte Fassung auf dem Handy.
const VERSION = 'marktgang-v1';
const DATEIEN = ['./', 'index.html', 'app.css', 'zeichnungen.js', 'katalog.js', 'logik.js', 'app.js', 'manifest.json', 'icon.svg',
  'icon-180.png', 'icon-192.png', 'icon-512.png', 'schrift/doto.woff2', 'schrift/sometype-mono.woff2'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('marktgang-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
