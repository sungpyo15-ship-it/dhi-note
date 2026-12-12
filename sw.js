// 젖소 검정노트 service worker: lets the installed app open without internet.
// The page itself is network-first (so a new version shows as soon as you are online); icons/manifest are cache-first.
const CACHE = 'dhi-note-v31';
const SHELL = ['./dhi-app.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './feed-template.xlsx'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // fonts etc. go straight to the network
  if (req.mode === 'navigate' || req.url.endsWith('.html')) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put('./dhi-app.html', copy));
      return res;
    }).catch(() => caches.match('./dhi-app.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
