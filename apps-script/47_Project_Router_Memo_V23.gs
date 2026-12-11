/**
 * FAST START V2.3 R1 — request-local router memo, opt-in.
 * No persistent cache, no auth bypass, no production hooks by default.
 * Only use for inspected read-only handlers; never across write/provision/revoke.
 */
let waterRouterScopeV23_=null;
function waterRouterReadScopeV23_(fn){
 // Each explicit scope has its own map; restore previous scope even on error.
 const prior=waterRouterScopeV23_;
 waterRouterScopeV23_=new Map();
 try{return fn();}finally{waterRouterScopeV23_=prior;}
}
function waterRouterMemoV23_(projectId,resolve){
 const scope=waterRouterScopeV23_;
 // Noncanonical parameters are passed through exactly as before.
 if(!scope||typeof projectId!=='string'||!/^[A-Z0-9_-]{2,40}$/.test(projectId))return resolve();
 if(scope.has(projectId))return scope.get(projectId);
 const ss=resolve(); // original router, including every original validation
 if(ss&&typeof ss.getId==='function')scope.set(projectId,ss);
 return ss;
}
function KIEM_TRA_ROUTER_CACHE_V23(){
 const project='ND',expected='1NM19TQnUOyFWSiK5Aa0uinMteirvnqzvVMqIBonkWTs',runs=[];
 if(typeof waterOpenProject_!=='function'){const report={version:'V2.3 R1',status:'ROUTER_MISSING'};Logger.log(JSON.stringify(report));return report;}
 function trial(useMemo){
  let calls=0,ids=[],steps=[];
  const resolve=()=>{calls++;return waterOpenProject_(project);};
  const start=Date.now();
  const work=()=>{
   for(let j=0;j<3;j++){
    const t=Date.now(),ss=useMemo?waterRouterMemoV23_(project,resolve):resolve();
    steps.push(Date.now()-t);ids.push(ss.getId()===expected);
   }
  };
  try{if(useMemo)waterRouterReadScopeV23_(work);else work();return {mode:useMemo?'REQUEST_MEMO':'ORIGINAL',routerCalls:calls,lookupMs:steps,totalMs:Date.now()-start,sameProject:ids.length===3&&ids.every(Boolean)};}
  catch(e){return {mode:useMemo?'REQUEST_MEMO':'ORIGINAL',routerCalls:calls,status:'ERROR'};}
 }
 for(let i=0;i<3;i++){if(i%2)runs.push(trial(true),trial(false));else runs.push(trial(false),trial(true));}
 const ok=runs.every(r=>r.sameProject===true&&r.routerCalls===(r.mode==='REQUEST_MEMO'?1:3));
 const med=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:null;
 const report={version:'V2.3 R1',project,readOnly:true,status:ok?'OK':'PARTIAL',runs,originalMedianMs:med(runs.filter(r=>r.mode==='ORIGINAL'&&r.sameProject).map(r=>r.totalMs)),memoMedianMs:med(runs.filter(r=>r.mode==='REQUEST_MEMO'&&r.sameProject).map(r=>r.totalMs)),note:'Three opens per simulated request; warm editor test. No cross-request cache or live router changes.'};
 Logger.log(JSON.stringify(report));return report;
}
