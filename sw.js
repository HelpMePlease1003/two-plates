// Keeps the app usable offline and on bad signal. Used only by the live app: release.sh copies it there and gives every release a new number.
// A release is saved whole, under its own number, and opened from there without waiting for the internet. So files of two releases never mix.
const C = 'two-plates-58';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'forms.js', 'app.js', 'friends.js', 'foods-usda.txt', 'foods-au.txt', 'manifest.webmanifest', 'vendor/zxing-reader.js', 'vendor/zxing_reader.wasm', 'fonts/lexend-latin-400-normal.woff2', 'fonts/lexend-latin-500-normal.woff2', 'fonts/lexend-latin-600-normal.woff2', 'icons/192.png'];
// The number in the address makes sure no server in between hands out a file from the release before.
const save = async c => Promise.all(FILES.map(async f => { const r = await fetch(`${f}?v=${C}`, { cache: 'reload' }); if (!r.ok) throw Error(f); await c.put(f, r); }));
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(save).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('two-plates-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), test = u.pathname.startsWith(new URL('test/', self.registration.scope).pathname);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // GitHub lets browsers reuse a file for 10 minutes. Always ask if there is a newer one.
  const ask = () => fetch(e.request, { cache: 'no-cache' });
  if (test) return e.respondWith(ask()); // Test always shows the newest
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    const r = await ask(); if (r.ok) await c.put(e.request, r.clone()); return r; // the rest, like the login files, is saved the first time it is used
  })());
});
