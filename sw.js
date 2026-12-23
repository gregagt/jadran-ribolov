/* Storitveni delavec: aplikacija se lahko namesti; vedno najprej poskusi omrežje,
   zato nova različica iz GitHuba pride takoj. Brez omrežja uporabi shranjeno kopijo. */
const CACHE='ribolov-v2';
const LIBS=['cdnjs.cloudflare.com','cdn.jsdelivr.net'];
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(LIBS.includes(u.hostname)){   // knjižnice za karte: najprej predpomnilnik (delujejo tudi brez povezave)
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c)).catch(()=>{});}return res;})));
    return;
  }
  if(u.origin!==location.origin)return;   // API-ji in zemljevid gredo mimo
  e.respondWith(fetch(r).then(res=>{
    if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{});}
    return res;
  }).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
});
