// Cache a coherent app shell per release. Bump CACHE with each public release.
const BASE=new URL(self.registration.scope).pathname; const CACHE='workbench-cad-'+BASE+'-v2.3.0-beta', CORE=['/','/index.html','/style.css','/data.js','/lessons.js','/v2.js','/app.js','/hero-part.svg','/icon.svg','/manifest.webmanifest'].map(p=>BASE+p.slice(1));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('workbench-cad-'+BASE+'-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const url=new URL(e.request.url);if(e.request.method!=='GET'||url.origin!==location.origin||!CORE.includes(url.pathname))return;e.respondWith(caches.open(CACHE).then(async c=>{const cached=await c.match(url.pathname);if(cached)return cached;try{return await fetch(e.request)}catch{return Response.error()}}))});
