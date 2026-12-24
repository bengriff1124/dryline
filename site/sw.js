// Keeps the whole game on the device, so that it opens without a connection. tools/site.sh fills in VER and FILES.
const VER='dryline-@VER@',FONTS='dryline-fonts',FILES=@FILES@;
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(VER);
  // the version in the address makes sure that no server in between hands out a file of the version before
  await Promise.all(FILES.map(async f=>{const r=await fetch(f+'?v='+VER,{cache:'no-cache'});if(!r.ok)throw Error(f);await c.put(f,r)}));
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('dryline-')&&k!==VER&&k!==FONTS)await caches.delete(k);
  await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(u.origin===location.origin){if(!u.href.startsWith(self.registration.scope))return;
    e.respondWith((async()=>{const c=await caches.open(VER);return await c.match(q.mode==='navigate'?'index.html':q,{ignoreSearch:true})||fetch(q)})())}
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith((async()=>{const c=await caches.open(FONTS),h=await c.match(q.url);if(h)return h;
      const r=await fetch(q.url,{mode:'cors',credentials:'omit'});if(r.ok)await c.put(q.url,r.clone());return r})())});
