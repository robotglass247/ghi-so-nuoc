/* ND R46 LIVE shell only. No API, auth, photo or business-data caching. */
'use strict';
const CACHE='water-nd-r46-live-shell-v1';
const SHELL=new URL('./quan-tri-web-v403b-test.html?project=ND',self.location.href).href;
const SCOPE=new URL(SHELL).pathname;
const MARK='WATER_ND_R46_OFFLINE_LIVE';
const assets=[
 './water-web-admin-v1.css?v=1',
 './water-web-admin-v2.css?v=20261210-302',
 './water-web-admin-guard-v235.js?v=20261216-readonly-r1',
 './water-web-guide-r9b5-v1.js?v=20261216-r9b5-guide-v2-login-footer'
].map(x=>new URL(x,self.location.href).href);
async function load(u){const r=await fetch(u,{cache:'reload',credentials:'omit'});if(!r.ok||r.redirected)throw Error('SHELL_FETCH');if(u===SHELL&&!(await r.clone().text()).includes(MARK))throw Error('SHELL_VERSION');return r;}
async function installShell(){const c=await caches.open(CACHE);const pairs=await Promise.all([SHELL,...assets].map(async u=>[u,await load(u)]));for(const [u,r] of pairs)await c.put(u,r);await self.skipWaiting();}
self.addEventListener('install',e=>e.waitUntil(installShell()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
function route(req){if(req.method!=='GET')return '';const u=new URL(req.url);if(u.origin!==self.location.origin)return '';if(req.mode==='navigate'&&u.pathname===SCOPE&&u.searchParams.get('project')==='ND'&&u.searchParams.getAll('project').length===1&&[...u.searchParams.keys()].every(k=>['project','v','r'].includes(k)))return SHELL;if(assets.includes(u.href)&&['script','style'].includes(req.destination))return u.href;return '';}
async function navigation(req,cache){
 const old=await cache.match(SHELL);
 // Online navigation always checks current LIVE; never permanently pins an old release.
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),1500);
 try{
  const r=await fetch(req,{cache:'no-store',signal:controller.signal});
  if(!r.ok||r.redirected)return r;
  // Future LIVE versions must not overwrite this verified offline shell.
  if((await r.clone().text()).includes(MARK))await cache.put(SHELL,r.clone());
  else await cache.delete(SHELL);
  return r;
 }catch(e){if(old)return old;return fetch(req);}
 finally{clearTimeout(timer);}
}
self.addEventListener('fetch',e=>{const key=route(e.request);if(!key)return;e.respondWith((async()=>{const c=await caches.open(CACHE);if(key===SHELL)return navigation(e.request,c);return (await c.match(key))||fetch(e.request);})());});
