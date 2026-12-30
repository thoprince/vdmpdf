// Offline cache for VDM PDF. Bump VERSION whenever index.html changes.
const VERSION = 'vdmpdf-6';
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const CORE = [
  './',
  PDFJS + 'pdf.min.js',
  PDFJS + 'pdf.worker.min.js',
  'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js',
  'https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js',
  'https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js',
];
const CDN_HOSTS = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => /^vdmpdf-\d+$/.test(k) && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(async r => {
      if (r.ok) (await caches.open(VERSION)).put('./', r.clone());
      return r;
    }).catch(() => caches.match('./')));
  } else if (CDN_HOSTS.includes(url.hostname) && !url.pathname.endsWith('.ttf')) {
    e.respondWith(caches.match(url.href).then(hit => hit || fetch(url.href, { mode: 'cors', credentials: 'omit' }).then(async r => {
      if (r.ok) (await caches.open(VERSION)).put(url.href, r.clone());
      return r;
    })));
  }
});
