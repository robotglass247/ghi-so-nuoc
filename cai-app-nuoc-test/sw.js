/* TEST only: no cache clearing, no application interception. */
const expected='/ghi-so-nuoc/cai-app-nuoc-test/';
const allowed=new URL(self.registration.scope).pathname===expected;
self.addEventListener('install',e=>{if(!allowed){e.waitUntil(Promise.reject(new Error('WRONG_SCOPE')));return;}e.waitUntil(self.skipWaiting());});
self.addEventListener('activate',e=>{if(allowed)e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(!allowed||e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(expected))return;e.respondWith(fetch(e.request));});
