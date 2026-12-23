/* Keeps the app working without signal. Pages and scripts come from the network first, pictures from the cache first. */
const SHELL='loaded-shell-2',PICS='loaded-pics-2';
const FILES=['./','index.html','library.js','foods.js','howto.json','manifest.webmanifest','icons/180.png','icons/192.png','fonts/b400.woff2','fonts/b500.woff2','fonts/b600.woff2','fonts/b700.woff2','fonts/c600.woff2','fonts/c700.woff2',...[0,1,2,3,4].map(n=>`pics/t${n}.webp`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('loaded-')&&n!==SHELL&&n!==PICS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(/\/pics\/d\d+\.webp$/.test(u.pathname))return e.respondWith(caches.open(PICS).then(async c=>{const h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));
 e.respondWith(caches.open(SHELL).then(async c=>{const key=e.request.mode==='navigate'?'./':e.request,hit=await c.match(key);const net=fetch(e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r});if(!hit)return net;net.catch(()=>{});return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),2500))])}))});
