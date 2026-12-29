// 電波がなくても画面だけは開けるように、画面のファイルを端末にしまっておく係
const CACHE = 'maruyama-v2.2.1';
const FILES = ['./', './index.html', './labels.html', './manual.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== 'GET' || url.pathname.endsWith('.mp4')) return; // 記録係への通信と、大きい動画はさわらない
  // 新しい版があればそれを使う。電波がない・弱くて4秒待っても来ないときは、しまっておいた版で開く
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), kept = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!kept) return net;
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.then(r => r.ok ? r : kept).catch(() => kept), new Promise(r => setTimeout(() => r(kept), 4000))]);
  })());
});
