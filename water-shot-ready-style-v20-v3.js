
(function(){
  'use strict';

  const BUILD='water-shot-ready-style-v20-v3';
  if(document.getElementById('waterShotReadyStyle'))return;

  const style=document.createElement('style');
  style.id='waterShotReadyStyle';

  style.textContent=`
    /* Giữ nguyên giao diện mặc định */
    #shotBtn:not(.waterSameMeterWarning){
      background:#eaf4ff!important;
      border:1px solid #c6d4e3!important;
      border-radius:13px!important;
      color:#111827!important;
      box-shadow:none!important;
    }

    #shotBtn:not(.waterSameMeterWarning) .waterShotTitle{
      color:#111827!important;
    }

    #shotBtn:not(.waterSameMeterWarning) .waterShotSub{
      color:#4b5563!important;
    }

    #shotBtn:not(.waterSameMeterWarning):disabled{
      opacity:1!important;
      background:#eef6ff!important;
      border-color:#d0dce8!important;
    }

    /* Xanh lá khi đã nhận mã và có thể chụp */
    #shotBtn.waterQrReadyGreen:not(.waterSameMeterWarning):not(:disabled){
      background:#39b54a!important;
      border-color:#2f9a3f!important;
      color:#102d15!important;
    }

    #shotBtn.waterQrReadyGreen:not(.waterSameMeterWarning):not(:disabled) .waterShotTitle,
    #shotBtn.waterQrReadyGreen:not(.waterSameMeterWarning):not(:disabled) .waterShotSub{
      color:#102d15!important;
    }
  `;

  document.head.appendChild(style);

  /* Chỉ nhận biết trạng thái giao diện hiện có */
  function updateReadyColor(){

    const btn=document.getElementById('shotBtn');

    if(!btn)return;

    const title=btn.querySelector('.waterShotTitle');

    const text=String(
      title ? title.textContent : ''
    ).trim().toUpperCase();

    const ready=(
      text==='BẤM ĐỂ CHỤP' &&
      !btn.disabled &&
      !btn.classList.contains('waterSameMeterWarning')
    );

    btn.classList.toggle(
      'waterQrReadyGreen',
      ready
    );
  }

  function bindReadyColor(){

    const btn=document.getElementById('shotBtn');

    if(!btn)return false;

    const observer=new MutationObserver(
      updateReadyColor
    );

    observer.observe(btn,{
      subtree:true,
      childList:true,
      characterData:true,
      attributes:true,
      attributeFilter:['disabled']
    });

    updateReadyColor();

    return true;
  }

  function initReadyColor(){

    if(bindReadyColor())return;

    const observer=new MutationObserver(function(){

      if(bindReadyColor()){
        observer.disconnect();
      }

    });

    observer.observe(document.documentElement,{
      childList:true,
      subtree:true
    });
  }

  if(document.readyState==='loading'){

    document.addEventListener(
      'DOMContentLoaded',
      initReadyColor,
      {once:true}
    );

  }else{

    initReadyColor();

  }

  window.WATER_SHOT_READY_STYLE_BUILD=BUILD;

})();


/* Giữ nguyên bố cục ba nút; module V6.1 xử lý nút xóa ảnh chờ. */

(function(){
  'use strict';

  function loadOnce(id,src){

    if(document.getElementById(id))return;

    const s=document.createElement('script');

    s.id=id;
    s.src=src;
    s.async=false;

    document.head.appendChild(s);
  }

  // V20: chỉ giữ module bố cục; không nạp bộ xóa toàn bộ cũ.

  loadOnce(
    'waterClearPendingActionRowRuntime',
    './water-clear-pending-action-row-v1.js?v=1'
  );

})();
