// Se guarda sin los parámetros del link, así hay una sola copia de cada cosa.
// Página y código: siempre lo último, con copia por si no hay red. Imágenes, música y letras: de la copia.
const V = 'truquito-55f98a1a';
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'app.js', 'style.css', 'viejo.js', 'manifest.webmanifest'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.startsWith('truquito')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(u.origin + u.pathname, c)); } return r; };
  if (/\.(webp|mp3|woff2|png)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
