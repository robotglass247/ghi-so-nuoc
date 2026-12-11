/* Injected ONLY into the existing BQL IIFE in the App-specific page. */
const WATER_APP_STATS_RUNTIME_V5='20261211-sync-fix02';
// Insufficient historical comparison alone is informational, never a reading fault.
function waterHistoryOnly(r){
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ').trim();
 const assessment=norm(r.assessment);
 if(!/^(?:chua du|thieu) lich su (?:0?2|hai) thang[.!]?$/.test(assessment))return false;
 const num=v=>{if(typeof v!=='number'&&typeof v!=='string'||String(v).trim()==='')return null;const n=Number(v);return Number.isFinite(n)?n:null;};
 const p=num(r.previous),c=num(r.current),u=num(r.consumption);
 if(p===null||c===null||u===null||p<0||c<p||u<0||Math.abs(c-p-u)>0.00011||!String(r.image||r.fileId||'').trim())return false;
 const status=[r.aiStatus,r.aiProcessStatus,r.reviewResult,r.aiNote,r.reviewNote].map(norm).join(' | ');
 if(/chup lai|loi|sai|bat thuong|tieu thu tang|tieu thu giam|khong ro|mo anh|anh mo|khong doc|chua doc|cho ai|dang ai|dang xu ly|thieu anh|thieu chi so|mat qr|nham|trung ma|bql sua chi so/.test(status))return false;
 return true;
}
function waterNormalizeHistoryRows(list){return (Array.isArray(list)?list:[]).map(r=>waterHistoryOnly(r)?{...r,needsReview:false,historyOnly:true}:r);}

