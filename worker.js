const release = {"version":"a38c71a54ac94302","shell":["./","./combos.html","./skybreak.webmanifest","./assets/index-B7gX6jpf.js","./assets/index-G9lqk7qY.css","./assets/sky-180.png","./assets/sky-192.png","./assets/sky-512.png","./assets/sky.ttf"]}
// The build supplies release.shell and its content fingerprint. Model/audio
// reads use the versioned media cache in assets.js so the very first visit
// stores those files once, even if the worker is still being installed.
const home=self.registration.scope
const prefix='skybreak.shell.'+home
const name=prefix+release.version
const pages=new Set(release.shell.map(file=>new URL(file,home).href))

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(name)
    await cache.addAll([...pages])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const obsolete=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==name)
    await Promise.all(obsolete.map(key=>caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const url=new URL(request.url)
  if(request.mode==='navigate')url.search=''
  const key=url.href===home+'index.html'?home:url.href
  if(!pages.has(key))return
  event.respondWith((async()=>{
    const cache=await caches.open(name)
    if(request.mode==='navigate'){
      // Online navigation should always pick up the latest build.
      try{
        const response=await fetch(request,{signal:AbortSignal.timeout(4000)})
        if(response.ok)return response
      }catch{}
    }
    return (await cache.match(key)) || fetch(request)
  })())
})
