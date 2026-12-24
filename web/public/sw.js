const name='yarechat-v8',files=['/','/style.css','/login.js','/units.json','/manifest.webmanifest','/icon-192.png','/icon-512.png','/icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('yarechat-')&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const path=u.pathname==='/index.html'?'/':u.pathname;
 if(files.includes(path))e.respondWith(caches.open(name).then(c=>c.match(path)).then(r=>r||fetch(e.request)));
});
