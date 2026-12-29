const CACHE = 'pardaz-pwa-v1';
const ASSETS = ['./', './index.html', './manifest.json'];

async function genIcon(size) {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#6366F1');
  g.addColorStop(1, '#4F46E5');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold ' + Math.round(size * 0.48) + 'px Tahoma, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('پ', size / 2, size / 2);
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return new Response(blob, { headers: { 'Content-Type': 'image/png' } });
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await cache.addAll(ASSETS);
      for (const size of [192, 512]) {
        const res = await genIcon(size);
        const blob = await res.clone().blob();
        await cache.put(
          new Request('./icon-' + size + '.png'),
          new Response(blob, { headers: { 'Content-Type': 'image/png' } })
        );
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.pathname.endsWith('/icon-192.png')) {
    e.respondWith(caches.match(e.request).then((r) => r || genIcon(192)));
    return;
  }
  if (url.pathname.endsWith('/icon-512.png')) {
    e.respondWith(caches.match(e.request).then((r) => r || genIcon(512)));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
