/* Contas da casa - uso offline. Coloque este arquivo na mesma pasta do index.html */
const CACHE = 'contas-da-casa-dez-35';

self.addEventListener('install', function (e) { self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  /* nunca interceptar a nuvem do Google (Apps Script) */
  if (/(^|\.)(script\.google\.com|googleusercontent\.com)$/.test(url.hostname)) return;
  /* rede primeiro (pega a versão nova); sem internet, usa a cópia guardada */
  e.respondWith(
    fetch(req)
      .then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) {
          const copia = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copia); }).catch(function () {});
        }
        return res;
      })
      .catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (r) {
          return r || (req.mode === 'navigate' ? caches.match('./') : undefined) || Response.error();
        });
      })
  );
});
