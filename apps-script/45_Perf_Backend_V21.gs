/**
 * FAST START V2.1 - diagnostic only, no writes, no trigger, no auth change.
 * Run KIEM_TRA_TOC_DO_BACKEND_V21 in Apps Script editor.
 */
const WATER_PERF_V21_PROJECT='ND';
function waterPerfV21Measure_(label,fn,steps){
 const t=Date.now();try{return fn();}finally{steps.push({step:label,ms:Date.now()-t});}
}
function waterPerfV21StaffCandidate_(ss,staffCode){
 const code=String(staffCode||'').trim().toUpperCase(),sh=ss.getSheetByName('NHAN_SU_THUC_HIEN');
 if(!code||!sh)return null;
 const last=sh.getLastRow();if(last<5)return null;
 const data=sh.getRange(5,1,last-4,8).getDisplayValues();
 for(let i=0;i<data.length;i++){
  const r=data[i],ma=String(r[0]||'').trim().toUpperCase();
  if(ma===code)return {row:i+5,ma,ten:String(r[1]||'').trim(),email:String(r[4]||'').trim(),trangThai:String(r[5]||'').trim(),quyen:String(r[6]||'').trim(),matKhau:String(r[7]||'')};
 }
 return null;
}
function waterPerfV21Median_(a){const b=a.slice().sort((x,y)=>x-y);return b.length?b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2:null;}
function KIEM_TRA_TOC_DO_BACKEND_V21(){
 const project=WATER_PERF_V21_PROJECT,steps=[],began=Date.now();
 const helpers={
  waterOpenProject_:typeof waterOpenProject_==='function',
  waterAuthActiveStaffV20_:typeof waterAuthActiveStaffV20_==='function',
  waterAuthFindStaffV20_:typeof waterAuthFindStaffV20_==='function',
  waterAuthGuardFindStaffV20_:typeof waterAuthGuardFindStaffV20_==='function',
  waterAuthPasswordVersionV20_:typeof waterAuthPasswordVersionV20_==='function',
  waterAuthSignV20_:typeof waterAuthSignV20_==='function'
 };
 const missing=Object.keys(helpers).filter(k=>!helpers[k]);
 const report={version:'V2.1 R2',project,readOnly:true,helpers,missing,steps,dimensions:{}};
 function measure(label,fn){
  const t=Date.now();
  try{const v=fn();steps.push({step:label,ms:Date.now()-t,status:'OK'});return v;}
  catch(e){steps.push({step:label,ms:Date.now()-t,status:'ERROR'});return null;}
 }
 function finish(){report.totalMs=Date.now()-began;Logger.log(JSON.stringify(report));return report;}
 let ss=null;
 if(helpers.waterOpenProject_)ss=measure('open_project',()=>waterOpenProject_(project));
 if(ss)report.projectOpenMode='ROUTER';
 if(!ss&&project==='ND'){
  ss=measure('open_project_direct_ND',()=>SpreadsheetApp.openById('1NM19TQnUOyFWSiK5Aa0uinMteirvnqzvVMqIBonkWTs'));
  if(ss)report.projectOpenMode='DIRECT_FALLBACK';
 }
 if(!ss){report.status='PROJECT_UNAVAILABLE';return finish();}
 const confirmed=measure('verify_project',()=>String(ss.getSheetByName('THONG_TIN_DU_AN').getRange('A2').getDisplayValue()).trim().toUpperCase());
 if(confirmed!==project){report.status='PROJECT_ID_MISMATCH_OR_UNAVAILABLE';return finish();}
 let staff=null;
 if(helpers.waterAuthActiveStaffV20_)staff=measure('active_staff',()=>waterAuthActiveStaffV20_(ss));
 const sh=measure('staff_sheet',()=>ss.getSheetByName('NHAN_SU_THUC_HIEN'));
 const last=sh?measure('staff_last_row',()=>sh.getLastRow()):null;
 report.lastStaffRow=last;
 let code='';
 if(Array.isArray(staff)){
  report.activeStaff=staff.length;report.activeStaffMode='LIVE_HELPER';
  code=staff.length?String(staff[0].ma||'').trim().toUpperCase():'';
 }
 if(!Array.isArray(staff)||(staff.length&&!code)){
  const raw=sh&&last>=5?measure('staff_read_direct_A_F',()=>sh.getRange(5,1,last-4,6).getDisplayValues()):null;
  if(Array.isArray(raw)){
   const active=raw.filter(r=>String(r[0]||'').trim()&&String(r[5]||'').trim().toLowerCase()==='đang làm việc');
   report.activeStaffDirect=active.length;report.activeStaffDirectMode='REFERENCE_ONLY';
   if(active.length)code=String(active[0][0]).trim().toUpperCase();
  }
 }
 const oldTimes=[],newTimes=[];let equivalent=true,compared=0;
 if(code){
  for(let i=0;i<3;i++){
   let oldRow,newRow,oldOK=false,newOK=false;
   function oldRead(){if(!helpers.waterAuthFindStaffV20_)return;const t=Date.now();try{oldRow=waterAuthFindStaffV20_(ss,code);oldOK=true;oldTimes.push(Date.now()-t);}catch(e){steps.push({step:'baseline_staff_lookup',status:'ERROR',ms:Date.now()-t});}}
   function newRead(){const t=Date.now();try{newRow=waterPerfV21StaffCandidate_(ss,code);newOK=true;newTimes.push(Date.now()-t);}catch(e){steps.push({step:'candidate_staff_lookup',status:'ERROR',ms:Date.now()-t});}}
   if(i%2){newRead();oldRead();}else{oldRead();newRead();}
   if(oldOK&&newOK){compared++;equivalent=equivalent&&JSON.stringify(oldRow)===JSON.stringify(newRow);}
  }
  if(helpers.waterAuthGuardFindStaffV20_)measure('guard_staff_lookup',()=>waterAuthGuardFindStaffV20_(ss,code));
 }
 report.staffLookup={baselineMs:oldTimes,candidateMs:newTimes,baselineMedianMs:waterPerfV21Median_(oldTimes),candidateMedianMs:waterPerfV21Median_(newTimes),equivalent:compared?equivalent:null,compared};
 if(helpers.waterAuthPasswordVersionV20_)measure('password_version_hmac_synthetic',()=>waterAuthPasswordVersionV20_('PERF_SYNTHETIC_INPUT'));
 if(helpers.waterAuthSignV20_)measure('signature_hmac_synthetic',()=>waterAuthSignV20_('PERF_SYNTHETIC_INPUT'));
 for(const [label,name] of [['main','GHI_SO_HANG_THANG'],['catalog','DANH_MUC_DONG_HO'],['queue','HANG_DOI_ANH_V87']]){
  const sheet=measure(label+'_sheet',()=>ss.getSheetByName(name));
  if(sheet)report.dimensions[label]={lastRow:measure(label+'_last_row',()=>sheet.getLastRow()),maxRows:measure(label+'_max_rows',()=>sheet.getMaxRows())};
 }
 report.status=missing.length||steps.some(x=>x.status==='ERROR')?'PARTIAL':'OK';
 return finish();
}
