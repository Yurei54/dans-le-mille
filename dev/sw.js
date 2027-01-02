/* Toujours la dernière version quand il y a du réseau, la dernière connue sinon. */
const C = 'dlm-1', BIG = /\.(mp3|mp4|woff2)$/, NEUF = /(\/|index\.html|online\.js|\.json)$/; /* NEUF : adresse unique a chaque fois, sinon GitHub sert l'ancienne version pendant 10 minutes */
const OK = []; /* rempli par build.py : les seuls sons, musiques et videos a garder sur l'appareil, le reste est efface */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C) await caches.delete(k); if (OK.length) { const c = await caches.open(C); for (const r of await c.keys()) { const p = new URL(r.url).pathname; if (/\/(vid|snd|mus)\//.test(p) && !OK.includes(p.split('/').slice(-2).join('/'))) await c.delete(r) } } await self.clients.claim() })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.pathname.endsWith('.apk') || u.origin !== location.origin || e.request.headers.has('range')) return;
  e.respondWith((async () => { const c = await caches.open(C), h = BIG.test(u.pathname) && await c.match(e.request); if (h) return h;
    try { const r = await (NEUF.test(u.pathname) ? fetch(u.origin + u.pathname + '?t=' + Date.now(), { cache: 'no-store' }) : fetch(e.request, BIG.test(u.pathname) ? {} : { cache: 'no-cache' })); if (r.status === 200 && !u.search) c.put(e.request, r.clone()); return r } catch (x) { const o = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')); if (o) return o; throw x } })());
});
