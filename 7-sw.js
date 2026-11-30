const V='hanaa-aljasim-v2';
const SHELL=['./','index.html','style.css','app.js','quran-data.js','adhkar-data.js','manifest.json','AmiriQuran.ttf','Tajawal-Regular.ttf','Tajawal-Medium.ttf','Tajawal-Bold.ttf','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // audio and prayer-time API go straight to network
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
