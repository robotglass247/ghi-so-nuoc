/**
 * Queue revalidation V303 — separate, opt-in time trigger.
 * Only latest failed replacement without an existing main, current unlocked period.
 * No Gemini request, no image deletion, no edits to CHI_SO_DAU.
 */
const WATER_RECHECK_V303={worker:'WATER_RECHECK_QUEUE_V303',cursor:'WATER_RECHECK_V303_CURSOR',limit:4,projectLimit:5};
function waterRecheckText303_(v){return String(v==null?'':v).trim();}
function waterRecheckNum303_(v){return typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;}
function waterRecheckKey303_(v){return waterBqlMeterKeyV20_(v);}
function waterRecheckPeriod303_(){return Utilities.formatDate(new Date(),'Asia/Ho_Chi_Minh','MM/yyyy');}
function waterRecheckSame303_(a,b){return waterRecheckText303_(a[1])===waterRecheckText303_(b[1])&&waterRecheckKey303_(a[5])===waterRecheckKey303_(b[5])&&[2,3,4].every(i=>waterRecheckText303_(a[i])===waterRecheckText303_(b[i]));}
function waterRecheckTime303_(r){return r[0] instanceof Date?r[0].getTime():NaN;}
function waterRecheckOpen303_(ss,p){
 const sh=ss.getSheetByName('KY_GHI_SO');if(!sh||sh.getLastRow()<2)return true;
 const a=sh.getRange(1,1,sh.getLastRow(),Math.min(11,sh.getLastColumn())).getDisplayValues();
 if(a[0][0]!=='Kỳ ghi số'||a[0][4]!=='Trạng thái')return false;
 const rows=a.slice(1).filter(r=>waterBqlCanonPeriodV20_(r[0])===p);
 return !rows.length||(rows.length===1&&['EXISTING','OPEN','ACTIVE','ĐANG MỞ','ĐANG GHI','HIỆN HỮU'].includes(waterRecheckText303_(rows[0][4]).toUpperCase()));
}
function waterRecheckLast303_(sh){const n=sh.getMaxRows();if(n<2)return 1;const cell=sh.getRange(n,6);if(waterRecheckText303_(cell.getDisplayValue()))return n;const x=cell.getNextDataCell(SpreadsheetApp.Direction.UP);return x.getRow()>1&&waterRecheckText303_(x.getDisplayValue())?x.getRow():1;}
function waterRecheckEntries303_(q,p){
 const last=waterRecheckLast303_(q);if(last<2)return [];
 const ps=q.getRange(2,2,last-1,1).getDisplayValues(),out=[];let count=0;
 for(let i=0;i<ps.length;){if(waterBqlCanonPeriodV20_(ps[i][0])!==p){i++;continue;}const s=i;while(i<ps.length&&waterBqlCanonPeriodV20_(ps[i][0])===p)i++;count+=i-s;if(count>30000)throw Error('Kỳ quá lớn; cần phân trang.');q.getRange(s+2,1,i-s,27).getValues().forEach((r,j)=>out.push({row:s+2+j,r}));}
 return out;
}
function waterRecheckGroups303_(entries){const map=new Map();for(const e of entries){const k=waterRecheckKey303_(e.r[5]);if(!k)continue;if(!map.has(k))map.set(k,[]);map.get(k).push(e);}return map;}
function waterRecheckCandidate303_(group){
 // Timestamps must be genuine Sheet date values; no fallback to row order.
 if(!group.length||group.some(e=>!Number.isFinite(waterRecheckTime303_(e.r))))return null;
 const sorted=group.slice().sort((a,b)=>waterRecheckTime303_(b.r)-waterRecheckTime303_(a.r)||b.row-a.row),e=sorted[0],r=e.r;
 if(sorted.length>1&&waterRecheckTime303_(r)===waterRecheckTime303_(sorted[1].r))return null;
 if(waterRecheckText303_(r[14])!=='CẦN KIỂM TRA THAY THẾ'||waterRecheckText303_(r[25])!=='GIỮ CẢ HAI ẢNH - CHƯA THAY THẾ'||waterRecheckText303_(r[20])!=='ĐÃ XỬ LÝ'||waterRecheckText303_(r[19])!=='ĐÃ ĐỒNG BỘ'||r[22]||r[23]||r[24])return null;
 if(!r[9]||!r[17]||!r[18]||!r[26]||/BQL yêu cầu|BQL sửa/i.test(String(r[15])))return null;
 if(group.some(x=>!waterRecheckSame303_(x.r,r)))return null;
 const ids=new Map();for(const x of group){const id=waterRecheckText303_(x.r[18]);if(!id||ids.has(id))return null;ids.set(id,x);}
 let ai;try{ai=JSON.parse(r[16]);}catch(e){return null;}
 const prev=waterRecheckNum303_(r[6]),current=waterRecheckNum303_(r[7]),used=waterRecheckNum303_(r[8]);
 if(prev===null||current===null||used===null||current<prev||Math.abs(current-prev-used)>0.00011)return null;
 if(!ai||ai.needs_review!==false||ai.rule_version!=='8.7.3'||!ai.meter_code||waterRecheckKey303_(ai.meter_code)!==waterRecheckKey303_(r[5])||waterRecheckNum303_(ai.reading_m3)!==current||waterRecheckNum303_(ai.confidence)!==waterRecheckNum303_(r[13])||ai.confidence<0.90||ai.confidence>1)return null;
 // Trace replacement chain; only allow earlier rejected, unread images.
 const chain=[],visited=new Set([String(r[18])]);let next=waterRecheckText303_(r[26]),after=waterRecheckTime303_(r);
 while(next){
  if(visited.has(next))return null;visited.add(next);
  const old=ids.get(next);if(!old||waterRecheckTime303_(old.r)>=after||!waterRecheckSame303_(old.r,r))return null;
  const a=old.r;
  if(waterRecheckText303_(a[14])!=='YÊU CẦU CHỤP LẠI'||waterRecheckText303_(a[20])!=='YÊU CẦU CHỤP LẠI'||a[7]!==''||a[16]||a[24]||!a[17]||!a[9])return null;
  chain.push(old);after=waterRecheckTime303_(a);next=waterRecheckText303_(a[26]);
 }
 if(!chain.length||group.length!==chain.length+1)return null; // conflicting or unrelated capture -> manager review
 return {e,chain,ai,prev,current,used};
}
function waterRecheckRestore303_(range,values,formulas){range.setValues([values.map((v,i)=>formulas[i]||v)]);}
function waterRecheckProject303_(project,p,dry,max){
 const lock=LockService.getScriptLock();if(!lock.tryLock(1000))return {project:project.projectId,skipped:'BUSY',items:[]};
 const items=[];
 try{
  const ss=SpreadsheetApp.openById(project.sheetId),q=ss.getSheetByName('HANG_DOI_ANH_V87'),main=ss.getSheetByName('GHI_SO_HANG_THANG'),audit=ss.getSheetByName('NHAT_KY_CHINH_SUA_V2');
  if(!q||!main||!audit||audit.getRange('A1').getDisplayValue()!=='Thời gian sửa'||!waterRecheckOpen303_(ss,p))return {project:project.projectId,skipped:'MISSING_OR_LOCKED',items};
  if(q.getLastColumn()<27||main.getLastColumn()<34)return {project:project.projectId,skipped:'SCHEMA',items};
  SpreadsheetApp.flush();
  const groups=waterRecheckGroups303_(waterRecheckEntries303_(q,p)),last=waterRecheckLast303_(main),existing=new Set();
  if(last>1)main.getRange(2,2,last-1,5).getDisplayValues().forEach(a=>{if(waterBqlCanonPeriodV20_(a[0])===p&&a[4])existing.add(waterRecheckKey303_(a[4]));});
  for(const [key,group] of groups){
   if(items.length>=max)break;if(existing.has(key))continue;
   const c=waterRecheckCandidate303_(group);if(!c)continue;
   const r=c.e.r,authoritative=waterRecheckNum303_(layChiSoKyTruoc_(main,chuanHoaMaDongHo_(r[5]),p,0));
   if(authoritative===null||authoritative!==c.prev)continue;
   const assessed=waterAssessV87_(c.ai,authoritative,r[5]);
   if(!assessed.safe||assessed.highConsumption||assessed.reading!==c.current||Math.abs(assessed.consumption-c.used)>0.00011)continue;
   if(!waterCanReplaceV875_(r,assessed,null,c.chain[0].r,waterRecheckText303_(r[26])))continue;
   const item={meter:r[5],period:p,previous:c.prev,current:c.current,consumption:c.used,queueRow:c.e.row,oldRequests:c.chain.length,result:'WOULD_PROMOTE'};
   if(dry){items.push(item);continue;}
   const fresh=q.getRange(c.e.row,1,1,27).getValues()[0];
   if(JSON.stringify(fresh)!==JSON.stringify(r)||!waterRecheckOpen303_(ss,p)||waterBqlFindMainRowV20_(main,p,r[5]))continue;
   const dest=waterNextMainRowV8711_(main),range=main.getRange(dest,1,1,34),old=range.getValues()[0],oldF=range.getFormulas()[0];
   if(old.some((v,i)=>i!==6&&i!==8&&v!==''&&v!=null&&!(i>=22&&v===false)))continue;
   const changes=[c.e,...c.chain].map(x=>{const rg=q.getRange(x.row,15,1,12);return {entry:x,rg,old:rg.getValues()[0],f:rg.getFormulas()[0]};});
   if(changes.some(x=>JSON.stringify(q.getRange(x.entry.row,1,1,27).getValues()[0])!==JSON.stringify(x.entry.r)))continue;
   const v=r.slice(0,22);v[6]=c.prev;v[7]=c.current;v[8]=c.used;v[14]='AI ĐÃ ĐỌC - CHỜ ĐỐI CHIẾU';v[15]=waterRecheckText303_(c.ai.note||r[15])+' | Tự đánh giá lại sau cập nhật chỉ số đầu kỳ.';
   try{
    main.getRange(dest,2).setNumberFormat('@');main.getRange(dest,4,1,3).setNumberFormat('@');
    main.getRange(dest,1,1,22).setValues([v]);waterLinkRowV877_(ss,main,dest);main.getRange(dest,7,1,3).setNumberFormat('0.0000');SpreadsheetApp.flush();
    const saved=range.getValues()[0];
    if(!main.getRange(dest,7).getFormula()||!main.getRange(dest,9).getFormula()||saved[6]!==c.prev||saved[7]!==c.current||saved[8]!==c.used||saved[17]!==r[17])throw Error('Công thức/ảnh bản chính không khớp.');
    for(const x of changes){
     const a=x.old.slice(),isLatest=x.entry.row===c.e.row;
     a[0]=isLatest?'AI ĐÃ ĐỌC - CHỜ ĐỐI CHIẾU':'ĐÃ CHỤP LẠI';
     a[1]=waterRecheckText303_(x.old[1])+' | V303: '+(isLatest?'Đã đánh giá lại hợp lệ.':'Đã có ảnh thay thế hợp lệ; giữ ảnh lịch sử.');
     a[6]='ĐÃ XỬ LÝ';a[11]=isLatest?'BẢN CHÍNH - CHỤP THAY THẾ':'ẢNH CHƯA ĐỌC - ĐÃ CÓ BẢN CHÍNH';
     // Only change O, P, U, Z. Keep AI JSON and IDs; do not schedule deletion.
     for(const j of [0,1,6,11])q.getRange(x.entry.row,15+j).setValue(a[j]);
    }
    SpreadsheetApp.flush();
    const check=range.getValues()[0];if(check[6]!==c.prev||check[7]!==c.current||check[8]!==c.used||layChiSoKyTruoc_(main,chuanHoaMaDongHo_(r[5]),p,dest)!==c.prev)throw Error('Nguồn chỉ số thay đổi trong lúc ghi.');
    waterBqlAuditV20_(ss,r,{projectId:project.projectId,staffCode:'SYSTEM',staffName:'AUTO V303',role:'SYSTEM'},'AUTO_QUEUE_REVALIDATE',c.current,c.current,'Đánh giá lại ảnh AI đã lưu, chỉ số đầu kỳ '+c.prev+', tiêu thụ '+c.used,{mainRow:dest,queueRow:c.e.row,clientId:r[18],closedRequests:c.chain.map(x=>({row:x.row,clientId:x.r[18],status:x.r[14],process:x.r[20],choice:x.r[25]})),oldStatus:r[14],oldChoice:r[25]});
    item.result='PROMOTED';existing.add(key);
   }catch(err){
    waterRecheckRestore303_(range,old,oldF);
    for(const x of changes)for(const j of [0,1,6,11])q.getRange(x.entry.row,15+j).setValue(x.f[j]||x.old[j]);
    SpreadsheetApp.flush();item.result='ROLLED_BACK';item.error=String(err.message||err);
   }
   items.push(item);
  }
  return {project:project.projectId,items};
 }finally{lock.releaseLock();}
}
function waterRecheckRun303_(dry){
 const p=waterRecheckPeriod303_(),projects=waterAIProjects_().filter(x=>x.status==='ACTIVE'||x.status==='READY'||x.status==='RUNNING'||x.status==='SHEET_CREATED');
 const prop=PropertiesService.getScriptProperties(),start=dry?0:Number(prop.getProperty(WATER_RECHECK_V303.cursor)||0)%Math.max(1,projects.length),results=[],began=Date.now();
 let i=0;for(;i<Math.min(projects.length,dry?projects.length:WATER_RECHECK_V303.projectLimit)&&Date.now()-began<45000;i++){
  const project=projects[(start+i)%projects.length];try{results.push(waterRecheckProject303_(project,p,dry,WATER_RECHECK_V303.limit));}catch(e){results.push({project:project.projectId,error:String(e.message||e)});}
 }
 if(!dry&&projects.length)prop.setProperty(WATER_RECHECK_V303.cursor,String((start+i)%projects.length));
 const report={dryRun:dry,period:p,scanned:i,projects:projects.length,results};Logger.log(JSON.stringify(report));return report;
}
function KIEM_TRA_HANG_DOI_V303(){return waterRecheckRun303_(true);}
function WATER_RECHECK_QUEUE_V303(){return waterRecheckRun303_(false);}
function CAI_DAT_RECHECK_V303(){
 if(typeof waterAIProjects_!=='function'||typeof waterAssessV87_!=='function'||typeof waterCanReplaceV875_!=='function'||typeof waterLinkRowV877_!=='function'||typeof waterBqlAuditV20_!=='function')throw Error('Thiếu hàm backend đã PASS.');
 const existing=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===WATER_RECHECK_V303.worker);
 if(!existing.length)ScriptApp.newTrigger(WATER_RECHECK_V303.worker).timeBased().everyMinutes(5).create();
 else if(existing.length!==1)throw Error('Có trigger V303 trùng; kiểm tra trước.');
 Logger.log('V303 enabled; existing AI triggers unchanged.');
}
function TAT_RECHECK_V303(){ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===WATER_RECHECK_V303.worker).forEach(t=>ScriptApp.deleteTrigger(t));}
