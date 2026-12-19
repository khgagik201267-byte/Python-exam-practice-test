/* ACT Practise offline support. The site's own files: network first (so a new version shows at once),
   the saved copy when offline. Fonts and KaTeX from their CDNs: the saved copy first, refreshed in the background.
   Python (Pyodide) and the C compiler are not stored here: Run needs the internet. */
const CACHE = 'acp-v5';
const CORE = ['./', './index.html', './css/style.css', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-180.png',
  './js/core.js', './js/i18n.js', './js/terminal.js', './js/pyrun.js', './js/crun.js', './js/mathkit.js', './js/engine.js', './js/subjects.js', './js/config.js', './js/cloud.js', './js/app.js',
  './data/python.js', './data/python-extra.js', './data/python-lessons.js', './data/os.js', './data/armenian.js', './data/math-geo.js', './data/math-alg.js', './data/math.js', './data/physics.js', './data/c.js', './data/web.js'];
const CDN = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net\/npm\/katex@)/;

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.endsWith('/pyexam.html')) return;
    e.respondWith(fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
  } else if (CDN.test(req.url)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});
