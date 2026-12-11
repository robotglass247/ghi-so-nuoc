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
 if(typeof waterOpenProject_!=='function'||typeof waterAuthActiveStaffV20_!=='function'||typeof waterAuthFindStaffV20_!=='function'||typeof waterAuthGuardFindStaffV20_!=='function'||typeof waterAuthPasswordVersionV20_!=='function'||typeof waterAuthSignV20_!=='function')throw Error('Thiếu hàm Backend cần đo; kiểm tra phiên bản Auth/Guard.');
 const ss=waterPerfV21Measure_('open_project',()=>waterOpenProject_(project),steps);
 const staff=waterPerfV21Measure_('active_staff',()=>waterAuthActiveStaffV20_(ss),steps);
 const sh=waterPerfV21Measure_('staff_sheet',()=>ss.getSheetByName('NHAN_SU_THUC_HIEN'),steps);
 if(!sh||!Array.isArray(staff))throw Error('Dữ liệu nhân sự không hợp lệ.');
 const last=waterPerfV21Measure_('staff_last_row',()=>sh.getLastRow(),steps),oldTimes=[],newTimes=[];let equivalent=true;
 if(staff.length){
  const code=staff[0].ma;
  for(let i=0;i<3;i++){
   let oldRow,newRow;
   function oldRead(){const t=Date.now();oldRow=waterAuthFindStaffV20_(ss,code);oldTimes.push(Date.now()-t);}
   function newRead(){const t=Date.now();newRow=waterPerfV21StaffCandidate_(ss,code);newTimes.push(Date.now()-t);}
   if(i%2){newRead();oldRead();}else{oldRead();newRead();}
   equivalent=equivalent&&JSON.stringify(oldRow)===JSON.stringify(newRow);
  }
  waterPerfV21Measure_('guard_staff_lookup',()=>waterAuthGuardFindStaffV20_(ss,code),steps);
 }
 waterPerfV21Measure_('password_version_hmac_synthetic',()=>waterAuthPasswordVersionV20_('PERF_SYNTHETIC_INPUT'),steps);
 waterPerfV21Measure_('signature_hmac_synthetic',()=>waterAuthSignV20_('PERF_SYNTHETIC_INPUT'),steps);
 const dimensions={};
 for(const [label,name] of [['main','GHI_SO_HANG_THANG'],['catalog','DANH_MUC_DONG_HO'],['queue','HANG_DOI_ANH_V87']]){
  const s=waterPerfV21Measure_(label+'_sheet',()=>ss.getSheetByName(name),steps);
  if(s)dimensions[label]={lastRow:waterPerfV21Measure_(label+'_last_row',()=>s.getLastRow(),steps),maxRows:s.getMaxRows()};
 }
 const report={version:'V2.1',project,readOnly:true,activeStaff:staff.length,lastStaffRow:last,steps,staffLookup:{baselineMs:oldTimes,candidateMs:newTimes,baselineMedianMs:waterPerfV21Median_(oldTimes),candidateMedianMs:waterPerfV21Median_(newTimes),equivalent:oldTimes.length?equivalent:null,compared:oldTimes.length},dimensions,totalMs:Date.now()-began};
 Logger.log(JSON.stringify(report));return report;
}
