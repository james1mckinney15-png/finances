// Bump VERSION on every release (the pre-commit hook does). Holds only the opener page, never budget data.
const VERSION = 'mf-1';
const FILES = ['index.html', 'manifest.webmanifest', 'ver.js', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(['./'].concat(FILES).map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mf-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'version' && e.ports[0]) e.ports[0].postMessage(VERSION); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // The budget itself (script.google.com) always goes to the network; ver.js reads the live sw.js with ?live=.
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('live')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(ch => ch.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
