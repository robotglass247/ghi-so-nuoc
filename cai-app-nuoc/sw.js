/* ICON-R2: scoped manifest only; no cache or application/API interception. */
'use strict';
const ROOT='/ghi-so-nuoc/';
const SCOPE=ROOT+'cai-app-nuoc/';
const allowed=new URL(self.registration.scope).pathname===SCOPE;
self.addEventListener('install',e=>{if(!allowed){e.waitUntil(Promise.reject(new Error('WRONG_SCOPE')));return;}e.waitUntil(self.skipWaiting());});
self.addEventListener('activate',e=>{if(allowed)e.waitUntil(self.clients.claim());});
function manifest(project,direct){return {
 id:project==='ND'?ROOT+'cai-app-nuoc-test/nd-v1':SCOPE+'app-id/'+project,
 name:'Ghi Chỉ Số Nước - '+project,
 short_name:'NƯỚC '+project,
 description:'GHI CHỈ SỐ NƯỚC – '+project,
 start_url:direct?ROOT+'r1135-v20-direct.html?project='+encodeURIComponent(project):SCOPE+'index.html?project='+encodeURIComponent(project)+'&launch=1',
 scope:direct?ROOT+'r1135-v20-direct.html':SCOPE,display:'standalone',background_color:'#f4f7fb',theme_color:'#23679d',
 icons:[{src:ROOT+'icon-module-v2/pwa-icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:ROOT+'icon-module-v2/pwa-icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}]
};}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(!allowed||e.request.method!=='GET'||u.origin!==self.location.origin||![SCOPE+'manifest-r2i.webmanifest',SCOPE+'manifest-r2.webmanifest',SCOPE+'manifest-project.webmanifest'].includes(u.pathname))return;const p=String(u.searchParams.get('project')||'').trim().toUpperCase();const valid=/^[A-Z0-9_-]{2,40}$/.test(p);e.respondWith(new Response(JSON.stringify(valid?manifest(p,u.pathname===SCOPE+'manifest-r2i.webmanifest'):{error:'INVALID_PROJECT_ID'}),{status:valid?200:400,headers:{'Content-Type':'application/manifest+json; charset=utf-8','Cache-Control':'no-store'}}));});
