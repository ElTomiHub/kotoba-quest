const CACHE='kotoba-quest-36619971c523a5',ASSETS=["./","./index.html","./style.css","./scene.svg","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png","./apple.png","./night.svg","./engine.js","./cycles.js","./ledger.js","./kana.js","./progression.js","./cards.js","./study.js","./presentation.js","./bond.js","./goals.js","./trail.js","./lab.js","./gym.js","./drill.js","./goal.js","./feel.js","./marks.js","./parts.js","./gymview.js","./dexview.js","./labview.js","./trailview.js","./save.js","./app.js"];
const ART='kotoba-quest.art.v2';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>(k.startsWith('kotoba-quest-')||k.startsWith('kotoba-quest.art.'))&&k!==CACHE&&k!==ART).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(e.request.destination==='image'&&
    (url.pathname.includes('/illustrations/')||['cdn.jsdelivr.net','raw.githubusercontent.com'].includes(url.hostname))){
    e.respondWith((async()=>{
      const cache=await caches.open(ART);
      const hit=await cache.match(e.request);if(hit)return hit;
      try{
        const res=await fetch(e.request);
        // An opaque reply can hide an error page. Only keep a picture we know loaded.
        if(res.ok)await cache.put(e.request,res.clone()).catch(()=>{});
        return res;
      }catch{return Response.error()}
    })());return;
  }
  if(url.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    return await c.match(e.request,{ignoreSearch:true})||
      (e.request.mode==='navigate'?await c.match('./index.html'):null)||fetch(e.request);
  })());
});
