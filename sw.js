// غيّر رقم النسخة كل ما ترفع index.html جديد عشان الكاش القديم يتمسح
const V = 'whiteboard-v9';
const FILES = ['./', './index.html', './help.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// الكاش أولًا (يشتغل أوفلاين)، وبيتحدّث من الشبكة في الخلفية
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(V).then(async c => {
      const hit = await c.match(r, { ignoreSearch: true });
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
      if (hit) { net.catch(() => 0); return hit; }
      const res = await net;
      return res || (r.mode === 'navigate' ? c.match('./index.html') : Response.error());
    })
  );
});
