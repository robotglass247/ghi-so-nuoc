(function(){
  'use strict';
  const BUILD='water-queue-select-v64-clock-guard-r1';
  const project=String(window.WATER_PROJECT_ID||new URLSearchParams(location.search).get('project')||'').trim().toUpperCase();
  const storeKey='water_queue_reject_v4:'+project;
  const lockName='water_queue_review_v4:'+project;
  const failures=new Map();
  let panel=null, selection=new Set(), visibleRows=[], previewUrls=[], opening=false, deleting=false, refreshing=false;
  let confirmation=null;
  let hookInstalled=false, checkRunning=false, lastRaw='', statusObserver=null, lastBusy=null;
  const $=id=>document.getElementById(id);
  const str=v=>String(v==null?'':v).trim();
  function readFailureStore(){try{const raw=localStorage.getItem(storeKey);if(raw===null)return;const v=JSON.parse(raw);failures.clear();for(const [id,f] of Object.entries(v)){if(f&&f.kind&&f.time)failures.set(id,f);}}catch(e){}}
  function saveFailureStore(){try{localStorage.setItem(storeKey,JSON.stringify(Object.fromEntries(failures)));}catch(e){}}
  function classify(message,meter){
    const s=str(message), m=str(meter).toUpperCase();
    if(/QR\s*\/\s*token không khớp danh mục/i.test(s))return {kind:'QR',title:'Mã QR không khớp danh mục',help:'Kiểm tra tem QR, sử dụng mã QR hiện tại của đồng hồ rồi chụp lại.',removable:true};
    if(/(?:QR|mã QR).*(?:không thuộc|sai dự án|khác dự án)/i.test(s))return {kind:'PROJECT',title:'Mã QR không thuộc dự án này',help:'Kiểm tra dự án và tem QR, sau đó chụp lại.',removable:true};
    if(/^Không tìm thấy(?: mã đồng hồ)?\s+/i.test(s)){
      const code=s.replace(/^Không tìm thấy(?: mã đồng hồ)?\s+/i,'').replace(/[.!]+$/,'').trim().toUpperCase();
      if((m&&code===m)||(!m&&/^[A-Z0-9][A-Z0-9._-]*\d[A-Z0-9._-]*$/.test(code)))return {kind:'METER',title:'Đồng hồ chưa có trong danh mục dự án',help:'Kiểm tra mã đồng hồ hoặc liên hệ quản lý cập nhật danh mục trước khi chụp lại.',removable:true};
    }
    if(/Thiếu Client ID\s*\/\s*mã\s*\/\s*token|QR hoặc mã lần chụp không hợp lệ/i.test(s))return {kind:'DATA',title:'Dữ liệu QR của ảnh không đầy đủ',help:'Quét mã QR hợp lệ và chụp lại.',removable:true};
    if(/Trùng mã đồng hồ trong danh mục/i.test(s))return {kind:'DUPLICATE',title:'Mã đồng hồ bị trùng trong danh mục',help:'Liên hệ quản lý sửa danh mục; giữ ảnh để đồng bộ lại.',removable:false};
    if(/Nhân sự không hợp lệ/i.test(s))return {kind:'STAFF',title:'Thông tin nhân sự không hợp lệ',help:'Kiểm tra tài khoản hoặc liên hệ quản lý; giữ ảnh để đồng bộ lại.',removable:false};
    if(/F24_PROTECTED_READING/i.test(s))return {kind:'PROTECTED',title:'Dữ liệu kỳ đang được bảo vệ',help:'Kiểm tra yêu cầu chụp lại; không xóa ảnh.',removable:false};
    if(/NO_SESSION|AUTH_REQUIRED|AUTH_SESSION_TIMEOUT|SESSION_EXPIRED|phiên đăng nhập|đăng nhập lại/i.test(s))return {kind:'AUTH',title:'Cần đăng nhập lại',help:'Đăng nhập lại rồi đồng bộ. Không cần xóa ảnh.',removable:false};
    if(/Thời gian chụp nằm trong tương lai/i.test(s))return {kind:'CLOCK_FUTURE',title:'THÔNG BÁO! Ngày giờ chụp vượt giờ máy chủ',help:'Bật ngày giờ tự động trên điện thoại. Ảnh này giữ nguyên trong Chờ; không sửa ngày chụp hoặc xóa ảnh. Nếu đang giả lập kỳ khác, liên hệ quản lý để TEST trên bản cách ly.',removable:false};
    if(/Thiếu thời gian chụp hợp lệ/i.test(s))return {kind:'CLOCK_INVALID',title:'THÔNG BÁO! Thời gian chụp không hợp lệ',help:'Kiểm tra ngày giờ điện thoại, giữ nguyên ảnh chờ và liên hệ quản lý.',removable:false};
    if(/chưa ACK|timeout|máy chủ đang|offline|network|failed to fetch|mất kết nối/i.test(s))return {kind:'RETRY',title:'Chưa xác nhận đồng bộ',help:'Kiểm tra mạng và thử lại. Giữ nguyên ảnh.',removable:false};
    return {kind:'UNKNOWN',title:'Hệ thống chưa tiếp nhận ảnh',help:'Thử đồng bộ lại; nếu vẫn lỗi, liên hệ quản lý.',removable:false};
  }
  function activeDb(){
    if(!project||typeof db==='undefined'||!db||db.name!=='water_meter_v6_'+project)throw new Error('Chưa xác định được bộ nhớ ảnh của dự án hiện tại.');
    return db;
  }
  function isSyncing(){return typeof syncRunning==='undefined'||syncRunning;}
  function isCapturing(){return typeof shotRunning==='undefined'||shotRunning;}
  function isPaused(){return !!panel||opening||deleting||checkRunning;}
  function captureMeta(record){return {meter:str(record.meter),capturedAt:str(record.capturedAt)};}
  function rememberFailure(id,record,message){
    if(!id)return;
    const c=classify(message,record&&record.meter);
    const prev=failures.get(id)||{};
    failures.set(id,Object.assign(c,{time:Date.now(),attempts:Number(prev.attempts)||0,detail:safeDetail(message,record),...captureMeta(record||{})}));
  }
  // Diagnostic only: no token, image payload or session credential in the UI/store.
  function safeDetail(message,record){
    let v=str(message);
    const token=str(record&&record.token);if(token)v=v.split(token).join('[ẩn]');
    return v.replace(/(data:image\/[^,\s]+,)[A-Za-z0-9+/=]+/gi,'[ảnh]').replace(/((?:token|session(?:id|token)?|password|authorization)\s*[=:]\s*)[^\s,;]+/gi,'$1[ẩn]').slice(0,600);
  }
  function transportFailure(id,r,message,kind){
    rememberFailure(id,r,message);
    const f=failures.get(id);if(f){f.removable=false;f.kind=kind||'RETRY';f.title='Chưa xác nhận đồng bộ';f.help='Giữ nguyên ảnh và thử đồng bộ lại.';}
  }
  function appendDiagnostic(body,r,f){
    const kind=str(r.THAY_DONG_HO)||'Ghi số thường';
    const date=new Date(r.capturedAt);
    body.append(element('div','wqsmall','Loại: '+kind+' · '+(Number.isFinite(date.getTime())?date.toLocaleString('vi-VN'):'Chưa rõ thời gian')+' · '+Math.round((r.image&&r.image.size||0)/1024)+' KB'));
    body.append(element('div','wqsmall','ID ảnh: '+str(r.clientId)));
    body.append(element('div','wqsmall','Liên kết chụp lại: '+(str(r.replaceClientId)||'(trống)')));
    body.append(element('div','wqsmall','Liên kết NEW: '+(str(r.afterReplacementClientId)||'(trống)')));
    if(recoveryEligibleR8F(r))appendRecoveryR8F(body,r);
    body.append(element('div','wqsmall','Số lần gửi ghi nhận từ R8D: '+(f&&f.attempts||0)));
    body.append(element('div','wqsmall','Chi tiết: '+(f&&f.detail||'Chưa có lỗi gốc; bấm KIỂM TRA ẢNH CHỜ để thử lại.')));
  }
  // R8F: one known ND TEST record, explicit operator confirmation only.
  // Never modify bytes, QR, capture time, staff, clientId or delete a record.
  const recoveryR8F=Object.freeze({id:'CT1.12A05_1797326196145_sfndhu9msdk',meter:'CT1.12A05',target:'CT1.12A05_1797068434470_tlypkxlwai',ms:1797326196145,staff:'ADMIN'});
  function recoveryActorR8F(){
    try{const s=JSON.parse(sessionStorage.getItem('water_auth_v3_ND')||'null');return s&&s.sessionToken&&s.staff?str(s.staff.ma||s.staff.code||s.staff.staffCode).toUpperCase():'';}catch(e){return '';}
  }
  function recoveryEligibleR8F(r){
    return !!r&&project==='ND'&&recoveryActorR8F()===recoveryR8F.staff&&str(r.staff).toUpperCase()===recoveryR8F.staff&&str(r.clientId)===recoveryR8F.id&&str(r.meter).toUpperCase()===recoveryR8F.meter&&Date.parse(r.capturedAt)===recoveryR8F.ms&&!str(r.THAY_DONG_HO)&&!str(r.replaceClientId)&&!str(r.afterReplacementClientId)&&!!str(r.token)&&r.image instanceof Blob&&r.image.size===61275;
  }
  function linkRecoveryR8F(){return new Promise((resolve,reject)=>{
    const d=activeDb(),tx=d.transaction('queue','readwrite'),store=tx.objectStore('queue'),req=store.get(recoveryR8F.id);let reason='';
    req.onsuccess=()=>{
      const r=req.result;
      if(!recoveryEligibleR8F(r)){reason='Ảnh hoặc phiên đăng nhập đã thay đổi; không sửa.';tx.abort();return;}
      store.put(Object.assign({},r,{replaceClientId:recoveryR8F.target}));
    };
    tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error||Error('Không lưu được liên kết.'));tx.onabort=()=>reject(Error(reason||'Không lưu được liên kết.'));
  });}
  function appendRecoveryR8F(body,r){
    const area=element('div','wqsmall');const b=button('GẮN YÊU CẦU CHỤP LẠI (ND TEST)','',()=>{
      if(deletionBlocked())return;
      area.replaceChildren(element('div','','Chỉ xác nhận nếu ảnh này thực sự được chụp để thay ảnh CT1.12A05 kỳ 12/2026 theo yêu cầu quản lý. Không dùng cho lần thay đồng hồ OLD/NEW.'));
      const yes=button('XÁC NHẬN GẮN LIÊN KẾT','',async()=>{
        if(deletionBlocked()||!panel)return;
        checkRunning=true;stopTimer();updateButtons();yes.disabled=true;
        let saved=false,err='';
        try{const ok=await withLock(()=>{if(!panel||isSyncing()||isCapturing())return false;return linkRecoveryR8F();});if(!ok)throw Error('Đang có tác vụ khác, chưa sửa ảnh.');saved=true;}
        catch(e){err=str(e&&e.message||e);}
        finally{checkRunning=false;if(panel){await refreshPanel();updateButtons();if($('wqInfoV4'))$('wqInfoV4').textContent=saved?'Đã gắn liên kết trên máy. Bấm KIỂM TRA ẢNH CHỜ để gửi lại; Backend vẫn kiểm tra điều kiện bảo vệ.':err;}else resume();}
      });
      const no=button('HỦY','',()=>refreshPanel());area.append(yes,no);
    });area.append(b);body.append(area);
  }
  function matchingFailure(r){
    const f=failures.get(str(r.clientId));
    if(f&&(!f.meter||f.meter===str(r.meter))&&(!f.capturedAt||f.capturedAt===str(r.capturedAt))){
      // Upgrade the display for an existing stored clock rejection without altering the queued image or retry count.
      if(f.kind==='UNKNOWN'){const c=classify(f.detail,r.meter);if(c.kind==='CLOCK_FUTURE'||c.kind==='CLOCK_INVALID')return Object.assign({},f,c);}
      return f;
    }
    return null;
  }
  function localFailure(r){
    if(!str(r.meter)||!str(r.token))return {kind:'DATA',title:'Thiếu mã đồng hồ hoặc dữ liệu QR',help:'Quét QR hợp lệ và chụp lại.',removable:true};
    if(!r.image||!(r.image instanceof Blob)||r.image.size===0)return {kind:'IMAGE',title:'Không có dữ liệu ảnh hợp lệ',help:'Chụp lại ảnh đồng hồ.',removable:true};
    return null;
  }
  function issue(r){return localFailure(r)||matchingFailure(r);}
  function isRemovable(r){const f=issue(r);return !!(f&&f.removable);}
  function getRows(){activeDb();return dbAll();}
  function stopTimer(){if(typeof autoSyncTimer!=='undefined')clearTimeout(autoSyncTimer);}
  function resume(){if(!isPaused()&&navigator.onLine&&typeof scheduleAutoSync==='function')scheduleAutoSync(300);}
  function withLock(fn){
    if(navigator.locks&&typeof navigator.locks.request==='function')return navigator.locks.request(lockName,{ifAvailable:true},lock=>lock?fn():null);
    return Promise.resolve().then(fn);
  }
  let runPanelSync=null;
  function installHooks(){
    if(hookInstalled)return true;
    if(typeof syncQueue!=='function'||typeof turboSendBatch!=='function'||typeof dbAll!=='function')return false;
    const baseSend=turboSendBatch, baseSync=syncQueue;
    turboSendBatch=async function(payload,lane){
      const byId=new Map((payload||[]).map(r=>[str(r.clientId),r]));
      try{
        readFailureStore();
        for(const [id,r] of byId){const prev=failures.get(id)||{};transportFailure(id,r,'Đang gửi; chưa có xác nhận.','SENDING');failures.get(id).attempts=(Number(prev.attempts)||0)+1;}
        saveFailureStore();
      }catch(e){console.warn('[WATER QUEUE] Cannot record attempt',e);}
      let result;
      try{result=await baseSend.apply(this,arguments);}
      catch(error){
        try{readFailureStore();for(const [id,r] of byId)transportFailure(id,r,error&&error.message||error);saveFailureStore();}catch(e){console.warn('[WATER QUEUE] Cannot record transport error',e);}
        throw error;
      }
      try{
        readFailureStore();
        const seen=new Set();
        for(const r of (Array.isArray(result&&result.results)?result.results:[])){
          const id=str(r&&r.clientId);if(!id||!byId.has(id)||seen.has(id))continue;seen.add(id);
          const item=byId.get(id);
          if(r.ok===true&&str(r.THAY_DONG_HO)===str(item.THAY_DONG_HO))failures.delete(id);
          else if(r.ok===true)transportFailure(id,item,'ACK không khớp loại ảnh OLD/NEW.');
          else rememberFailure(id,item,r.error||'Backend không xác nhận ảnh.');
        }
        for(const [id,item] of byId)if(!seen.has(id))transportFailure(id,item,'Backend không trả ACK cho ID ảnh này.');
        saveFailureStore();
      }catch(e){console.warn('[WATER QUEUE] Cannot record result',e);}
      return result;
    };
    syncQueue=function(options){
      if(isPaused())return Promise.resolve();
      // Keep existing single-tab sync request / retry semantics.
      if(isSyncing())return baseSync.apply(this,arguments);
      const self=this,args=arguments;
      return withLock(()=>{if(isPaused())return;return baseSync.apply(self,args);});
    };
    runPanelSync=function(){return withLock(async()=>{if(!panel||deleting||isSyncing()||isCapturing())return false;await baseSync.call(window,{manual:true});return true;});};
    hookInstalled=true;return true;
  }
  // Migration fallback for an error already visible when the module is loaded.
  function statusError(raw){
    const match=raw.match(/(?:Lỗi SPEED3:\s*|ảnh chưa ACK vẫn giữ trong Chờ\.\s*)([A-Za-z0-9._-]+_\d+_[A-Za-z0-9]+)\s*:\s*([\s\S]+)/i);
    if(!match)return null;
    return {id:match[1],meter:match[1].replace(/_\d+_[A-Za-z0-9]+$/,''),error:match[2].replace(/\.\s*Ảnh vẫn giữ trong Chờ\.?\s*$/i,'').trim()};
  }
  function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function button(text,cls,fn){const e=element('button',cls,text);e.type='button';e.onclick=fn;return e;}
  function putStyle(){if($('waterQueueV4Style'))return;const s=element('style');s.id='waterQueueV4Style';s.textContent=`
#waterQueueActionsV4{margin:6px 0 0;display:flex;gap:6px;align-items:stretch}#waterQueueActionsV4 button{font:700 12px Arial,sans-serif;min-height:36px;border-radius:8px;padding:7px 8px;line-height:1.2;cursor:pointer}#discardInvalidQrBtn{flex:1;border:1px solid #bd453a;background:#fff;color:#a12d25}#syncStatus,#waterQueueDetailV4{display:none!important}#waterQueueMessageV4{white-space:normal;overflow-wrap:anywhere;font-size:13px;font-weight:600;line-height:1.4;text-align:left;padding:7px 9px;border:1px solid #dbe3eb;border-radius:8px;background:#f5f8fb;color:#273b50;margin-top:5px}#waterQueueMessageV4[data-kind=error]{border-color:#e5b4ad;color:#a12d25;background:#fff5f3}#waterQueueMessageV4[data-kind=ok]{color:#17673b;background:#f0fbf4;border-color:#b5dcc1}#waterQueueMessageV4[data-kind=wait]{color:#82510d;background:#fff9ec;border-color:#ead7ae}
#waterQueuePanelV4{position:fixed;inset:0;z-index:2147483600;background:#14233799;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;font:14px Arial,sans-serif;color:#16283c;text-align:left}#waterQueuePanelV4 *{box-sizing:border-box}#waterQueuePanelV4 .wqcard{display:flex;flex-direction:column;width:100%;max-width:520px;max-height:85vh;max-height:85dvh;overflow:hidden;background:#fff;border-radius:13px;box-shadow:0 12px 35px #15233b44}#waterQueuePanelV4 .wqheader{display:flex;justify-content:center;align-items:center;background:#23679d;color:#fff;padding:12px;text-align:center;font-weight:800;font-size:14px;line-height:1.35}#waterQueuePanelV4 .wqinfo{padding:10px 12px;border-bottom:1px solid #e5ebf0;color:#46576a;font-size:13px;line-height:1.35}#waterQueuePanelV4 .wqlist{overflow:auto;min-height:80px;flex:1;padding:0 12px;overscroll-behavior:contain}#waterQueuePanelV4 .wqrow{display:flex;align-items:flex-start;gap:9px;padding:11px 0;border-bottom:1px solid #e7edf3;cursor:pointer}#waterQueuePanelV4 input{width:20px;height:20px;flex:none;accent-color:#23679d;margin:9px 0}#waterQueuePanelV4 img{width:64px;height:62px;object-fit:cover;border-radius:6px;background:#edf2f7;flex:none}#waterQueuePanelV4 .wqbody{flex:1;min-width:0;overflow-wrap:anywhere;line-height:1.35}#waterQueuePanelV4 .wqmeter{font-weight:800;color:#182e45}#waterQueuePanelV4 .wqreason{color:#a12d25;font-weight:700;font-size:13px}#waterQueuePanelV4 .wqsmall{font-size:12px;color:#546578;margin-top:3px}#waterQueuePanelV4 .wqfoot{padding:10px 12px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #e7edf3;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#waterQueuePanelV4 button{min-width:0;width:100%;white-space:normal;margin:0;font:700 13px Arial,sans-serif;min-height:40px;border-radius:8px;border:1px solid #cad5df;background:#fff;color:#273b50;padding:7px;line-height:1.2;cursor:pointer}#waterQueuePanelV4 button:disabled{opacity:.45;cursor:default}#waterQueuePanelV4 .wqdelete{background:#ab352b;color:#fff;border-color:#ab352b}#waterQueuePanelV4 .wqclose{background:#fff;color:#273b50;border-color:#cad5df}#waterQueuePanelV4 .wqempty{padding:18px 0;color:#526375;line-height:1.45}

#waterQueuePanelV4 .wqconfirmoverlay{position:absolute;inset:0;background:#14233799;display:flex;align-items:center;justify-content:center;padding:18px;z-index:2}
#waterQueuePanelV4 .wqconfirmcard{width:100%;max-width:360px;max-height:85dvh;overflow:auto;background:#fff;border-radius:12px;box-shadow:0 8px 28px #14233755}
#waterQueuePanelV4 .wqconfirmtitle{background:#23679d;color:#fff;padding:13px 12px;text-align:center;font-weight:800;font-size:14px}
#waterQueuePanelV4 .wqconfirmbody{padding:16px 14px;line-height:1.45;text-align:center;color:#273b50}
#waterQueuePanelV4 .wqconfirmbody p{margin:0 0 8px}#waterQueuePanelV4 .wqconfirmbody p:last-child{margin:0;font-size:12px;color:#526375}
#waterQueuePanelV4 .wqconfirmfoot{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px;border-top:1px solid #e5ebf0}
`;document.head.appendChild(s);}
  function setMessage(text,kind){const e=$('waterQueueMessageV4');if(!e)return;if(e.textContent!==text)e.textContent=text;e.dataset.kind=kind||'wait';}
  function friendlyStatus(raw){
    const error=statusError(raw);
    if(error){const f=classify(error.error,error.meter);return {text:'Đồng hồ '+error.meter+': '+f.title+'. Xem tại ẢNH CHỜ.',kind:'error'};}
    if(/Lỗi SPEED3|NO_SESSION|AUTH_SESSION_TIMEOUT/i.test(raw)){const f=classify(raw);return {text:f.title+'. '+f.help+' Xem chi tiết tại ẢNH CHỜ.',kind:'error'};}
    if(/Đã xóa/i.test(raw))return {text:raw,kind:'ok'};
    if(/ĐÃ GỬI HẾT|ĐÃ ĐỒNG BỘ/i.test(raw))return {text:'Đã đồng bộ ảnh thành công.',kind:'ok'};
    if(/OFFLINE|mất mạng/i.test(raw))return {text:'Chưa có mạng. Ảnh được lưu an toàn trong Chờ và sẽ tự đồng bộ khi có mạng.',kind:'wait'};
    if(/đang đồng bộ|TURBO|wave|đang gửi/i.test(raw))return {text:'Đang đồng bộ ảnh. Có thể tiếp tục ghi chỉ số.',kind:'wait'};
    if(/tạm dừng|chưa xác nhận/i.test(raw))return {text:'Ảnh chưa được xác nhận đồng bộ. Kiểm tra mạng hoặc bấm Đồng bộ ngay.',kind:'wait'};
    return {text:raw||'Chưa có thông tin đồng bộ.',kind:'wait'};
  }
  function readStatus(){const s=$('syncStatus');if(!s)return;const raw=str(s.textContent);if(raw===lastRaw)return;lastRaw=raw;const error=statusError(raw);if(error&&!failures.has(error.id)){readFailureStore();rememberFailure(error.id,{meter:error.meter},error.error);saveFailureStore();}const f=friendlyStatus(raw);setMessage(f.text,f.kind);}
  function mount(){
    if(!hookInstalled&&!installHooks())return false;
    const status=$('syncStatus');if(!status)return false;
    if($('waterQueueActionsV4'))return true;
    putStyle();const msg=element('div');msg.id='waterQueueMessageV4';msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');status.before(msg);
    const actions=element('div');actions.id='waterQueueActionsV4';const b=button('ẢNH CHỜ','',openPanel);b.id='discardInvalidQrBtn';
    actions.append(b);msg.after(actions);status.style.setProperty('display','none','important');
    statusObserver=new MutationObserver(readStatus);statusObserver.observe(status,{childList:true,characterData:true,subtree:true});readStatus();return true;
  }
  function releasePreviews(){for(const url of previewUrls)try{URL.revokeObjectURL(url);}catch(e){}previewUrls=[];}
  function closePanel(){if(confirmation){confirmation.finish(false);return;}if(deleting)return;if(panel){panel.remove();panel=null;}releasePreviews();selection.clear();visibleRows=[];resume();}
  async function openPanel(){
    if(panel||opening)return;opening=true;
    try{
      activeDb();stopTimer();selection.clear();
      panel=element('div');panel.id='waterQueuePanelV4';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Danh sách ảnh chờ');
      const card=element('div','wqcard'),header=element('div','wqheader');header.append(element('span','','DANH SÁCH ẢNH CHỜ · R8F'));
      const info=element('div','wqinfo');info.id='wqInfoV4';const list=element('div','wqlist');list.id='wqListV4';const footer=element('div','wqfoot');
      const refresh=button('KIỂM TRA ẢNH CHỜ','',()=>checkPending(true));refresh.id='wqCheckV6';
      const selected=button('XÓA ĐÃ CHỌN (0)','wqdelete',()=>deleteRows(false));selected.id='wqSelectedV4';const all=button('XÓA HẾT ẢNH LỖI','wqdelete',()=>deleteRows(true));all.id='wqAllV4';
      const close=button('ĐÓNG','wqclose',closePanel);footer.append(selected,all,refresh,close);card.append(header,info,list,footer);panel.append(card);document.body.append(panel);lastBusy=isSyncing()||isCapturing();await refreshPanel();if(panel)await checkPending(false);
    }catch(e){closePanel();const msg='Không mở được danh sách ảnh chờ: '+str(e.message);setMessage(msg,'error');if(typeof toast==='function')toast(msg,4500);}finally{opening=false;if(!panel)resume();}
  }
  // On opening, verify unclassified rows using the same SPEED3 transport, once.
  // Unknown / network / auth failures never become deletable without a specific rejection.
  async function checkPending(force){
    if(!panel||checkRunning||deleting||confirmation)return;
    if(isSyncing()||isCapturing()){await refreshPanel();return;}
    checkRunning=true;updateButtons();stopTimer();
    try{
      const rows=await getRows();if(!panel)return;
      readFailureStore();
      const needsCheck=rows.some(r=>!issue(r));
      if(navigator.onLine&&rows.length&&(force||needsCheck)&&runPanelSync){
        const info=$('wqInfoV4');if(info)info.textContent='Đang kiểm tra điều kiện đồng bộ. Ảnh hợp lệ có thể được đồng bộ; ảnh bị từ chối sẽ hiện trong danh sách.';
        await runPanelSync();
      }
    }catch(e){if(panel){const info=$('wqInfoV4');if(info)info.textContent='Chưa kiểm tra được: '+str(e.message);}}
    finally{checkRunning=false;if(panel){await refreshPanel();updateButtons();}else resume();}
  }
  function deletionBlocked(){return !!confirmation||deleting||checkRunning||isSyncing()||isCapturing();}
  function updateButtons(){const blocked=deletionBlocked();const a=$('wqSelectedV4'),b=$('wqAllV4');if(a){a.textContent='XÓA ĐÃ CHỌN ('+selection.size+')';a.disabled=blocked||!selection.size;}if(b)b.disabled=blocked||!visibleRows.length;const c=$('wqCheckV6');if(c){c.disabled=blocked||!navigator.onLine;c.textContent=checkRunning?'ĐANG KIỂM TRA…':'KIỂM TRA ẢNH CHỜ';}}
  async function refreshPanel(){
    if(!panel||refreshing||deleting)return;refreshing=true;
    try{
      const rows=await getRows();if(!panel)return;readFailureStore();
      // The queue may contain healthy pending items; do not present them as invalid.
      const ids=new Set(rows.map(r=>str(r.clientId)));for(const id of failures.keys())if(!ids.has(id))failures.delete(id);saveFailureStore();
      visibleRows=rows.filter(isRemovable).sort((a,b)=>str(a.capturedAt).localeCompare(str(b.capturedAt)));
      const allowed=new Set(visibleRows.map(r=>str(r.clientId)));selection=new Set([...selection].filter(id=>allowed.has(id)));
      const others=rows.filter(r=>!isRemovable(r));const retry=others.filter(r=>issue(r)).length;const unknown=others.length-retry;
      $('wqInfoV4').textContent='Chờ: '+rows.length+' · Ảnh lỗi có thể xóa: '+visibleRows.length+' · Giữ lại: '+others.length+(retry?' · Lỗi có thể khắc phục: '+retry:'')+(unknown?' · Chưa xác minh: '+unknown:'')+(checkRunning||isSyncing()||isCapturing()?'. Đang có tác vụ, chưa thể xóa.':'. Chỉ xóa ảnh lỗi đã chọn trên thiết bị này.');
      const list=$('wqListV4');releasePreviews();list.replaceChildren();
      if(!rows.length)list.append(element('div','wqempty','Không còn ảnh trong Chờ.'));
      for(const r of visibleRows){
        const f=issue(r),id=str(r.clientId),row=element('label','wqrow');const check=element('input');check.type='checkbox';check.checked=selection.has(id);check.onchange=()=>{if(check.checked)selection.add(id);else selection.delete(id);updateButtons();};
        const img=element('img');img.alt='Ảnh đồng hồ';if(r.image instanceof Blob&&r.image.size){const u=URL.createObjectURL(r.image);previewUrls.push(u);img.src=u;}
        const body=element('div','wqbody');body.append(element('div','wqmeter',str(r.meter)||'Không có mã đồng hồ'),element('div','wqreason',f.title),element('div','wqsmall',f.help));
        appendDiagnostic(body,r,f);row.append(check,img,body);list.append(row);
      }
      if(others.length){const extra=element('div','wqempty','Ảnh được giữ lại ('+others.length+'): ảnh chưa xác minh hoặc lỗi có thể khắc phục, không thuộc lệnh Xóa hết ảnh lỗi.');list.append(extra);for(const r of others){const f=issue(r),row=element('div','wqrow'),body=element('div','wqbody');body.append(element('div','wqmeter',str(r.meter)||'Không có mã đồng hồ'),element('div','wqreason',f?f.title:'Chưa xác minh'),element('div','wqsmall',f?f.help:'Giữ nguyên ảnh; chưa có thông tin lỗi.'));appendDiagnostic(body,r,f);const img=element('img');img.alt='Ảnh đồng hồ';if(r.image instanceof Blob&&r.image.size){const u=URL.createObjectURL(r.image);previewUrls.push(u);img.src=u;}row.append(img,body);list.append(row);}}
      updateButtons();
    }catch(e){if(panel){$('wqInfoV4').textContent='Không đọc được danh sách: '+str(e.message);visibleRows=[];selection.clear();updateButtons();}}finally{refreshing=false;}
  }
  // Only selected still-invalid rows, in one IndexedDB transaction. Refuse to break replacement chains.
  function deleteAtomic(ids){return new Promise((resolve,reject)=>{
    const d=activeDb(),tx=d.transaction('queue','readwrite'),store=tx.objectStore('queue'),req=store.getAll();let removed=[],allRows=[],block='';
    req.onsuccess=()=>{
      allRows=req.result||[];const byId=new Map(allRows.map(r=>[str(r.clientId),r]));const targets=new Set(ids);
      for(const id of targets){const r=byId.get(id);if(!r||!isRemovable(r)){block='Danh sách đã thay đổi. Vui lòng cập nhật lại.';tx.abort();return;}}
      for(const r of allRows){if(!targets.has(str(r.clientId))&&targets.has(str(r.replaceClientId))){block='Có ảnh thay thế đang chờ sử dụng ảnh đã chọn. Không xóa để tránh mất liên kết.';tx.abort();return;}}
      removed=allRows.filter(r=>targets.has(str(r.clientId)));for(const r of removed)store.delete(r.clientId);
    };
    tx.oncomplete=()=>resolve({removed,allRows});tx.onerror=()=>reject(tx.error||new Error('Không xóa được ảnh.'));tx.onabort=()=>reject(new Error(block||'Giao dịch xóa bị hủy.'));
  });}
  function repairReceipts(removed,allRows){
    const deleted=new Map(removed.map(r=>[str(r.clientId),r]));const remaining=new Map(allRows.filter(r=>!deleted.has(str(r.clientId))).map(r=>[str(r.clientId),r]));
    function predecessor(id){let r=deleted.get(id),seen=new Set();while(r&&str(r.replaceClientId)&&!seen.has(str(r.clientId))){seen.add(str(r.clientId));const prev=str(r.replaceClientId);if(deleted.has(prev)){r=deleted.get(prev);continue;}const p=remaining.get(prev);return {clientId:prev,capturedAt:p?p.capturedAt:r.capturedAt};}return null;}
    function fix(v){return v&&deleted.has(str(v.clientId))?predecessor(str(v.clientId)):undefined;}
    // Do not touch receipts for another project or unselected images.
    try{if(str(localStorage.getItem('water_active_project_v1')).toUpperCase()===project){for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(!k||!k.startsWith('water_capture_v86:'))continue;try{const v=JSON.parse(localStorage.getItem(k)||'null'),p=fix(v);if(p===null)localStorage.removeItem(k);else if(p!==undefined)localStorage.setItem(k,JSON.stringify(p));}catch(e){}}}}catch(e){}
    try{if(typeof captureReceipts!=='undefined'){for(const [k,v] of captureReceipts){const p=fix(v);if(p===null)captureReceipts.delete(k);else if(p!==undefined)captureReceipts.set(k,p);}}}catch(e){}
  }
  // App-native confirmation; no browser confirm. Cancel retains the selection.
  function confirmDelete(count,all){
    if(!panel||confirmation)return Promise.resolve(false);
    const owner=panel, card=owner.querySelector('.wqcard'), previous=document.activeElement;
    return new Promise(resolve=>{
      const overlay=element('div','wqconfirmoverlay');overlay.id='wqConfirmV63';
      const dialog=element('div','wqconfirmcard');dialog.setAttribute('role','alertdialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','wqConfirmTitleV63');dialog.setAttribute('aria-describedby','wqConfirmBodyV63');
      const title=element('div','wqconfirmtitle','XÁC NHẬN XÓA');title.id='wqConfirmTitleV63';
      const body=element('div','wqconfirmbody');body.id='wqConfirmBodyV63';
      body.append(element('p','',all?'Bạn có muốn xóa hết '+count+' ảnh lỗi?':'Bạn có muốn xóa '+count+' ảnh đã chọn?'),element('p','','Chỉ xóa ảnh lỗi trên thiết bị này. Ảnh đã đồng bộ và các ảnh chờ khác được giữ nguyên.'));
      const foot=element('div','wqconfirmfoot');
      const oldInert=card?card.inert:false;
      let settled=false;
      function finish(ok){if(settled)return;settled=true;document.removeEventListener('keydown',onKey,true);overlay.remove();if(card)card.inert=oldInert;confirmation=null;updateButtons();if(!ok&&previous&&previous.isConnected)previous.focus();resolve(ok);}
      const cancel=button('HỦY','wqclose',()=>finish(false));cancel.id='wqConfirmCancelV63';
      const yes=button('XÓA','wqdelete',()=>finish(true));yes.id='wqConfirmYesV63';
      function onKey(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish(false);}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===cancel?yes:cancel).focus();}}
      foot.append(cancel,yes);dialog.append(title,body,foot);overlay.append(dialog);
      confirmation={finish};if(card)card.inert=true;owner.append(overlay);updateButtons();document.addEventListener('keydown',onKey,true);cancel.focus();
    });
  }
  async function deleteRows(all){
    if(!panel||deletionBlocked())return;
    const ids=all?visibleRows.map(r=>str(r.clientId)):[...selection];if(!ids.length)return;
    const owner=panel;
    if(!await confirmDelete(ids.length,all))return;
    if(panel!==owner||deletionBlocked())return;
    deleting=true;updateButtons();stopTimer();
    try{
      const result=await withLock(async()=>{if(isSyncing()||isCapturing())throw new Error('Đang đồng bộ hoặc đang chụp ảnh.');readFailureStore();const out=await deleteAtomic(ids);repairReceipts(out.removed,out.allRows);for(const r of out.removed)failures.delete(str(r.clientId));saveFailureStore();return out;});
      if(!result)throw new Error('Một cửa sổ khác đang đồng bộ dự án này.');
      try{await updatePending();}catch(e){console.warn('[WATER QUEUE] Refresh count failed',e);}
      deleting=false;closePanel();const raw=$('syncStatus');if(raw)raw.textContent='✓ Đã xóa '+result.removed.length+' ảnh lỗi trong Chờ.';setMessage('Đã xóa '+result.removed.length+' ảnh lỗi. Có thể chụp lại bằng QR hiện tại.','ok');
    }catch(e){deleting=false;if(panel){$('wqInfoV4').textContent=str(e.message);updateButtons();}else setMessage(str(e.message),'error');}finally{deleting=false;}
  }
  function labelReviewButtons(){for(const id of ['waterClearPendingBtn','discardInvalidQrBtn']){const b=$(id);if(b&&b.textContent!=='ẢNH CHỜ')b.textContent='ẢNH CHỜ';if(b&&b.getAttribute('aria-label')!=='Xem danh sách ảnh chờ')b.setAttribute('aria-label','Xem danh sách ảnh chờ');}}
  function start(){if(!project)return;readFailureStore();if(!mount()){setTimeout(start,200);return;}labelReviewButtons();setInterval(()=>{labelReviewButtons();if(panel&&!deleting){const busy=checkRunning||isSyncing()||isCapturing();if(lastBusy!==busy){lastBusy=busy;refreshPanel();}updateButtons();}},400);window.addEventListener('storage',e=>{if(e.key===storeKey){readFailureStore();if(panel&&!deleting)refreshPanel();}});}
  // V6.1: the existing three-button row has its own visible button.
  // Route BOTH entry points to the selective panel, before any legacy document listener.
  function handleReviewClick(e){
    const node=e.target&&typeof e.target.closest==='function'&&e.target.closest('#waterClearPendingBtn,#discardInvalidQrBtn');
    if(!node)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    if(!project||!mount()){
      const msg='Chưa sẵn sàng mở danh sách ảnh chờ. Không có ảnh nào bị xóa. Vui lòng thử lại.';
      if(typeof toast==='function')toast(msg,3200);else if(typeof window.alert==='function')window.alert(msg);
      return;
    }
    openPanel();
  }
  window.addEventListener('click',handleReviewClick,true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.WATER_QUEUE_INVALID_QR_BUILD=BUILD;
})();
