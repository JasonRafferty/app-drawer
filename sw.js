// Opens the drawer from a copy saved on the phone. __VERSION__ is filled in when the Docker image is built,
// so every deploy saves a fresh copy in the background and shows it the next time the drawer is opened.
const VERSION = '__VERSION__';
const CACHE = `app-drawer-${VERSION}`;
const FILES = ['./', 'app.js', 'styles.css', 'manifest.webmanifest', 'assets/fonts/manrope.woff2', 'assets/app-icon.svg', __ICONS__];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // The version in the address stops Cloudflare handing back an older saved file.
    await Promise.all(FILES.map(async (file) => {
      const response = await fetch(`${file}?v=${VERSION}`, { cache: 'reload' });
      if (!response.ok) throw new Error(`${file}: ${response.status}`);
      await cache.put(file, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('app-drawer-') && name !== CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(request, { ignoreSearch: true }) ?? fetch(request);
  })());
});
