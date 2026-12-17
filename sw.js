const prefix='thien-lam:'+self.registration.scope+':'
const key=prefix+'v4-lam-vu'
const files=['./','./index.html','./app.webmanifest','./icon.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(key)
 await Promise.all(files.map(async u=>{
  const r=await fetch(u==='./index.html'?'./':u,{credentials:'same-origin',cache:'reload'})
  if(!r.ok||r.type==='opaque'||(u.endsWith('.js')&&!/javascript/.test(r.headers.get('content-type')||'')))throw new Error('Thiếu dữ liệu '+u)
  await c.put(u,r)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{
 if(e.data==='verify')e.waitUntil(caches.open(key).then(async c=>{
 const results=await Promise.all(files.map(u=>c.match(u,{ignoreVary:true})))
 e.ports[0].postMessage(results.every(Boolean))
 }))
})
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const names=files.map(u=>new URL(u,self.registration.scope).pathname)
 if(!names.includes(url.pathname))return
 e.respondWith(caches.open(key).then(async c=>(await c.match(req,{ignoreSearch:true,ignoreVary:true}))||fetch(req)))
})
