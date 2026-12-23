/* בצד — service worker: עובד גם בלי אינטרנט */
const V = 'batzad-2026.12.23-2246';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'favicon-32.png', 'vendor/pdf-lib.min.js', 'vendor/pdf.min.js', 'vendor/pdf.worker.min.js'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('batzad-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  // נתונים מוצפנים (tc/) — תמיד מהרשת, לא נשמרים במטמון
  if (u.pathname.includes('/tc/')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, { cache: 'no-store' }).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put('index.html', cp)); } return res; }).catch(() => caches.match('index.html').then((m) => m || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
});