function appShortRecapReason(r){
 if(txt(r.source).toUpperCase()==='AI')return 'Ảnh không rõ chỉ số. Vui lòng chụp lại toàn bộ mặt đồng hồ và mã QR.';
 return txt(r.reason)||'Quản lý yêu cầu chụp lại ảnh đồng hồ.';
}
let appRecap=[],appRecapPeriod='',appRecapReady=false,appRecapBusy=false,appRecapError='',appRecapAt=0;
let appCatalog=null,appCatalogBusy=false,appCatalogDenied=false,appCatalogError='',appCatalogAt=0,appPending=[],appPendingReady=false,appPendingBusy=false,appPendingError='',appDataReady=false,appDataPeriod='',appPendingSig='',appPhotoUrl='';
const appNames={ALL:'Tổng đồng hồ',DONE:'Đã chụp',LEFT:'Chưa chụp',PENDING:'Đang chờ',ISSUE:'Cần xử lý',NORMAL:'Bình thường',RECAP:'Cần chụp lại'};
const appStats=[['ALL','sumTotal','appTotal'],['DONE','sumDone','appDone'],['LEFT','sumNotShot','appLeft'],['PENDING','sumWaiting','appWaiting'],['ISSUE','sumIssues','appIssues'],['RECAP','sumRecap','appRecapCount']];
function appKey(v){return txt(v).toUpperCase().replace(/[–—−]/g,'-').replace(/\s+/g,'').replace(/-?N\d+$/i,'').replace(/[- ._]/g,'');}
function appShot(r){return !!(txt(r.image)||txt(r.fileId)||txt(r.clientId)||txt(r.syncStatus)==='ĐÃ ĐỒNG BỘ'||(r.current!==''&&r.current!=null));}
function appCatalogMap(list){const map=new Map();for(const c of list){const k=appKey(c.meter);if(!k)continue;if(map.has(k))throw Error('Danh mục trùng mã quy đổi: '+txt(c.meter));map.set(k,{meter:txt(c.meter),tower:txt(c.tower),floor:txt(c.floor),apartment:txt(c.apartment)});}return map;}
function appActual(){return rows.filter(r=>appKey(r.meter)&&canon(r.period||period)===canon(period));}
function appCatalogRow(c){return {...c,period,appKind:'CATALOG',previous:'',current:'',consumption:'',needsReview:false,appReason:'Chưa chụp'};}
function appData(){
 const real=appActual(),byKey=new Map();for(const r of real){const k=appKey(r.meter);if(!byKey.has(k))byKey.set(k,[]);byKey.get(k).push(r);}
 const done=real.filter(appShot),doneKeys=new Set(done.map(r=>appKey(r.meter))),issues=real.filter(r=>r.needsReview===true),normal=real.filter(r=>!r.needsReview);
 const all=[],left=[];let outside=0;
 if(appCatalog){for(const [k,c] of appCatalog){const rs=byKey.get(k)||[];all.push(...(rs.length?rs:[appCatalogRow(c)]));if(!doneKeys.has(k))left.push(...(rs.length?rs:[appCatalogRow(c)]));}outside=[...doneKeys].filter(k=>!appCatalog.has(k)).length;}
 const pending=appPendingReady?appPending.filter(r=>canon(r.period)===canon(period)).map(r=>{const c=appCatalog&&appCatalog.get(appKey(r.meter)),ref=(byKey.get(appKey(r.meter))||[])[0]||{};return {...r,tower:c?c.tower:txt(ref.tower),floor:c?c.floor:txt(ref.floor),apartment:c?c.apartment:txt(ref.apartment),appKind:'PENDING',appReason:r.reason||'Chờ đồng bộ trên thiết bị'};}):[];
 const recap=appRecapReady&&appRecapPeriod===period?appRecap.map(r=>({...r,appKind:'RECAP',appReason:appShortRecapReason(r)+' · '+(r.state==='WAIT_AI'?'Chờ AI':r.state==='REVIEW'?'Chờ quản lý đối chiếu':'Cần chụp lại')})):[];
 return {real,all,left,done,issues,normal,pending,recap,outside,total:appCatalog?appCatalog.size:null,doneCount:doneKeys.size,leftCount:appCatalog?[...appCatalog.keys()].filter(k=>!doneKeys.has(k)).length:null,issueCount:new Set(issues.map(r=>appKey(r.meter))).size};
}
function appWaterNumber(v){if(typeof v==='number')return Number.isFinite(v)?v:null;if(typeof v!=='string'||!/^[-+]?\d+(?:\.\d+)?$/.test(v.trim()))return null;const n=Number(v);return Number.isFinite(n)?n:null;}
function appWaterTotal(records,p,recap,catalog){
 const groups=new Map(),blocked=new Set(recap.map(r=>appKey(r.meter)));
 for(const r of records){if(r.queueOnly)continue;const k=appKey(r.meter);if(!k||canon(r.period||p)!==canon(p))continue;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
 let total=0,count=0,duplicates=0;
 for(const [k,list] of groups){
  if(list.length!==1){duplicates++;continue;}
  if(blocked.has(k)||(catalog&&!catalog.has(k)))continue;
  const r=list[0],prev=appWaterNumber(r.previous),cur=appWaterNumber(r.current),used=appWaterNumber(r.consumption);
  if(prev===null||cur===null||used===null||prev<0||cur<prev||used<0||Math.abs(cur-prev-used)>0.00011)continue;
  const process=txt(r.aiProcessStatus).toUpperCase(),ai=txt(r.aiStatus).toUpperCase();
  if(/CHỜ AI|ĐANG AI|ĐANG XỬ LÝ|CHƯA ĐỌC/.test(process+' '+ai)||/CHỤP LẠI|LỖI|SAI|THIẾU/.test(ai+' '+txt(r.reviewResult).toUpperCase()))continue;
  const approved=!!(txt(r.approvedHash)&&txt(r.approvedHash)===txt(r.currentHash)&&txt(r.confirmer)&&txt(r.confirmedAt));
  const issue=r.needsReview!==false||abnormal(r)||(!r.historyOnly&&/CHỜ ĐỐI CHIẾU|CẦN ĐỐI CHIẾU/i.test(ai+' '+txt(r.reviewResult)));
  if(issue&&!approved)continue;
  total+=used;count++;
 }
 return {total,count,duplicates};
}
let appWaterLoading=false,appWaterFreshAt=0,appWaterRefreshAt=0,appWaterRefreshBusy=false,appWaterEpoch=0,appWaterActionBusy=0,appWaterRefreshError='';
function appWaterRender(){
 const b=$('appWaterTotal');if(!b)return;
 const p=canon($('mainMonth').value),ready=appDataReady&&appDataPeriod===period&&p===canon(period)&&!appWaterLoading;
 if(!ready){b.textContent='—';b.title='Chưa tải dữ liệu kỳ đang chọn';return;}
 const recap=appRecapReady&&appRecapPeriod===period?appRecap:[];
 const d=appWaterTotal(rows,period,recap,appCatalog);
 b.textContent=d.total.toLocaleString('vi-VN',{maximumFractionDigits:4});
 b.title='Tổng tiêu thụ hợp lệ của '+d.count+' đồng hồ trong kỳ '+period+(d.duplicates?' · Bỏ qua '+d.duplicates+' mã trùng':'')+(appWaterRefreshError?' · Chưa cập nhật: '+appWaterRefreshError:'');
}
function appWaterStart(){appWaterLoading=true;appWaterEpoch++;appWaterRefreshError='';appWaterRender();}
function appWaterEnd(){appWaterLoading=false;appWaterRender();}
function appWaterActive(){try{const d=window.parent.document;return d.visibilityState!=='hidden'&&!!(d.getElementById('waterTabManage')?.classList.contains('active')||d.getElementById('waterManagePanel')?.classList.contains('active'));}catch(e){return false;}}
function appWaterDirty(){const table=$('reviewBody');return !!(table&&(table.contains(document.activeElement)||table.querySelector('.readingInput.editing')||Array.from(table.querySelectorAll('.noteInput')).some(n=>n.value!==n.defaultValue)||Array.from(table.querySelectorAll('.actionSel')).some(n=>n.value==='edit')))||!!document.querySelector('#imgModal.show,.appPhotoDialog[open]');}
// Single automatic read scheduler for the embedded App only. No writes.
const APP_REFRESH_MS=30000, APP_REFRESH_MIN_GAP=3000, APP_REFRESH_RETRY=10000;
let appRefreshRequested=0,appRefreshApplied=0,appRefreshFailedAt=0,appRefreshWasActive=false;
function appRequestRefresh(reason){
 appRefreshRequested++;
 // A pending request is kept until a matching response is safely applied.
}
window.WATER_APP_MANAGE_REQUEST_REFRESH=appRequestRefresh;
async function appWaterRefresh(){
 const now=Date.now(),p=period,selected=canon($('mainMonth').value),epoch=appWaterEpoch;
 if(!appWaterActive()||!navigator.onLine||!session()?.sessionToken||busy||appWaterActionBusy||appWaterRefreshBusy||appWaterDirty())return;
 // While a user-selected period is being loaded, never replace it with an older period.
 // After a failed explicit period load, retry that selected period rather than staying stuck.
 const requested=selected||canon(p)||'';
 const pending=appRefreshRequested!==appRefreshApplied;
 if(!pending&&now-Math.max(appWaterFreshAt,appWaterRefreshAt)<APP_REFRESH_MS)return;
 if(now-appWaterRefreshAt<APP_REFRESH_MIN_GAP||(appRefreshFailedAt&&now-appRefreshFailedAt<APP_REFRESH_RETRY))return;
 const generation=appRefreshRequested;
 appWaterRefreshAt=now;appWaterRefreshBusy=true;
 try{
  const d=await postApi('bqldata',{period:requested,queueReview:'302'},'WATER_BQL_DATA_RESULT',20000);
  const returned=canon(d.period),nextMonths=(Array.isArray(d.months)?d.months:[]).map(canon).filter(Boolean);
  if(d.projectId!==project||!Array.isArray(d.rows)||(requested&&returned!==requested)||(!returned&&d.rows.length))throw Error('Phản hồi sai dự án hoặc kỳ.');
  if(epoch!==appWaterEpoch||busy||appWaterActionBusy||period!==p||canon($('mainMonth').value)!==selected||!appWaterActive()||appWaterDirty())return;
  const nextRows=waterNormalizeHistoryRows(d.rows),changed=!appDataReady||appDataPeriod!==returned||JSON.stringify(rows)!==JSON.stringify(nextRows);
  const monthsChanged=JSON.stringify(months)!==JSON.stringify(nextMonths)||selected!==returned;
  const hadError=!!appWaterRefreshError;
  rows=nextRows;months=nextMonths;period=returned;currentUser=d.user||currentUser;
  appDataReady=true;appDataPeriod=period;appWaterFreshAt=Date.now();appWaterRefreshError='';appRefreshFailedAt=0;appRefreshApplied=generation;
  if(d.projectName)$('projectName').textContent=d.projectName;
  if(monthsChanged){opts($('mainMonth'),months,period,false);opts($('rMonth'),months,period,false);}
  if(changed||monthsChanged){renderFilters();renderSummary();renderRows();}else appWaterRender();
  if(changed||monthsChanged||hadError){status('mainStatus','Đã cập nhật '+rows.length+' bản ghi • '+(period||'Chưa có dữ liệu'),'ok');$('reportStatus').textContent='Sẵn sàng xuất '+rows.length+' bản ghi • '+period;}
 }catch(e){
  if(epoch===appWaterEpoch&&period===p&&canon($('mainMonth').value)===selected){appRefreshFailedAt=Date.now();appWaterRefreshError=txt(e.message||e);status('mainStatus','Chưa cập nhật: '+appWaterRefreshError+' · Hệ thống sẽ thử lại.','err');appWaterRender();}
 }finally{appWaterRefreshBusy=false;}
}
function appRefreshTick(){
 const active=appWaterActive();
 if(active&&!appRefreshWasActive)appRequestRefresh('activate');
 appRefreshWasActive=active;
 if(!active||!navigator.onLine||busy||appWaterActionBusy||appWaterDirty())return;
 if(appDeferredRender)appSafeRerender();
 appWaterRefresh();
 if(appDataReady){appLoadPending();appLoadCatalog();appLoadRecap();}
}
function appMode(){return $('rState').value||'DONE';}
function appGroup(data,mode){return ({ALL:appCatalog?data.all:data.real,DONE:data.done,LEFT:data.left,PENDING:data.pending,ISSUE:data.issues,NORMAL:data.normal,RECAP:data.recap})[mode]||data.real;}
function appFilterData(a,tw,fl,ap,m){return a.filter(r=>(!tw||tw===ALL||txt(r.tower)===tw)&&(!fl||fl===ALL||txt(r.floor)===fl)&&(!ap||ap===ALL||txt(r.apartment)===ap)&&(!m||txt(r.meter).toUpperCase().includes(m)));}
function appFiltered(){return appFilterData(appGroup(appData(),appMode()),$('rTower').value,$('rFloor').value,$('rApt').value,txt($('rMeter').value).toUpperCase());}
function appRenderFilters(){const tw=$('rTower').value||ALL,fl=$('rFloor').value||ALL,ap=$('rApt').value||ALL;const data=appData();const source=appCatalog?[...appCatalog.values(),...data.real,...data.pending,...data.recap]:[...data.real,...data.pending,...data.recap];opts($('rTower'),uniq(source.map(r=>r.tower)),tw,true);const r1=source.filter(r=>$('rTower').value===ALL||txt(r.tower)===$('rTower').value);opts($('rFloor'),uniq(r1.map(r=>r.floor)),fl,true);const r2=r1.filter(r=>$('rFloor').value===ALL||txt(r.floor)===$('rFloor').value);opts($('rApt'),uniq(r2.map(r=>r.apartment)),ap,true);}
function appTableLabel(n){const mode=appMode();const d=appData();const notes=[];if((mode==='ALL'||mode==='LEFT')&&!appCatalog)notes.push(appCatalogError||'Đang tải danh mục; chưa thể xác định danh sách đầy đủ');if(mode==='PENDING'&&!appPendingReady)notes.push(appPendingError||'Đang kiểm tra hàng chờ');if(mode==='RECAP'&&(!appRecapReady||appRecapPeriod!==period||appRecapError))notes.push(appRecapError||'Đang tải yêu cầu chụp lại');if(d.outside)notes.push(d.outside+' đồng hồ đã ghi ngoài danh mục');if(!appDataReady)notes.push('Chưa tải dữ liệu kỳ');return appNames[mode]+' · '+(period||'—')+' · '+n+' bản ghi'+(notes.length?' · '+notes.join(' · '):'');}
function appRenderSummary(){const d=appData();const vals={ALL:d.total,DONE:appDataReady?d.doneCount:null,LEFT:appDataReady?d.leftCount:null,PENDING:appPendingReady?d.pending.length:null,ISSUE:appDataReady?d.issueCount:null,RECAP:appRecapReady&&appRecapPeriod===period?d.recap.length:null};for(const [mode,old,id] of appStats){const b=$(id);if(!b)continue;b.textContent=vals[mode]==null?'—':Number(vals[mode]).toLocaleString('vi-VN');const cell=b.closest('.metric');cell.setAttribute('aria-pressed',String(mode===appMode()));cell.classList.toggle('appActive',mode===appMode());const blocked=(mode==='ALL'||mode==='LEFT')&&!appCatalog||mode==='PENDING'&&!appPendingReady||mode==='RECAP'&&(!appRecapReady||appRecapPeriod!==period);cell.setAttribute('aria-disabled',String(blocked));cell.title=blocked?(mode==='PENDING'?'Chưa đọc được hàng chờ':appCatalogError||'Đang tải danh mục'):appNames[mode];}const state=$('rState');for(const o of state.options){o.disabled=(['ALL','LEFT'].includes(o.value)&&!appCatalog)||(o.value==='PENDING'&&!appPendingReady)||(o.value==='RECAP'&&(!appRecapReady||appRecapPeriod!==period));}const label=$('appStatsNotice');if(label){label.textContent=appCatalogError||(appCatalogBusy?'Đang tải danh mục đồng hồ…':'');label.hidden=!label.textContent;}appWaterRender();}
function appChoose(mode){const o=Array.from($('rState').options).find(o=>o.value===mode);if(!o||o.disabled){status('tableStatus',mode==='PENDING'?(appPendingError||'Chưa đọc được hàng chờ'):mode==='RECAP'?(appRecapError||'Đang tải yêu cầu chụp lại'):(appCatalogError||'Đang tải danh mục'),'err');return;}$('rState').value=mode;renderSummary();renderRows();}
function appRenderSynthetic(tr,r,i){tr.className=r.appKind==='PENDING'?'appPendingRow':'appCatalogRow';tr.dataset.appOnly='1';const values=[i+1,r.tower,r.floor,r.apartment,r.meter,'','','','',r.appReason,'','',''];for(let j=0;j<values.length;j++){const td=document.createElement('td');td.textContent=txt(values[j]);if(j===4)td.style.fontWeight='700';if(j===8&&r.appKind==='RECAP'&&/^[A-Za-z0-9_-]{10,}$/.test(r.fileId||'')){const a=document.createElement('a');a.href='https://drive.google.com/file/d/'+encodeURIComponent(r.fileId)+'/view';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Xem ảnh';td.append(a);}if(j===8&&r.appKind==='PENDING'&&r.image&&typeof r.image.size==='number'&&r.image.size>0){const b=document.createElement('button');b.type='button';b.className='imgBtn';b.textContent='Xem ảnh';b.addEventListener('click',e=>{e.stopPropagation();appShowPhoto(r.image);});td.append(b);}tr.append(td);}}
function appShowPhoto(blob){if(appPhotoUrl)URL.revokeObjectURL(appPhotoUrl);appPhotoUrl=URL.createObjectURL(blob);const d=document.createElement('dialog');d.className='appPhotoDialog';const im=document.createElement('img');im.src=appPhotoUrl;im.alt='Ảnh đang chờ';const b=document.createElement('button');b.type='button';b.textContent='ĐÓNG';b.onclick=()=>d.close();d.append(im,b);d.addEventListener('close',()=>{URL.revokeObjectURL(appPhotoUrl);appPhotoUrl='';d.remove();},{once:true});document.body.append(d);d.showModal();}
let appDeferredRender=false;
function appSafeRerender(){if(!appDataReady)return;if(appWaterDirty()||busy||appWaterActionBusy){appDeferredRender=true;return;}appDeferredRender=false;renderFilters();renderSummary();renderRows();}
async function appLoadCatalog(){if(appCatalogDenied||appCatalogBusy||(appCatalog&&Date.now()-appCatalogAt<60000)||(!appCatalog&&Date.now()-appCatalogAt<30000))return;const oldSig=appCatalog?JSON.stringify([...appCatalog]):null;appCatalogBusy=true;appCatalogAt=Date.now();appCatalogError='';renderSummary();try{const d=await postApi('bqlaction',{action:'cataloglist',webSync:'232'},'WATER_BQL_ACTION_RESULT',20000);if(d.projectId!==project||!Array.isArray(d.catalog))throw Error('Phản hồi danh mục không hợp lệ.');appCatalog=appCatalogMap(d.catalog);}catch(e){appCatalog=null;appCatalogError='Không đọc được danh mục: '+txt(e.message||e)+'. Tổng/Chưa chụp chưa khả dụng.';if(/không có quyền|phân quyền|quản lý|ROLE_DENIED|FORBIDDEN/i.test(txt(e.message||e)))appCatalogDenied=true;}finally{appCatalogBusy=false;const newSig=appCatalog?JSON.stringify([...appCatalog]):null;if(oldSig!==newSig)appSafeRerender();else if(appDataReady){renderSummary();if(['ALL','LEFT'].includes(appMode()))status('tableStatus',appTableLabel(appFiltered().length));}}}
async function appLoadPending(){if(appPendingBusy)return;appPendingBusy=true;try{if(typeof window.parent.WATER_APP_READ_PENDING_V4!=='function')throw Error('Chưa kết nối hàng chờ App.');const a=await window.parent.WATER_APP_READ_PENDING_V4(project);const sig=JSON.stringify(a.map(r=>[r.clientId,r.period,r.meter,r.reason]));const changed=!appPendingReady||sig!==appPendingSig;appPending=a;appPendingSig=sig;appPendingReady=true;appPendingError='';if(changed&&appDataReady){if(appMode()==='PENDING')appSafeRerender();else renderSummary();}}catch(e){const changed=appPendingReady||appPendingError!==txt(e.message);appPendingReady=false;appPendingError=txt(e.message);if(changed&&appDataReady){if(appMode()==='PENDING')appSafeRerender();else renderSummary();}}finally{appPendingBusy=false;}}
async function appLoadRecap(){if(appRecapBusy||!period||(appRecapPeriod===period&&Date.now()-appRecapAt<45000))return;appRecapBusy=true;const p=period;appRecapAt=Date.now();if(appRecapPeriod!==p){appRecapPeriod=p;appRecapReady=false;appRecap=[];}try{if(typeof window.parent.WATER_APP_RECAPTURE_READ_V1!=='function')throw Error('Chưa kết nối thông báo.');const d=await window.parent.WATER_APP_RECAPTURE_READ_V1(project,p,false);if(period!==p)return;appRecap=d.items;appRecapPeriod=p;appRecapReady=true;appRecapError=d.incomplete?'Có bản ghi trùng cần kiểm tra.':'';appRecapAt=Date.now();if(appMode()==='RECAP')appSafeRerender();else renderSummary();}catch(e){if(period===p){appRecapError=txt(e.message);appRecapReady=false;renderSummary();if(appMode()==='RECAP')renderRows();}}finally{appRecapBusy=false;}}
function appDataChanged(){appDataReady=true;appDataPeriod=period;appWaterLoading=false;appWaterFreshAt=Date.now();appWaterRefreshError='';renderSummary();renderRows();appLoadCatalog();appLoadPending();appLoadRecap();}
function appInit(){
 const s=document.createElement('style');s.textContent=`
 .top,#waterBqlLogout,.wrap>.summary>.box.report,.wrap>.summary>#waterStaffAdminBox,.wrap>.summary>.staffAdminBox,#waterStaffAdminModal{display:none!important}
 html body .wrap>.summary{grid-template-columns:minmax(0,1fr)!important;gap:5px!important;margin-bottom:6px!important}
 html body .wrap>.summary>.overview{padding:6px!important}html body .overview .metrics{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px!important}
 html body .overview .metrics>.metric{grid-column:auto!important;min-width:0!important;height:40px!important;min-height:40px!important;padding:4px 7px!important;gap:3px!important;box-sizing:border-box!important;border:1px solid #d4dfe7!important;border-radius:7px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;overflow:hidden}
 html body .overview .metrics>.metric span{font-size:clamp(10px,3.0vw,13px)!important;white-space:nowrap!important;font-weight:600!important}html body .overview .metrics>.metric b{font-size:18px!important;white-space:nowrap!important}
 .appStat{cursor:pointer;user-select:none}.appStat[aria-disabled=true]{cursor:default;opacity:.67}.appStat.appActive{outline:2px solid #23679d;outline-offset:-2px}.appStat:focus-visible{outline:2px solid #173d59}
 .appStat[data-mode=ALL]{background:#e8f0fa!important}.appStat[data-mode=DONE]{background:#e8f5eb!important}.appStat[data-mode=LEFT]{background:#fff5df!important}.appStat[data-mode=PENDING]{background:#eef0f4!important}.appStat[data-mode=ISSUE]{background:#fceae8!important}.appStat[data-mode=RECAP]{background:#fceae8!important;grid-column:auto!important}
 html body .overview .metrics>.metric[data-mode=RECAP]{grid-column:auto!important}.appWaterMetric{background:#e8f0fa!important}.appWaterMetric #appWaterTotal{color:#174a7e;font-size:clamp(12px,3.8vw,18px)!important;letter-spacing:-.35px;min-width:0;overflow:hidden;text-overflow:ellipsis}.appWaterMetric span{font-size:clamp(10px,2.8vw,13px)!important}.appHiddenMetric{display:none!important}.appPeriod{background:#e4f0fa!important;flex-wrap:nowrap!important}.appPeriod h3{font-size:clamp(10px,2.7vw,13px)!important;margin:0!important;white-space:nowrap!important;color:#4f6270!important;text-align:left!important}.appPeriod>label{display:none!important}.appPeriod #mainMonth{min-width:0!important;width:7.2em!important;max-width:100%!important;height:29px!important;min-height:29px!important;padding:2px 3px!important;font-size:clamp(10px,3vw,13px)!important;font-weight:700!important;color:#173d59!important;margin:0!important;background:#fff!important;border:1px solid #b5cde0!important;border-radius:5px!important}.appPeriod #mainStatus{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;padding:0!important;margin:0!important;min-height:0!important;border:0!important}
 html body .detail .filters{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px!important}html body .detail .filters>.f{display:flex!important;align-items:center!important;justify-content:space-between!important;min-width:0!important;gap:3px!important;box-sizing:border-box!important;height:40px!important;padding:3px 6px!important;background:#fff!important;border:1px solid #d4dfe7!important;border-radius:7px!important}html body .detail .filters>.f label{flex:0 0 auto!important;white-space:nowrap!important;margin:0!important;font-size:clamp(10px,2.7vw,13px)!important;font-weight:600!important;color:#526574!important}html body .detail .filters>.f select,html body .detail .filters>.f input{flex:1 1 0!important;width:0!important;min-width:0!important;height:32px!important;min-height:0!important;border:0!important;padding:2px!important;margin:0!important;background:transparent!important;text-align:right!important;font-size:clamp(10px,3vw,13px)!important;color:#173d59!important;box-shadow:none!important}
 .appPendingRow{background:#fff9eb}.appCatalogRow{color:#546578}.appPhotoDialog{border:0;border-radius:10px;padding:12px;max-width:94vw}.appPhotoDialog img{display:block;max-width:85vw;max-height:70vh;object-fit:contain}.appPhotoDialog button{width:100%;min-height:40px;margin-top:6px}.appPhotoDialog::backdrop{background:#0009}#appStatsNotice{font-size:11px;color:#966017;margin:4px 0 0}

 /* Mobile only: compact metrics, filters and data cells; preserve original controls and events. */
 html body .wrap>.summary>.overview{padding:4px 6px!important}
 html body .overview .metrics{gap:4px!important}
 html body .overview .metrics>.metric{height:32px!important;min-height:32px!important;padding:1px 7px!important}
 html body .overview .metrics>.appPeriod #mainMonth{height:24px!important;min-height:24px!important;padding:0 3px!important}
 html body .detail .filters{gap:4px!important}
 html body .detail .filters>.f{height:32px!important;min-height:32px!important;padding:1px 6px!important}
 html body .detail .filters>.f select,html body .detail .filters>.f input{height:27px!important;min-height:0!important;padding:0 2px!important}
 html body .detail .tableWrap #reviewBody>tr{height:28px!important;min-height:28px!important}
 html body .detail .tableWrap #reviewBody>tr>td{height:28px!important;padding:2px 5px!important;font-size:12px!important;line-height:1.25!important;vertical-align:middle!important}
 html body .detail .tableWrap #reviewBody>tr>td:nth-child(6),html body .detail .tableWrap #reviewBody>tr>td:nth-child(7),html body .detail .tableWrap #reviewBody>tr>td:nth-child(8){text-align:right!important;font-variant-numeric:tabular-nums}
 html body .detail .tableWrap #reviewBody>tr>td:nth-child(10),html body .detail .tableWrap #reviewBody>tr>td:nth-child(13){text-align:left!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.25!important;overflow:visible!important;text-overflow:clip!important}
 html body .detail #reviewBody .readingInput,html body .detail #reviewBody .noteInput,html body .detail #reviewBody .actionSel,html body .detail #reviewBody .imgBtn{box-sizing:border-box!important;height:24px!important;min-height:0!important;margin:0!important;padding:0 2px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;font:inherit!important;font-size:12px!important;line-height:1.25!important;color:inherit!important}
 html body .detail #reviewBody .readingInput,html body .detail #reviewBody .noteInput,html body .detail #reviewBody .actionSel{width:100%!important;min-width:0!important;max-width:100%!important}
 html body .detail #reviewBody .readingInput{text-align:right!important;font-variant-numeric:tabular-nums!important;padding-right:0!important}
 html body .detail #reviewBody .noteInput{text-align:left!important}
 html body .detail #reviewBody .noteInput::placeholder{color:#8996a0!important;opacity:1}
 html body .detail #reviewBody .actionSel{appearance:auto!important;-webkit-appearance:menulist!important;cursor:pointer!important;color:#23679d!important}
 html body .detail #reviewBody .imgBtn,html body .detail #reviewBody td:nth-child(9)>a{color:#23679d!important;text-decoration:none!important;font-weight:400!important;cursor:pointer!important;white-space:nowrap!important}
 html body .detail #reviewBody .readingInput.editing{background:#e9f6ff!important;box-shadow:inset 0 -1px 0 #58a9d3!important;font-weight:700!important}
 html body .detail #reviewBody .readingInput:focus,html body .detail #reviewBody .noteInput:focus,html body .detail #reviewBody .actionSel:focus,html body .detail #reviewBody .imgBtn:focus-visible{outline:1px solid #58a9d3!important;outline-offset:-1px!important}
 html body .detail .tableWrap thead th{height:32px!important;min-height:32px!important;padding:4px 5px!important;line-height:1.15!important;position:sticky!important;top:0!important}
 `;document.head.append(s);
 const consumptionHead=document.querySelector('.detail .tableWrap thead th:nth-child(8)');if(consumptionHead)consumptionHead.textContent='Tiêu thụ (m³)';
 const metrics=document.querySelector('.overview .metrics'),p=$('mainMonth').closest('.box.period');p.classList.add('metric','appPeriod');p.querySelector('h3').textContent='Kỳ ghi số';metrics.append(p);$('mainMonth').setAttribute('aria-label','Kỳ ghi số');
 const rec=document.createElement('div');rec.className='metric';const rt=document.createElement('span');rt.textContent='Cần chụp lại';const rb=document.createElement('b');rb.id='sumRecap';rec.append(rt,rb);metrics.append(rec,p);const water=document.createElement('div');water.className='metric appWaterMetric';const wt=document.createElement('span');wt.textContent='Tổng nước (m³)';const wb=document.createElement('b');wb.id='appWaterTotal';wb.textContent='—';wb.setAttribute('aria-live','polite');water.append(wt,wb);metrics.append(water);
 for(const [mode,old,id] of appStats){const b=$(old),cell=b.closest('.metric');b.classList.add('appHiddenMetric');const value=document.createElement('b');value.id=id;value.textContent='—';cell.append(value);cell.classList.add('appStat');cell.dataset.mode=mode;cell.setAttribute('role','button');cell.tabIndex=0;cell.addEventListener('click',()=>appChoose(mode));cell.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();appChoose(mode);}});}
 const notice=document.createElement('div');notice.id='appStatsNotice';notice.hidden=true;metrics.after(notice);const state=$('rState');state.replaceChildren();for(const [v,t] of Object.entries(appNames)){const o=document.createElement('option');o.value=v;o.textContent=t.toUpperCase();state.append(o);}state.value='DONE';state.addEventListener('change',renderSummary);for(const f of document.querySelectorAll('.detail .filters>.f')){const label=f.querySelector('label'),control=f.querySelector('input,select');if(label&&control){label.htmlFor=control.id;control.setAttribute('aria-label',label.textContent);}}
 const baseAction=doAction;doAction=async function(tr,action,newReading){appWaterEpoch++;appWaterActionBusy++;try{
 const r=rows.find(x=>x.queueOnly&&x.clientId===tr.dataset.client&&appKey(x.meter)===appKey(tr.dataset.meter)&&canon(x.period)===canon(tr.dataset.period));
 if(!r)return await baseAction.apply(this,arguments);
 const note=txt(tr.querySelector('[data-role=note]').value);
 if(action==='edit'&&!note){alert('Nhập lý do chỉnh sửa.');tr.querySelector('[data-role=note]').focus();return;}
 if(action==='edit'&&(!String(tr.querySelector('[data-role=reading]').value).trim()||!Number.isFinite(newReading)))throw Error('Chỉ số không hợp lệ.');
 status('tableStatus','Đang xử lý '+r.meter+'...');
 const d=await postApi('bqlaction',{action:'queuereviewresolve',operation:action,period:r.period,meter:r.meter,clientId:r.clientId,queueToken:r.queueToken,note:note||'',newReading:action==='edit'?newReading:'',newPrevious:r.previous},'WATER_BQL_ACTION_RESULT',45000);
 if(d.queueReviewVersion!=='302')throw Error('Backend chưa xác nhận xử lý hàng đợi V3.02.');await loadData(period);
 }catch(e){status('tableStatus',e.message||String(e),'err');}finally{appWaterActionBusy--;appWaterEpoch++;}};renderSummary();setInterval(()=>{try{appRefreshTick();}catch(e){console.warn('[WATER MANAGE SYNC]',e);}},3000);
}
