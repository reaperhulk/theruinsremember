// Keeps the game playable without a connection. The page is always asked for
// from the network first, so a new version is never held back; its files are
// named by their contents, so a copy already kept is always the right one.
const CACHE = 'the-ruins-remember';
// How long a slow connection may take before the kept page is shown, in milliseconds.
const PATIENCE = 5000;
const PAGE = new URL('./', self.registration.scope).href;
const EXTRAS = ['favicon.svg', 'manifest.json', 'icon-192.png'].map(path => new URL(path, PAGE).href);

// Keep this version of the page and everything it needs, and drop the rest.
async function keep(response) {
  const cache = await caches.open(CACHE);
  const html = await response.clone().text();
  const files = [...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)].map(match => new URL(match[1], PAGE).href);
  const wanted = new Set([PAGE, ...EXTRAS, ...files]);
  const kept = new Set((await cache.keys()).map(request => request.url));
  await cache.addAll([...wanted].filter(url => url !== PAGE && !kept.has(url)));
  await cache.put(PAGE, response);
  await Promise.all([...kept].filter(url => !wanted.has(url)).map(url => cache.delete(url)));
}

self.addEventListener('install', event => {
  event.waitUntil(fetch(PAGE, { cache: 'no-cache' }).then(response => {
    if (!response.ok) throw new Error(`The page answered ${response.status}`);
    return keep(response);
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(PAGE)) return;
  if (request.mode === 'navigate') {
    const asked = fetch(request).then(response => {
      if (response.ok) event.waitUntil(keep(response.clone()).catch(() => {}));
      return response;
    });
    event.waitUntil(asked.catch(() => {}));
    event.respondWith((async () => {
      const saved = await caches.match(PAGE);
      if (!saved) return asked;
      // A connection that hangs is no better than none.
      const patience = new Promise(resolve => { setTimeout(resolve, PATIENCE, saved); });
      return Promise.race([asked.catch(() => saved), patience]);
    })());
    return;
  }
  event.respondWith(caches.match(request).then(saved => saved || fetch(request)));
});
