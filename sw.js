// Bump VERSION whenever any file changes, so installed apps pick up the update.
const VERSION='bjj-v13';
const THUMBS='thumbs'; // YouTube previews already seen; kept across versions
const POSES='ashi back back-swap cg_broken cg_upright closed closed-swap front front-swap half half-swap mount mount-swap mount_elbows one_arm open open-swap posted seated side side-swap stand t_arm_g t_arm_m t_armtri t_cross t_foot t_guillo t_heel t_heel2 t_kim t_rnc t_tri turtle turtle-swap'.split(' ').map(n=>`poses/${n}.webp`);
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png',...POSES];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bjj-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method==='GET'&&new URL(e.request.url).hostname==='i.ytimg.com'){
    e.respondWith(caches.open(THUMBS).then(async c=>{
      const hit=await c.match(e.request);if(hit)return hit;
      const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(e.request,r.clone()));return r;
    }));
    return;
  }
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
