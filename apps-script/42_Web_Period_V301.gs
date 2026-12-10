/** V3.01 — configuration only, no writes to readings or initial readings. */
const WATER_PERIOD_V301_HEADER=['Kỳ ghi số','Bắt đầu','Kết thúc','Số tháng bình quân','Trạng thái','Ghi chú','Người tạo','Ngày tạo','Người cập nhật','Ngày cập nhật','Phiên bản'];
function waterPeriodV301Date_(s,p){
 s=String(s||'');const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
 if(!m||m[2]+'/'+m[1]!==p||+m[3]<1||+m[3]>new Date(Date.UTC(+m[1],+m[2],0)).getUTCDate())throw Error('Ngày không hợp lệ hoặc không thuộc kỳ ghi.');
 return s;
}
function waterPeriodV301Collect_(ss){
 const map=new Map();
 [['GHI_SO_HANG_THANG',2,2],['CHI_SO_DAU',4,1]].forEach(([name,start,col])=>{
 const sh=ss.getSheetByName(name);if(!sh)throw Error('Thiếu '+name);
 const n=sh.getLastRow()-start+1;if(n>0)sh.getRange(start,col,n,1).getDisplayValues().forEach(r=>{const p=waterBqlCanonPeriodV20_(r[0]);if(p)map.set(p,{period:p,start:'',end:'',avgMonths:null,status:'EXISTING',note:'',version:'',configured:false});});});
 const sh=ss.getSheetByName('KY_GHI_SO');
 if(sh){if(sh.getRange(1,1,1,11).getDisplayValues()[0].join('|')!==WATER_PERIOD_V301_HEADER.join('|'))throw Error('Cấu trúc KY_GHI_SO không đúng.');
 const seen=new Set(),n=sh.getLastRow()-1;if(n>0)sh.getRange(2,1,n,11).getDisplayValues().forEach((r,i)=>{const p=waterBqlCanonPeriodV20_(r[0]);if(!p){if(r.some(Boolean))throw Error('Dòng kỳ không hợp lệ.');return}if(seen.has(p))throw Error('Kỳ trùng: '+p);seen.add(p);map.set(p,{period:p,start:r[1],end:r[2],avgMonths:+r[3],status:r[4],note:r[5],version:r[10],configured:true,row:i+2});});}
 return {map,sh};
}
function waterPeriodV301Action_(p,g,requestId){
 if(!g||!g.ok||!['quan ly','bql','admin','quan tri','administrator'].includes(waterBqlNormV20_(g.role||(g.staff&&g.staff.quyen))))throw Error('Không có quyền quản lý kỳ ghi.');
 const ss=waterOpenProject_(g.projectId),info=ss.getSheetByName('THONG_TIN_DU_AN');if(!info)throw Error('Thiếu thông tin dự án.');
 const a=info.getRange('A2:M2').getDisplayValues()[0];if(String(a[0]).trim().toUpperCase()!==String(g.projectId).toUpperCase())throw Error('Sai mã dự án.');
 const validDay=(v,d)=>Number.isInteger(+v)&&+v>=1&&+v<=31?+v:d,defaults={startDay:validDay(a[6],15),endDay:validDay(a[7],19),avgMonths:[2,3].includes(+a[12])?+a[12]:2};
 const response=state=>({type:'WATER_BQL_ACTION_RESULT',requestId,ok:true,projectId:g.projectId,periodVersion:'301',defaults,periods:Array.from(state.map.values()).map(({row,...v})=>v).sort((x,y)=>(y.period.slice(3)+y.period.slice(0,2)).localeCompare(x.period.slice(3)+x.period.slice(0,2)))});
 const action=String(p.action||'').toLowerCase();if(action==='periodlist301')return response(waterPeriodV301Collect_(ss));if(action!=='periodsave301')throw Error('Thao tác không hợp lệ.');
 const period=waterBqlCanonPeriodV20_(p.period);if(!period||+period.slice(3)<2000||+period.slice(3)>2100)throw Error('Kỳ không hợp lệ.');
 const start=waterPeriodV301Date_(p.start,period),end=waterPeriodV301Date_(p.end,period),avg=+p.avgMonths,note=String(p.note||'').trim();if(start>end||![2,3].includes(avg)||note.length>500||/^[=+@-]/.test(note))throw Error('Kiểm tra ngày, số tháng bình quân hoặc ghi chú.');
 const lock=LockService.getScriptLock();if(!lock.tryLock(20000))throw Error('Hệ thống đang xử lý.');
 try{const state=waterPeriodV301Collect_(ss),old=state.map.get(period),mode=String(p.mode||''),expected=String(p.expectedVersion||'');
 if(mode==='create'){if(old)throw Error('Kỳ đã tồn tại. Hãy làm mới.');}else if(mode==='edit'){if(!old||!['DRAFT','EXISTING'].includes(old.status)||old.version!==expected)throw Error('Kỳ đã thay đổi hoặc không được sửa. Hãy làm mới.');}else throw Error('Thao tác không hợp lệ.');
 let sh=state.sh;if(!sh){sh=ss.insertSheet('KY_GHI_SO');sh.getRange(1,1,1,11).setValues([WATER_PERIOD_V301_HEADER]);sh.setFrozenRows(1);}
 const row=old&&old.configured?old.row:sh.getLastRow()+1,actor=waterBqlActorV20_(g),now=Utilities.formatDate(new Date(),'Asia/Ho_Chi_Minh','yyyy-MM-dd HH:mm:ss'),version=Utilities.getUuid(),prior=old&&old.configured?sh.getRange(row,7,1,2).getDisplayValues()[0]:[actor,now],literal=v=>/^[=+@-]/.test(String(v))?"'"+v:String(v);
 sh.getRange(row,1,1,11).setNumberFormat('@').setValues([[period,start,end,String(avg),old?old.status:'DRAFT',note,prior[0],prior[1],actor,now,version].map(literal)]);SpreadsheetApp.flush();return response(waterPeriodV301Collect_(ss));
 }finally{lock.releaseLock();}
}
