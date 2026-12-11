/**
 * V2.2 read-only project opening comparison.
 * Run from editor. Warm measurements, not HTTP/API latency.
 */
function KIEM_TRA_DINH_TUYEN_V22(){
 const project='ND',expected='1NM19TQnUOyFWSiK5Aa0uinMteirvnqzvVMqIBonkWTs';
 const router=[],direct=[],errors=[],same=[];
 if(typeof waterOpenProject_!=='function'){Logger.log(JSON.stringify({version:'V2.2',status:'ROUTER_MISSING'}));return;}
 function measure(mode,fn,target){
  const t=Date.now();
  try{const ss=fn();const ms=Date.now()-t;target.push(ms);same.push(ss.getId()===expected);return ss;}
  catch(e){errors.push({mode,ms:Date.now()-t});return null;}
 }
 for(let i=0;i<3;i++){
  const r=()=>measure('router',()=>waterOpenProject_(project),router);
  const d=()=>measure('direct',()=>SpreadsheetApp.openById(expected),direct);
  if(i%2){d();r();}else{r();d();}
 }
 const med=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:null;
 const report={version:'V2.2',project,readOnly:true,routerMs:router,directMs:direct,routerMedianMs:med(router),directMedianMs:med(direct),sameProject:same.length===6&&same.every(Boolean),errors,status:errors.length||same.length!==6||!same.every(Boolean)?'PARTIAL':'OK'};
 Logger.log(JSON.stringify(report));return report;
}
