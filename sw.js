/* Offline működés: az app maga előre letöltődik, a térképcsempék és a többi
   tartalom az első megnyitáskor elmentődik. Új verziónál növeld a VERSION-t. */
const VERSION = 'puglia-v25';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/fonts.css',
  'css/app.css',
  'css/retro.css',
  'css/admin.css',
  'js/admin.js',
  'js/app.js',
  'js/retro.js',
  'js/calc.js',
  'data/trip.js',
  'data/photos.js',
  'data/land.js',
  'data/europe.js',
  'data/admin.enc.js',
  'vendor/leaflet/leaflet.js',
  'vendor/leaflet/leaflet.css',
  'vendor/maplibre/maplibre-gl.js',
  'vendor/maplibre/maplibre-gl.css',
  'vendor/maplibre/leaflet-maplibre-gl.js',
  'vendor/qrcode/qrcode.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'fonts/DSEG7Classic-Bold.woff2',
  'fonts/DSEG14Classic-Bold.woff2',
  'fonts/archivo-latin-ext-wdth-normal.woff2',
  'fonts/archivo-latin-wdth-normal.woff2',
  'fonts/bodoni-moda-latin-400-italic.woff2',
  'fonts/bodoni-moda-latin-400-normal.woff2',
  'fonts/bodoni-moda-latin-500-italic.woff2',
  'fonts/bodoni-moda-latin-500-normal.woff2',
  'fonts/bodoni-moda-latin-700-normal.woff2',
  'fonts/bodoni-moda-latin-ext-400-italic.woff2',
  'fonts/bodoni-moda-latin-ext-400-normal.woff2',
  'fonts/bodoni-moda-latin-ext-500-italic.woff2',
  'fonts/bodoni-moda-latin-ext-500-normal.woff2',
  'fonts/bodoni-moda-latin-ext-700-normal.woff2'
];
const TILES = 'puglia-tiles';
const MAX_TILES = 8000;
const PHOTOS = 'puglia-photos';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== TILES && k !== PHOTOS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trimTiles() {
  const c = await caches.open(TILES);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_TILES; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Térkép (stílus, csempék, betűk): ha már megvan, onnan; különben letölti és elmenti.
  if (url.hostname === 'tiles.openfreemap.org') {
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok || res.type === 'opaque') { c.put(req, res.clone()); trimTiles(); }
        return res;
      } catch { return new Response('', { status: 504 }); }
    }));
    return;
  }

  // Fotók (Wikimedia Commons): az első megtekintés után offline is megvannak.
  if (url.hostname === 'upload.wikimedia.org') {
    e.respondWith(caches.open(PHOTOS).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) c.put(req, res.clone());
        return res;
      } catch { return new Response('', { status: 504 }); }
    }));
    return;
  }

  // Az app saját fájljai: hálózat elsőként (hogy a frissítés megjelenjen), offline a mentett.
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then(res => {
        if (res.ok) caches.open(VERSION).then(c => c.put(req, res.clone()));
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
    );
  }
});
