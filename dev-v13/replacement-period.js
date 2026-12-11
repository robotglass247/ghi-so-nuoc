// V1.3 calculation kernel; no I/O or writes. Caller must supply accepted canonical readings and all candidate events for the interval. No production binding.
function calculateReplacementPeriod(input) {
  const fail=reason=>({status:"CAN_XU_LY",reason,consumption:null});
  if(!input||typeof input!=="object")return fail("INVALID_INPUT");
  if(input.locked===true)return {status:"LOCKED",consumption:null};
  if(!Array.isArray(input.events))return fail("INVALID_EVENTS");
  if(!input.events.length)return {status:"UNCHANGED",consumption:null};
  const isNumber=v=>v!==null&&v!==undefined&&String(v).trim()!==""&&Number.isFinite(Number(v))&&Number(v)>=0;
  const timestamp=r=>Date.parse(r.capturedAt);
  const key=r=>String(r.projectId||"").trim()+"|"+String(r.meter||"").trim();
  const type=r=>String(r.THAY_DONG_HO||"");
  const valid=r=>r&&String(r.projectId||"").trim()&&String(r.meter||"").trim()&&String(r.clientId||"").trim()&&r.accepted===true&&isNumber(r.index)&&Number.isFinite(timestamp(r));
  const {start,end}=input;
  if(!valid(start)||!valid(end)||type(start)||type(end)||key(start)!==key(end)||timestamp(start)>=timestamp(end))return fail("INVALID_BOUNDARY");
  if(start.clientId===end.clientId)return fail("DUPLICATE_BOUNDARY");
  const unique=new Map();
  for(const r of input.events){
    if(!valid(r)||key(r)!==key(start)||!["OLD","NEW"].includes(type(r)))return fail("INVALID_EVENT");
    if(r.clientId===start.clientId||r.clientId===end.clientId)return fail("DUPLICATE_BOUNDARY");
    if(timestamp(r)<=timestamp(start)||timestamp(r)>=timestamp(end))return fail("EVENT_OUTSIDE_OR_ON_BOUNDARY");
    const prev=unique.get(r.clientId);
    if(prev){
      if(key(prev)!==key(r)||type(prev)!==type(r)||timestamp(prev)!==timestamp(r)||Number(prev.index)!==Number(r.index))return fail("CONFLICTING_DUPLICATE");
    }else unique.set(r.clientId,r);
  }
  const events=Array.from(unique.values()).sort((a,b)=>timestamp(a)-timestamp(b));
  let baseline=start,expect="OLD",segments=[],pairs=[],old=null;
  for(let i=0;i<events.length;i++){
    const r=events[i];
    if(i&&timestamp(r)===timestamp(events[i-1]))return fail("AMBIGUOUS_ORDER");
    if(type(r)!==expect)return fail("MISSING_OR_MISORDERED_PAIR");
    if(expect==="OLD"){
      const v=Number(r.index)-Number(baseline.index);
      if(v<0)return fail("NEGATIVE_SEGMENT");
      segments.push({from:baseline.clientId,to:r.clientId,consumption:v});
      old=r;expect="NEW";
    }else{
      pairs.push({oldId:old.clientId,newId:r.clientId,adjustment:Number(old.index)-Number(r.index)});
      baseline=r;expect="OLD";old=null;
    }
  }
  if(expect==="NEW")return fail("MISSING_NEW");
  const tail=Number(end.index)-Number(baseline.index);
  if(tail<0)return fail("NEGATIVE_SEGMENT");
  segments.push({from:baseline.clientId,to:end.clientId,consumption:tail});
  const clean=x=>Number(x.toPrecision(15));
  return {status:"OK",consumption:clean(segments.reduce((s,x)=>s+x.consumption,0)),adjustment:clean(pairs.reduce((s,x)=>s+x.adjustment,0)),segments:segments.map(x=>({...x,consumption:clean(x.consumption)})),pairs,photoIds:[start.clientId,...events.map(r=>r.clientId),end.clientId]};
}
if(typeof module!=='undefined'&&module.exports)module.exports={calculateReplacementPeriod};
