const CACHE="hever-teamim-v7";
const ASSETS=["./","index.html","places.json","favicon.svg","og.png","icon-192.png","icon-512.png","manifest.webmanifest"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(a)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==CACHE+"-ext").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 if(u.origin===location.origin){
  e.respondWith(Promise.race([fetch(e.request),new Promise((_,rej)=>setTimeout(rej,6000))]).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request))));
 }else if(u.hostname.endsWith("tile.openstreetmap.org")||u.hostname.endsWith("basemaps.cartocdn.com")||u.hostname==="unpkg.com"||u.hostname==="cdn.jsdelivr.net"){
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE+"-ext").then(x=>x.put(e.request,c));return r})));
 }
});
