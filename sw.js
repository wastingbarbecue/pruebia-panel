// Service worker del panel de Pruebia: la pagina y los iconos se guardan para abrir sin internet;
// datos.json siempre se pide a la red primero (y cae a la copia guardada si no hay conexion).
const CACHE = 'pruebia-panel-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const esDatos = new URL(req.url).pathname.endsWith('datos.json');
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok && !esDatos) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
