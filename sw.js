// Hors ligne : garde l'appli et ce qui a été consulté, rien n'est téléchargé d'avance.
const APP='app-1',DATA='donnees-2',IMG='images-1';
const API=['api.gbif.org','geo.api.gouv.fr','api.met.no','hubeau.eaufrance.fr'],PIC=['data.geopf.fr','thumb.wikimedia.org','upload.wikimedia.org'];
self.oninstall=e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','manifest.json','icone-192.png'])))};
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>![APP,DATA,IMG].includes(n)).map(n=>caches.delete(n)))).then(()=>clients.claim()));
const keep=async(n,k,r,max)=>{try{const c=await caches.open(n);await c.put(k,r);const a=await c.keys();for(let i=0;i<a.length-max;i++)await c.delete(a[i])}catch{}};
// réseau d'abord ; si le réseau est mauvais, la copie après quelques secondes. La copie porte l'heure où elle a été reçue.
const dated=r=>{const h=new Headers(r.headers);h.set('x-garde',Date.now());return new Response(r.body,{status:r.status,headers:h})};
async function net(e,n,key,max,wait=6000){const old=await caches.match(key,{cacheName:n});
  const go=fetch(e.request).then(r=>{if(r.ok)e.waitUntil(keep(n,key,n===DATA?dated(r.clone()):r.clone(),max));return r});
  if(!old)return go;
  return Promise.race([go.then(r=>r.ok?r:old).catch(()=>old),new Promise(f=>setTimeout(()=>f(old),wait))])}
async function pic(e){const u=e.request.url,old=await caches.match(u,{cacheName:IMG});if(old)return old;
  try{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(r.ok)e.waitUntil(keep(IMG,u,r.clone(),700));return r}catch{return fetch(e.request)}}
self.onfetch=e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'&&u.origin===location.origin)return e.respondWith(net(e,APP,new URL('./',location).href,20,2000));
  if(u.origin===location.origin)return e.respondWith(net(e,APP,u.href,20));
  if(API.includes(u.host))return e.respondWith(net(e,DATA,u.href,200));
  if(PIC.includes(u.host))e.respondWith(pic(e))};
