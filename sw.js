/* pmx-hub · service worker
   Réseau d'abord (on a toujours la dernière version quand il y a du réseau),
   cache en secours (le hub s'ouvre sans réseau). La version vient de js/version.js. */
importScripts('js/version.js');
var CACHE = 'pmx-hub-' + PMX_VERSION;
var BASE = [
  './', 'index.html', 'signature-demo.html', 'rh-demo.html', 'manifest.webmanifest',
  'css/style.css', 'js/config.js', 'js/data.js', 'js/app.js', 'js/appli.js', 'js/version.js', 'js/vendor/qrcode.js',
  'img/logo.png', 'img/logo-blanc.png', 'img/icone-192.png', 'img/icone-512.png', 'img/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BASE); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k.indexOf('pmx-hub-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (e) {
  if (e.data === 'ACTIVER') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  var url = new URL(req.url);
  // Même domaine que les autres applis (github.io) : on ne touche qu'aux fichiers du hub.
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(function (rep) {
      if (rep.ok) { var copie = rep.clone(); caches.open(CACHE).then(function (c) { c.put(req, copie); }); }
      return rep;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) {
        return r || (req.mode === 'navigate' ? caches.match('index.html') : undefined);
      });
    })
  );
});
