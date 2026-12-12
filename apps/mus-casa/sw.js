const C='mus-3e2b464eaa';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./datos.json','./manifest.webmanifest','./icon-192.png','./fredoka.ttf'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.mode==='navigate'||u.pathname.endsWith('datos.json')||u.pathname.endsWith('version.json')){
    e.respondWith(fetch(e.request).then(r=>{const c2=r.clone();caches.open(C).then(c=>{if(!u.pathname.endsWith('version.json'))c.put(e.request,c2)});return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./'))));
  }else{
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request)));
  }
});
