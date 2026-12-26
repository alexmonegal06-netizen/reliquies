const C='reliquies-my4cds2l';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','retrats.webp','icon-180.png','icon-192.png','icon-512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(e.request.mode==='navigate'?fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put('./',k));return r;}).catch(()=>caches.match('./')):caches.match(e.request).then(r=>r||fetch(e.request)));});
