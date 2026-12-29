// Keeps the app usable offline. Prefers the network, falls back to the saved copy.
const C = 'two-plates-11';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'forms.js', 'app.js', 'friends.js', 'foods-usda.txt', 'foods-au.txt', 'manifest.webmanifest', 'vendor/zxing-reader.js', 'vendor/zxing_reader.wasm', 'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2', 'icons/192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('two-plates-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const net = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const slow = new Promise(r => setTimeout(r, 2500)).then(saved);
  net.catch(() => {});
  e.respondWith(Promise.race([net, slow.then(r => r || net)]).catch(async () => (await saved()) || Response.error()));
});
