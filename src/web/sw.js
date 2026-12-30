// Penyimpanan di perangkat: setelah dibuka sekali, game tetap bisa dibuka tanpa internet dan tidak mengunduh ulang suara.
const CORE = 'inti-__VER__',
  VOICE = 'suara',
  FILES = __FILES__;
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CORE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((L) => Promise.all(L.filter((k) => k !== CORE && k !== VOICE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
const keep = async (name, req) => {
  const c = await caches.open(name),
    hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) {
    // Rekaman versi lama dengan nama yang sama dibuang
    if (name === VOICE) for (const k of await c.keys()) if (new URL(k.url).pathname === new URL(req.url).pathname) await c.delete(k);
    c.put(req, r.clone());
  }
  return r;
};
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).catch(() => caches.match('/')));
  e.respondWith(keep(u.pathname.startsWith('/voice/') ? VOICE : CORE, e.request));
});
