// Offline support for Nihongo.
// Pages: network first (so updates show up), saved copy when offline.
// Audio recordings: saved once at install, then always played from the phone.
const CACHE='nihongo-v2';
const FILES=['./','./index.html','./workbook.html','./audio/index-v1.json','./audio/clips-v1.bin'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin===location.origin && url.pathname.includes('/audio/')){
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{
      if(res&&res.ok){ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy)); } return res; })));
    return;
  }
  e.respondWith(
    fetch(req).then(res=>{
      if(res&&res.ok&&(url.origin===location.origin||req.url.includes('fonts.g'))){
        const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy));
      }
      return res;
    }).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('./index.html'):undefined)))
  );
});
