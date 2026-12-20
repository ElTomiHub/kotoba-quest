const CACHE='kotoba-quest-f6b4a8d5475e8e',ASSETS=["./","./index.html","./style.css","./scene.svg","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png","./apple.png","./engine.js","./ledger.js","./kana.js","./progression.js","./study.js","./save.js","./app.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('kotoba-quest-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    return await c.match(e.request,{ignoreSearch:true})||
      (e.request.mode==='navigate'?await c.match('./index.html'):null)||fetch(e.request);
  })());
});
