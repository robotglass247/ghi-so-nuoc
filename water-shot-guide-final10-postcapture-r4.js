(function(){
  'use strict';

  function el(id){return document.getElementById(id);}

  function cleanGuideText(text){
    return String(text||'').replace(/^\s*[1-4]\.\s*/,'').trim();
  }

  function formatApartmentCode(value){
    const s=String(value||'').trim().toUpperCase();
    if(!s)return '';
    return s.replace(/-N\d+$/i,'');
  }

  function getApartmentCode(){
    try{
      if(typeof liveQR!=='undefined' && liveQR && liveQR.qr && liveQR.qr.meter){
        const code=formatApartmentCode(liveQR.qr.meter);
        if(code)return code;
      }
    }catch(e){}

    const candidates=[
      window.currentCanHo,
      window.currentApartment,
      window.currentApartmentCode,
      window.selectedApartment,
      window.selectedCanHo,
      window.lastApartmentCode,
      window.lastCanHo
    ];
    for(const v of candidates){
      const code=formatApartmentCode(v);
      if(code)return code;
    }
    return '';
  }

  function qrReadyNow(){
    try{
      return !!(
        typeof liveQR!=='undefined' &&
        liveQR &&
        Number(liveQR.hits)>=2 &&
        Number(liveQR.at)>0 &&
        (Date.now()-Number(liveQR.at))<950
      );
    }catch(e){return false;}
  }

  function currentMeter(){
    try{return formatApartmentCode(liveQR&&liveQR.qr&&liveQR.qr.meter);}catch(e){return '';}
  }

  function install(){
    const statusBox=document.querySelector('.camera .status');
    const statusMain=el('statusMain');
    const statusSub=el('statusSub');
    const shotBtn=el('shotBtn');
    const startBtn=el('startBtn');
    const video=el('video');
    const keepPhotoBtn=el('keepPhotoBtn');
    const replacePhotoBtn=el('replacePhotoBtn');
    const duplicateDetail=el('duplicateDetail');
    const duplicateModal=el('duplicateModal');
    if(!statusMain||!statusSub||!shotBtn)return;

    let offlineNoticeShown=false;
    let offlineNoticeUntil=0;
    let offlineNoticeTimer=null;
    let readyWatchTimer=null;
    let hasHandledMeter=false;
    let lastHandledMeter='';
    // Full meter identity for warning only; do not conflate two meters in one apartment.
    let lastHandledExactMeter='';
    let lastEvidenceText='';

    // FINAL10: chỉ hỏi sau khi nhân viên đã bấm CHỤP và lõi phát hiện ảnh trùng.
    let adjacentPromptOpen=false;
    let adjacentPromptMeter='';
    let suppressSameMeter='';
    let readyNextAfterNo=false;

    if(replacePhotoBtn)replacePhotoBtn.textContent='THAY THẾ ẢNH CŨ';

    const style=document.createElement('style');
    style.textContent=`
      .camera .status{display:none !important;}
      #startBtn{display:none !important;}
      .camera .guide{
        position:absolute !important;
        left:50% !important;
        top:50% !important;
        transform:translate(-50%,-50%) !important;
        width:min(84vw,460px) !important;
        height:auto !important;
        aspect-ratio:4 / 3 !important;
        border:2px solid rgba(255,255,255,.90) !important;
        border-radius:18px !important;
        box-sizing:border-box !important;
        pointer-events:none !important;
      }
      #shotBtn{
        min-height:82px !important;
        padding:10px 12px !important;
        display:none;
        flex-direction:column !important;
        align-items:center !important;
        justify-content:center !important;
        gap:4px !important;
        line-height:1.15 !important;
        text-align:center !important;
      }
      #shotBtn .waterShotTitle{
        display:block;
        font-size:clamp(16px,4.6vw,20px);
        font-weight:800;
        line-height:1.1;
        white-space:nowrap;
        letter-spacing:-0.2px;
      }
      #shotBtn .waterShotSub{
        display:block;
        margin-top:2px;
        font-size:12px;
        font-weight:600;
        line-height:1.22;
        color:#555;
      }
      /* WARN06: yellow only when the selected OLD/NEW shutter is ready, like normal capture. */
      #shotBtn.waterReplacementCaptureMode[data-water-replacement-mode]:not(.waterSameMeterWarning):not(:disabled){
        background:#ffd36b!important;
        border:2px solid #e58a00!important;
        color:#6f2c00!important;
        box-shadow:none!important;
      }
      #shotBtn.waterReplacementCaptureMode[data-water-replacement-mode]:not(.waterSameMeterWarning):not(:disabled) .waterShotTitle,
      #shotBtn.waterReplacementCaptureMode[data-water-replacement-mode]:not(.waterSameMeterWarning):not(:disabled) .waterShotSub{
        color:#6f2c00!important;
      }
      #waterSameMeterNotice{
        position:absolute;
        left:50%;
        top:50%;
        transform:translate(-50%,-50%);
        z-index:12;
        width:max-content;
        max-width:calc(100% - 28px);
        box-sizing:border-box;
        padding:12px 14px;
        border:1px solid #e58a00;
        border-radius:12px;
        background:rgba(255,211,107,.92);
        color:#6f2c00;
        text-align:center;
        pointer-events:none!important;
        box-shadow:0 3px 12px rgba(0,0,0,.25);
      }
      #waterSameMeterNotice[hidden]{display:none!important;}
      #waterSameMeterNotice strong{
        display:block;
        font-size:clamp(12px,3.6vw,16px);
        line-height:1.25;
        font-weight:800;
        white-space:normal;
      }
      #waterSameMeterNotice span{
        display:block;
        font-size:clamp(12px,3.3vw,14px);
        margin-top:5px;
        line-height:1.25;
      }
      #adjacentSaveModal{
        display:none;
        position:fixed;
        inset:0;
        z-index:140;
        background:rgba(0,0,0,.66);
        align-items:center;
        justify-content:center;
        padding:14px;
      }
      #adjacentSaveModal .waterAdjacentCard{
        width:min(94vw,440px);
        background:#fff;
        border-radius:17px;
        padding:20px 14px 16px;
        text-align:center;
        box-shadow:0 12px 34px rgba(0,0,0,.34);
      }
      #adjacentSaveModal .waterAdjacentTitle{
        font-size:clamp(18px,5vw,21px);
        font-weight:900;
        line-height:1.15;
        white-space:nowrap;
        letter-spacing:-0.2px;
      }
      #adjacentSaveModal .waterAdjacentQuestion{
        margin:12px 0 16px;
        font-size:clamp(12px,3.7vw,16px);
        font-weight:700;
        line-height:1.2;
        color:#333;
        white-space:nowrap;
        letter-spacing:-.12px;
      }
      #adjacentSaveModal .waterAdjacentActions{
        display:flex;
        gap:10px;
      }
      #adjacentSaveModal .waterAdjacentActions button{
        flex:1;
        width:auto;
        margin:0;
        padding:13px 8px;
        font-size:18px;
        font-weight:900;
        border:1px solid #bbb;
        border-radius:12px;
        background:#fff;
      }
    `;
    document.head.appendChild(style);

    // Non-modal overlay: warning only; never captures pointer events or blocks CHỤP.
    const sameMeterNotice=document.createElement('div');
    sameMeterNotice.id='waterSameMeterNotice';
    sameMeterNotice.hidden=true;
    sameMeterNotice.setAttribute('role','status');
    sameMeterNotice.setAttribute('aria-live','polite');
    sameMeterNotice.innerHTML='<strong>ĐỒNG HỒ NÀY VỪA CHỤP XONG.</strong><span>Bạn chọn đồng hồ khác để chụp</span>';
    const cameraBox=video&&video.closest('.camera');
    if(cameraBox)cameraBox.appendChild(sameMeterNotice);

    const adjacentModal=document.createElement('div');
    adjacentModal.id='adjacentSaveModal';
    adjacentModal.setAttribute('role','dialog');
    adjacentModal.setAttribute('aria-modal','true');
    adjacentModal.innerHTML=`
      <div class="waterAdjacentCard">
        <div class="waterAdjacentTitle">ĐỒNG HỒ NÀY VỪA CHỤP XONG</div>
        <div class="waterAdjacentQuestion">Bạn có muốn lưu thay thế không?</div>
        <div class="waterAdjacentActions">
          <button type="button" id="adjacentSaveYes">CÓ</button>
          <button type="button" id="adjacentSaveNo">KHÔNG</button>
        </div>
      </div>`;
    document.body.appendChild(adjacentModal);
    const adjacentYes=el('adjacentSaveYes');
    const adjacentNo=el('adjacentSaveNo');

    function ensureButtonLayout(){
      let title=shotBtn.querySelector('.waterShotTitle');
      let sub=shotBtn.querySelector('.waterShotSub');
      if(!title||!sub){
        shotBtn.textContent='';
        title=document.createElement('span');
        title.className='waterShotTitle';
        sub=document.createElement('span');
        sub.className='waterShotSub';
        shotBtn.appendChild(title);
        shotBtn.appendChild(sub);
      }
      return {title,sub};
    }

    function closeAdjacentModal(){
      adjacentPromptOpen=false;
      adjacentModal.style.display='none';
    }

    function showAdjacentModal(meter){
      const m=formatApartmentCode(meter);
      if(!m||adjacentPromptOpen)return;
      adjacentPromptMeter=m;
      adjacentPromptOpen=true;

      // askDuplicate() của lõi đã mở hộp trùng ảnh và gắn onclick cho 2 nút.
      // Chỉ ẩn hộp gốc, giữ Promise của lõi đang chờ quyết định.
      if(duplicateModal)duplicateModal.style.display='none';
      adjacentModal.style.display='flex';
      shotBtn.disabled=true;
    }

    function markHandled(meter,fromSavedPhoto){
      const m=formatApartmentCode(meter);
      if(!m)return;
      hasHandledMeter=true;
      lastHandledMeter=m;

      if(fromSavedPhoto){
        suppressSameMeter='';
        readyNextAfterNo=false;
        adjacentPromptMeter='';
        closeAdjacentModal();
      }
    }

    function readSavedEvidence(){
      const evidence=el('captureEvidence');
      if(!evidence)return;
      const txt=String(evidence.textContent||'').trim();
      if(!txt||txt===lastEvidenceText)return;
      lastEvidenceText=txt;
      const m=txt.match(/(?:ẢNH MỚI|CHỤP THAY THẾ)\s*·\s*([^·]+?)\s*·\s*Mã gửi:/i);
      if(m&&m[1]){
        lastHandledExactMeter=String(m[1]).trim().toUpperCase();
        markHandled(m[1],true);
      }
    }

    function duplicateMeter(){
      if(!duplicateDetail)return '';
      const txt=String(duplicateDetail.textContent||'').trim();
      const m=txt.match(/^\s*([^\s]+)\s+đã có ảnh/i);
      return m&&m[1]?formatApartmentCode(m[1]):'';
    }

    function duplicateIsOpen(){
      if(!duplicateModal)return false;
      return duplicateModal.style.display==='flex';
    }

    function maybeInterceptAdjacentDuplicate(){
      if(adjacentPromptOpen || !duplicateIsOpen() || !hasHandledMeter || !lastHandledMeter)return;
      const meter=duplicateMeter()||currentMeter();
      if(!meter || meter!==lastHandledMeter)return;
      try{if(typeof waterF24CaptureEnabled==='function'&&waterF24CaptureEnabled()){
        const match=String(duplicateDetail&&duplicateDetail.textContent||'').match(/^\s*([^\s]+)\s+đã có ảnh/i);
        if(!match||match[1].toUpperCase()!==lastHandledExactMeter)return;
      }}catch(e){return;}

      // Đây đúng là ảnh vừa bấm chụp lại của đồng hồ liền kề.
      showAdjacentModal(meter);
    }

    if(keepPhotoBtn){
      keepPhotoBtn.addEventListener('click',function(){
        let meter=duplicateMeter()||currentMeter();
        meter=formatApartmentCode(meter);
        if(meter){
          const exact=String(duplicateDetail&&duplicateDetail.textContent||'').match(/^\s*([^\s]+)\s+đã có ảnh/i);
          if(exact&&exact[1])lastHandledExactMeter=exact[1].trim().toUpperCase();
          markHandled(meter,false);
          suppressSameMeter=meter;
          readyNextAfterNo=true;
        }
      },true);
    }

    adjacentYes.addEventListener('click',function(){
      const meter=formatApartmentCode(adjacentPromptMeter||duplicateMeter()||lastHandledMeter);
      closeAdjacentModal();
      if(!meter || !replacePhotoBtn)return;

      // CÓ = tự động chọn THAY THẾ ẢNH CŨ trên Promise askDuplicate()
      // và tiếp tục lưu chính ảnh vừa chụp, không bắt nhân viên bấm thêm.
      suppressSameMeter='';
      readyNextAfterNo=false;
      adjacentPromptMeter='';
      setTimeout(function(){
        try{replacePhotoBtn.click();}catch(e){}
      },0);
    });

    adjacentNo.addEventListener('click',function(){
      const meter=formatApartmentCode(adjacentPromptMeter||duplicateMeter()||lastHandledMeter);
      closeAdjacentModal();

      if(meter){
        suppressSameMeter=meter;
        readyNextAfterNo=true;
      }
      adjacentPromptMeter='';

      // KHÔNG = tự động chọn GIỮ ẢNH CŨ trên Promise askDuplicate().
      // Lõi sẽ reset QR; lớp hiển thị chuyển sang đồng hồ tiếp theo.
      if(keepPhotoBtn){
        setTimeout(function(){
          try{keepPhotoBtn.click();}catch(e){}
          setTimeout(mirror,0);
        },0);
      }else{
        try{if(typeof resetLiveQR==='function')resetLiveQR();}catch(e){}
        try{if(typeof scheduleLiveScan==='function')scheduleLiveScan(120);}catch(e){}
        try{
          if(typeof setStatus==='function')setStatus(
            'SẴN SÀNG CHỤP ĐỒNG HỒ TIẾP THEO',
            'Đưa đồng hồ + QR tiếp theo vào khung.'
          );
        }catch(e){}
        mirror();
      }
    });

    function clearNoSuppressionWhenDifferentMeter(){
      if(!suppressSameMeter || !qrReadyNow())return;
      const meter=currentMeter();
      if(meter && meter!==suppressSameMeter){
        suppressSameMeter='';
        readyNextAfterNo=false;
      }
    }

    function selectedReplacementMode(){
      const v13=window.WaterReplacementV13;
      const mode=v13&&v13.ready()?v13.state().mode:'';
      return mode==='OLD'||mode==='NEW'?mode:'';
    }

    function updateReplacementColor(selected){
      const ready=!!((selected==='OLD'||selected==='NEW') && qrReadyNow() && cameraReady() && !shotBtn.disabled && !captureBusy());
      shotBtn.classList.toggle('waterReplacementCaptureMode',ready);
      if(ready)shotBtn.setAttribute('data-water-replacement-mode',selected);
      else shotBtn.removeAttribute('data-water-replacement-mode');
    }

    function state(){
      const selected=selectedReplacementMode();
      if(selected)return {title:selected==='OLD'?'CHỤP ĐỒNG HỒ CŨ':'CHỤP ĐỒNG HỒ MỚI',sub:qrReadyNow()?'Đã nhận rõ đồng hồ + QR. Bấm để chụp.':'Đưa đồng hồ + QR vào khung.'};
      const main=String(statusMain.textContent||'').trim();

      if(qrReadyNow()){
        const apt=getApartmentCode();
        // Cảnh báo nằm giữa camera; nút CHỤP luôn giữ trạng thái sẵn sàng.
        // Hỏi lưu thay thế sau khi lõi phát hiện trùng như trước.
        return {
          title:'BẤM ĐỂ CHỤP',
          sub:(apt ? apt+': ' : '')+'Đã nhận rõ, Bấm để chụp'
        };
      }

      const readyState=(
        main==='ĐÃ GIỮ ẢNH CŨ' ||
        main==='SẴN SÀNG CHỤP' ||
        main==='SẴN SÀNG ĐỒNG HỒ TIẾP THEO' ||
        main==='SẴN SÀNG CHỤP ĐỒNG HỒ' ||
        main==='SẴN SÀNG CHỤP ẢNH TIẾP THEO' ||
        main==='SẴN SÀNG CHỤP ĐỒNG HỒ TIẾP THEO' ||
        main==='NHẤN ĐỂ CHỤP' ||
        main==='ĐANG KẾT NỐI CAMERA' ||
        main==='ĐANG HIỂN THỊ CAMERA' ||
        main==='BẤM HIỂN THỊ CAMERA'
      );

      if(readyState){
        if(readyNextAfterNo){
          return {
            title:'SẴN SÀNG CHỤP ĐỒNG HỒ TIẾP THEO',
            sub:'Đưa đồng hồ + QR tiếp theo vào khung.'
          };
        }
        if(hasHandledMeter){
          return {
            title:'SẴN SÀNG CHỤP ẢNH TIẾP THEO',
            sub:'Đưa đồng hồ + QR tiếp theo vào khung.'
          };
        }
        return {
          title:'SẴN SÀNG CHỤP ĐỒNG HỒ',
          sub:'Đưa đồng hồ + QR vào khung.'
        };
      }

      return {
        title:main||(hasHandledMeter?'SẴN SÀNG CHỤP ẢNH TIẾP THEO':'SẴN SÀNG CHỤP ĐỒNG HỒ'),
        sub:cleanGuideText(statusSub.textContent)
      };
    }

    function shotButtonVisible(){
      return getComputedStyle(shotBtn).display!=='none';
    }

    function isOfflineNow(){
      if(window.WATER_REAL_ONLINE===false)return true;
      if(window.WATER_REAL_ONLINE===true)return false;
      return !navigator.onLine;
    }

    function beginOfflineNoticeIfNeeded(){
      if(!isOfflineNow()||offlineNoticeShown||!shotButtonVisible())return;
      offlineNoticeShown=true;
      offlineNoticeUntil=Date.now()+1800;
      clearTimeout(offlineNoticeTimer);
      offlineNoticeTimer=setTimeout(mirror,1850);
    }

    function cameraReady(){
      try{
        return !!(
          video && video.videoWidth>0 && video.videoHeight>0 &&
          typeof stream!=='undefined' && stream &&
          stream.getVideoTracks().some(track=>track.readyState==='live')
        );
      }catch(e){return false;}
    }

    function captureBusy(){
      try{return typeof shotRunning!=='undefined'&&shotRunning;}catch(e){return false;}
    }

    function applyShotLock(){
      const v13=window.WaterReplacementV13;
      if(v13&&v13.blockCapture()){shotBtn.disabled=true;return;}
      if(adjacentPromptOpen || duplicateIsOpen()){
        shotBtn.disabled=true;
        return;
      }
      if(captureBusy()){
        shotBtn.disabled=true;
        return;
      }
      if(cameraReady())shotBtn.disabled=false;
    }

    function updateSameMeterNotice(){
      let exact='';
      try{exact=String(liveQR&&liveQR.qr&&liveQR.qr.meter||'').trim().toUpperCase();}catch(e){}
      const v13=window.WaterReplacementV13;
      const replacementActive=!!(v13&&(v13.state().mode||v13.state().open));
      let recent=exact===lastHandledExactMeter;
      try{if(typeof waterF24CaptureEnabled==='function'&&waterF24CaptureEnabled())recent=!!(exact&&readCaptureReceipt(exact,new Date()));}catch(e){recent=false;}
      const show=!!(!replacementActive && exact && recent && qrReadyNow() && cameraReady() &&
        !captureBusy() && !adjacentPromptOpen && !duplicateIsOpen() && shotButtonVisible());
      if(sameMeterNotice.hidden===show)sameMeterNotice.hidden=!show;
      // Never pass warning state to the shutter styling/lock.
      shotBtn.classList.remove('waterSameMeterWarning');
    }

    function mirror(){
      readSavedEvidence();
      maybeInterceptAdjacentDuplicate();
      clearNoSuppressionWhenDifferentMeter();
      beginOfflineNoticeIfNeeded();
      updateSameMeterNotice();

      const selected=selectedReplacementMode();
      const parts=ensureButtonLayout();
      if(!selected && offlineNoticeUntil>Date.now()){
        parts.title.textContent='✓ ĐÃ SẴN SÀNG LÀM VIỆC OFFLINE';
        parts.sub.textContent='Ảnh sẽ được lưu trên thiết bị và đồng bộ khi có mạng.';
        applyShotLock();
        updateReplacementColor(selected);
        return;
      }

      const s=state();
      parts.title.textContent=s.title;
      parts.sub.textContent=s.sub;
      applyShotLock();
      updateReplacementColor(selected);
    }

    function hasStaff(){
      try{return typeof getStaffCode==='function' && !!getStaffCode();}catch(e){return false;}
    }

    function watchCameraReady(){
      clearInterval(readyWatchTimer);
      readyWatchTimer=setInterval(function(){
        if(cameraReady()){
          clearInterval(readyWatchTimer);
          readyWatchTimer=null;
          applyShotLock();
          mirror();
        }
      },60);
    }

    function autoStartCamera(){
      if(cameraReady()){
        applyShotLock();
        return;
      }
      if(!hasStaff()){
        try{if(typeof openStaff==='function')openStaff();}catch(e){}
        return;
      }
      try{
        if(typeof cameraStarting!=='undefined' && cameraStarting)return;
      }catch(e){}
      if(typeof startCamera!=='function')return;

      shotBtn.disabled=true;
      watchCameraReady();
      Promise.resolve(startCamera()).catch(function(){});
    }

    mirror();

    if(window.MutationObserver){
      const obs=new MutationObserver(mirror);
      obs.observe(statusMain,{childList:true,characterData:true,subtree:true});
      obs.observe(statusSub,{childList:true,characterData:true,subtree:true});

      const displayObserver=new MutationObserver(function(){
        if(shotBtn.style.display==='block')shotBtn.style.display='flex';
        mirror();
      });
      displayObserver.observe(shotBtn,{attributes:true,attributeFilter:['style']});

      const evidence=el('captureEvidence');
      if(evidence){
        const evidenceObserver=new MutationObserver(mirror);
        evidenceObserver.observe(evidence,{childList:true,characterData:true,subtree:true});
      }

      if(duplicateModal){
        const duplicateObserver=new MutationObserver(function(){
          maybeInterceptAdjacentDuplicate();
        });
        duplicateObserver.observe(duplicateModal,{attributes:true,attributeFilter:['style']});
      }
    }

    setInterval(mirror,180);

    if(startBtn)startBtn.style.display='none';
    shotBtn.style.display='flex';
    shotBtn.disabled=true;
    mirror();
    setTimeout(autoStartCamera,0);

    const baseSaveStaff=window.saveStaff;
    if(typeof baseSaveStaff==='function'){
      const saveStaffAutoCamera=function(){
        const result=baseSaveStaff.apply(this,arguments);
        setTimeout(function(){if(hasStaff())autoStartCamera();},0);
        return result;
      };
      window.saveStaff=saveStaffAutoCamera;
      try{saveStaff=saveStaffAutoCamera;}catch(e){}
    }

    if(statusBox)statusBox.setAttribute('aria-hidden','true');
    window.WATER_POSTCAPTURE_CONFIRM_BUILD='879-final10-postcapture-r4-warn06-v13';
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
})();