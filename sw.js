// Guarda el panel para que abra rápido y funcione aunque se caiga el internet.
const CACHE = 'hogar-v34';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && !k.startsWith('hogar-voz')).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // clima y fuentes van directo
  if (url.pathname.endsWith('.tar.gz')) return; // el modelo de voz lo guarda el panel aparte (34 MB)
  // Primero la red (para recibir cambios), si no hay internet usa la copia guardada.
  e.respondWith(
    fetch(e.request,{cache:'no-cache'})
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
