// Se guarda sin los parámetros del link, así hay una sola copia de cada cosa.
// Página y código: siempre lo último, con copia por si no hay red. Imágenes, música y letras: de la copia.
const V = 'truquito-ee5dea26';
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'app.js', 'style.css', 'viejo.js', 'manifest.webmanifest'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.startsWith('truquito')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(u.origin + u.pathname, c)); } return r; };
  if (/\.(webp|mp3|woff2|png)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
// Avisos: un amigo te invita. Lo que llega viene cifrado por el servidor del juego; igual se muestra solo como texto y la sala tiene que parecer una sala.
self.addEventListener('push', e => {
  let x = {}; try { x = e.data.json() || {}; } catch { /* vacío */ }
  const va = (r, v) => (typeof v === 'string' && r.test(v) ? v : ''), n = String(x.n || 'Un amigo').slice(0, 14), sala = va(/^[a-z0-9]{4,12}$/, x.s), de = va(/^[a-z0-9]{8}$/, x.i);
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => {
    // Con el juego a la vista ya sale el cartel de adentro. En iPhone hay que mostrarlo igual: si no, Apple corta los avisos.
    if (l.some(c => c.visibilityState === 'visible') && !/iPhone|iPad|Macintosh/.test(navigator.userAgent)) return;
    return self.registration.showNotification(`${n} te invita a jugar`, { body: 'Tocá para entrar a su sala.', icon: 'icono-192.png', badge: 'icono-192.png', tag: 'inv-' + de, renotify: true, lang: 'es', data: { sala, de } });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const { sala, de } = e.notification.data || {};
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const c = l.find(x => x.visibilityState === 'visible') || l[0]; if (!c) return clients.openWindow(sala ? './#sala=' + sala : './'); c.postMessage({ sala, de }); return c.focus(); }));
});
