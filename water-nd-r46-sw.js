/* ND R46 TEST only: immutable shell, no business API/data/credential cache. */
'use strict';
const CACHE='water-nd-r46-shell-v1';
const SHELL=new URL('./quan-tri-web-nd-r46-test.html?project=ND',self.location.href).href;
const SCOPE=new URL(SHELL).pathname;
const assets=[
 './water-web-admin-v1.css?v=1',
 './water-web-admin-v2.css?v=20261210-302',
 './water-web-admin-guard-v235.js?v=20261216-readonly-r1',
 './water-web-guide-r9b5-v1.js?v=20261216-r9b5-guide-v2-login-footer'
].map(x=>new URL(x,self.location.href).href);
const staticSet=new Set([SHELL,...assets]);
async function installShell(){const c=await caches.open(CACHE);const responses=await Promise.all([...staticSet].map(async u=>{const r=await fetch(u,{cache:'reload',credentials:'omit'});if(!r.ok||r.redirected)throw Error('SHELL_FETCH');if(u===SHELL&&!(await r.clone().text()).includes('WATER_ND_R46_OFFLINE_TEST'))throw Error('SHELL_VERSION');return [u,r];}));for(const [u,r] of responses)await c.put(u,r);await self.skipWaiting();}
self.addEventListener('install',e=>e.waitUntil(installShell()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
function route(req){if(req.method!=='GET')return '';const u=new URL(req.url);if(u.origin!==self.location.origin)return '';if(req.mode==='navigate'&&u.pathname===SCOPE&&u.searchParams.get('project')==='ND'&&[...u.searchParams.keys()].every(k=>['project','offlineTest','v'].includes(k)))return SHELL;if(assets.includes(u.href)&&['script','style'].includes(req.destination))return u.href;return '';}
self.addEventListener('fetch',e=>{const key=route(e.request);if(!key)return;e.respondWith((async()=>{const r=await (await caches.open(CACHE)).match(key);if(r)return r;return fetch(e.request);})());});
