/* ICON-R1: Desktop installer only. No cache, no interception of application/data/API requests. */
'use strict';
const SCOPE='/ghi-so-nuoc/cai-web-nuoc/';
const ROOT='/ghi-so-nuoc/';
const allowed=new URL(self.registration.scope).pathname===SCOPE;
self.addEventListener('install',e=>{if(!allowed){e.waitUntil(Promise.reject(new Error('WRONG_SCOPE')));return;}e.waitUntil(self.skipWaiting());});
self.addEventListener('activate',e=>{if(allowed)e.waitUntil(self.clients.claim());});
function manifest(project){return {
 id:SCOPE+'app-id/'+project,
 name:'Quản trị ghi chỉ số nước - '+project,
 short_name:'QL NƯỚC '+project,
 description:'Web quản trị dự án '+project,
 start_url:ROOT+(project==='ND'?'quan-tri-web-v403b-test.html':'quan-tri-web-v2.html')+'?project='+encodeURIComponent(project),
 scope:ROOT,display:'standalone',background_color:'#f4f7fb',theme_color:'#23679d',
 icons:[{src:ROOT+'icon-module-v2/pwa-icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:ROOT+'icon-module-v2/pwa-icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}]
};}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(!allowed||e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname!==SCOPE+'manifest-web.webmanifest')return;const p=String(u.searchParams.get('project')||'').trim().toUpperCase();const valid=/^[A-Z0-9_-]{2,40}$/.test(p);e.respondWith(new Response(JSON.stringify(valid?manifest(p):{error:'INVALID_PROJECT_ID'}),{status:valid?200:400,headers:{'Content-Type':'application/manifest+json; charset=utf-8','Cache-Control':'no-store'}}));});
