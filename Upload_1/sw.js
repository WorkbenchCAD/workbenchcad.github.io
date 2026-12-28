// Cache a coherent app shell per release. Bump CACHE with each public release.
const BASE=new URL(self.registration.scope).pathname; const CACHE='workbench-cad-'+BASE+'-v12-direct-measurement', CORE=['/', '/index.html', '/privacy/', '/terms/', '/feedback/', '/feedback/copy.js', '/measurement-client.js?v=2', '/style.css', '/course-data.js', '/academy-data.js', '/academy-visuals.js', '/academy.js', '/academy-foundations.js', '/academy-projects.js', '/workspace-tools.js', '/course-app.js', '/icon.svg', '/images/p02.webp', '/images/p03.webp', '/images/p07.webp', '/images/p10-assembly.webp', '/manifest.webmanifest', '/projects/p01.svg', '/projects/p02.svg', '/projects/p03.svg', '/projects/p04.svg', '/projects/p05.svg', '/projects/p06.svg', '/projects/p07.svg', '/projects/p08.svg', '/projects/p09.svg', '/projects/p10.svg', '/projects/p10-link.svg', '/projects/p10-pin.svg', '/projects/p10-washer.svg'].map(p=>BASE+p.slice(1));
// Install a single release together, bypassing stale HTTP cache entries.
self.addEventListener('install', event => {
  const requests = CORE.map(url => new Request(new URL(url, self.registration.scope), {cache: 'reload'}));
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(requests)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('workbench-cad-' + BASE + '-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  // Never substitute a different consent client for the shell's requested version.
  const key = url.pathname === BASE + 'measurement-client.js' ? url.pathname + url.search : url.pathname;
  if (!CORE.includes(key)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(key);
    if (cached) return cached;
    try { return await fetch(event.request); } catch { return Response.error(); }
  }));
});
