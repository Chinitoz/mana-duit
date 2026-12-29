// Keeps a copy of the app on the phone so it opens without internet.
// It opens the saved copy at once, then fetches any update for next time.
const CACHE = 'my-spending-app';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'mana-180.png', 'mana-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  if (new URL(e.request.url).searchParams.has('check')) return; // the app asking if there is a newer version
  const fresh = caches.open(CACHE).then(async c => {
    const r = await fetch(e.request, { cache: 'no-cache' });
    if (r.ok) await c.put(e.request, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request, { ignoreSearch: true }))
    .then(hit => hit || fresh));
});
