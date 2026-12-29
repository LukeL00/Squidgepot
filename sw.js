// Keeps the whole game on the device. site.mjs renews VERSION whenever a file changes.
const VERSION = 'squidgepot-18462793';
const FILES = ["./","index.html","style.css","toys.js","sets.js","phys.js","gl.js","table.js","audio.js","scene.js","orders.js","direct.js","game.js","screens.js","studio.js","duel.js","app.js","peerjs.min.js","manifest.webmanifest","fonts/grandstander.woff2","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-180.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('squidgepot-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
