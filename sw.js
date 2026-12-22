const CACHE="hever-teamim-v54";
const ASSETS=["./","index.html","places.json","favicon.svg","og.png","icon-192.png","icon-512.png","manifest.webmanifest"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(a)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==CACHE+"-ext").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 if(u.origin===location.origin){
  const isData=u.pathname.endsWith(".json")||u.pathname.endsWith(".html")||u.pathname.endsWith("/");
  const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r});
  e.respondWith(isData?net.catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request)))
   :Promise.race([net,new Promise((_,rej)=>setTimeout(rej,6000))]).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request))));
 }else if(u.hostname.endsWith("tile.openstreetmap.org")||u.hostname.endsWith("tile.opentopomap.org")||u.hostname==="server.arcgisonline.com"||u.hostname==="tile.openstreetmap.de"||u.hostname==="unpkg.com"||u.hostname==="cdn.jsdelivr.net"){
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
   // never cache failed/empty/opaque responses as if they were valid tiles
   const len=r.headers.get("content-length"),type=r.headers.get("content-type")||"";
   const isTile=u.hostname.includes("tile.")||u.hostname==="server.arcgisonline.com";
   const cacheable=r.ok&&r.status===200&&r.type!=="opaque"&&len!=="0"&&(!isTile||!type||type.startsWith("image/"));
   if(!cacheable)return r;
   const c=r.clone();caches.open(CACHE+"-ext").then(async x=>{await x.put(e.request,c);const ks=await x.keys();if(ks.length>400)await Promise.all(ks.slice(0,ks.length-400).map(k=>x.delete(k)))});return r})));
 }
});
