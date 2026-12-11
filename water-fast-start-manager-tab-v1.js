(function(){
'use strict';
const BUILD='water-manager-tab-v3-consumption-direct-v8';

function installMainTabFont(){
  if(window.WATER_MAIN_TAB_FONT_INSTALLED)return;
  window.WATER_MAIN_TAB_FONT_INSTALLED=true;

  const style=document.createElement('style');
  style.id='waterMainTabFontStyle';
  style.textContent=`
    .waterUnifiedMainTabFont{
      font-family:"Segoe UI",Tahoma,Arial,sans-serif!important;
      font-weight:700!important;
      font-style:normal!important;
      letter-spacing:0!important;
      text-shadow:none!important;
      font-kerning:normal!important;
      text-rendering:auto!important;
    }
  `;
  document.head.appendChild(style);

  function label(node){
    return String(node&&node.textContent||'')
      .replace(/\s+/g,' ')
      .trim()
      .toUpperCase();
  }

  function apply(){
    document.querySelectorAll('button,[role="tab"]').forEach(function(node){
      const t=label(node);
      if(t==='DỰ ÁN'||t==='CHỤP SỐ'||t==='QUẢN LÝ'){
        node.classList.add('waterUnifiedMainTabFont');
      }
    });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',apply,{once:true});
  }else{
    apply();
  }

  const root=document.documentElement;
  if(root){
    const obs=new MutationObserver(apply);
    obs.observe(root,{subtree:true,childList:true});
  }

  [50,150,400,900,1800].forEach(function(ms){setTimeout(apply,ms);});
}

installMainTabFont();

function installAuthFontAndProjectName(){
  if(window.WATER_AUTH_FONT_PROJECT_NAME_INSTALLED)return;
  window.WATER_AUTH_FONT_PROJECT_NAME_INSTALLED=true;

  const style=document.createElement('style');
  style.id='waterAuthUnifiedFontStyle';
  style.textContent=`
    #waterAuthGate,
    #waterAuthGate *{
      font-family:"Segoe UI",Tahoma,Arial,sans-serif!important;
      font-style:normal!important;
      letter-spacing:0!important;
      text-shadow:none!important;
      font-kerning:normal!important;
      text-rendering:auto!important;
    }
    #waterAuthGate .wa-brand-title{
      font-weight:700!important;
    }
    #waterAuthGate .wa-tab,
    #waterAuthGate label,
    #waterAuthGate .wa-main{
      font-weight:700!important;
    }
    #waterAuthGate .wa-sub{
      font-weight:500!important;
    }
  `;
  document.head.appendChild(style);

  let projectName='';

  function txt(v){return String(v==null?'':v).replace(/\s+/g,' ').trim();}
  function pid(){
    try{return txt(window.WATER_PROJECT_ID||new URLSearchParams(location.search).get('project')).toUpperCase();}
    catch(e){return txt(window.WATER_PROJECT_ID).toUpperCase();}
  }
  function cacheKey(){return 'water_auth_project_name_v1_'+pid();}

  function projectNameFromRaw(raw){
    if(raw&&typeof raw==='object'){
      const direct=txt(raw.name||raw.projectName||raw.tenDuAn||raw.ten_du_an);
      if(direct)return direct;
      raw=raw.project||raw.raw||'';
    }

    const s=txt(raw);
    if(!s)return '';

    let m=s.match(/(?:^|·)\s*Dự\s*án\s*:\s*([^·]+)/i);
    if(m&&txt(m[1]))return txt(m[1]);

    m=s.match(/(?:^|·)\s*Tên\s*dự\s*án\s*:\s*([^·]+)/i);
    if(m&&txt(m[1]))return txt(m[1]);

    if(s.indexOf('·')<0 && s.length<=120)return s;
    return '';
  }

  function saveProjectName(name){
    name=txt(name);
    if(!name)return;
    projectName=name;
    try{localStorage.setItem(cacheKey(),name);}catch(e){}
    updateProjectLabel();
    [50,150,400,900].forEach(function(ms){setTimeout(updateProjectLabel,ms);});
  }

  function updateProjectLabel(){
    if(!projectName)return;
    const gate=document.getElementById('waterAuthGate');
    if(!gate)return;
    const sub=gate.querySelector('.wa-sub');
    if(!sub)return;

    const current=txt(sub.textContent);
    const wanted='Dự án: '+projectName;
    if(current===wanted)return;

    sub.textContent='';
    sub.appendChild(document.createTextNode('Dự án: '));
    const b=document.createElement('b');
    b.textContent=projectName;
    sub.appendChild(b);
  }

  window.addEventListener('message',function(ev){
    const d=ev&&ev.data;
    if(!d||typeof d!=='object')return;

    if(d.type==='WATER_AUTH_STAFF_RESULT'){
      const authName=txt(d.projectName);
      if(authName){
        saveProjectName(authName);
        return;
      }
    }

    if(d.type==='WATER_UI_STATE'){
      const name=projectNameFromRaw(d.project);
      if(name)saveProjectName(name);
    }
  });

  try{
    const authCached=txt(localStorage.getItem(cacheKey()));
    if(authCached)projectName=authCached;
    if(!projectName){
      const cached=txt(localStorage.getItem('water_project_info_sheet_v2'));
      const name=projectNameFromRaw(cached);
      if(name)projectName=name;
    }
  }catch(e){}

  function startObserve(){
    const root=document.documentElement;
    if(!root)return;
    const obs=new MutationObserver(function(){
      if(projectName)updateProjectLabel();
    });
    obs.observe(root,{subtree:true,childList:true});
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',function(){
      startObserve();
      updateProjectLabel();
    },{once:true});
  }else{
    startObserve();
    updateProjectLabel();
  }
}

installAuthFontAndProjectName();

function installCaptureUnifiedFont(){
  if(window.WATER_CAPTURE_UNIFIED_FONT_INSTALLED)return;
  window.WATER_CAPTURE_UNIFIED_FONT_INSTALLED=true;

  const style=document.createElement('style');
  style.id='waterCaptureUnifiedFontStyle';
  style.textContent=`
    #statusMain,
    #statusSub,
    #syncStatus,
    #appFooter,
    .waterCaptureUnifiedFont{
      font-family:"Segoe UI",Tahoma,Arial,sans-serif!important;
      font-style:normal!important;
      letter-spacing:0!important;
      font-kerning:normal!important;
      text-rendering:auto!important;
    }
    .waterCaptureUnifiedFont{
      text-shadow:none!important;
    }
  `;
  document.head.appendChild(style);

  function text(node){
    return String(node&&node.textContent||'')
      .replace(/\s+/g,' ')
      .trim()
      .toUpperCase();
  }

  function isCaptureLabel(t){
    return t==='SẴN SÀNG CHỤP ĐỒNG HỒ' ||
      t==='ĐƯA ĐỒNG HỒ + QR VÀO KHUNG.' ||
      t==='ĐƯA ĐỒNG HỒ + QR VÀO KHUNG' ||
      t==='ĐỒNG BỘ NGAY' ||
      t==='ĐĂNG XUẤT';
  }

  function apply(){
    document.querySelectorAll('button,h1,h2,h3,h4,p,div,span').forEach(function(node){
      if(node.id==='waterAuthGate'||node.closest&&node.closest('#waterAuthGate'))return;
      const t=text(node);
      if(isCaptureLabel(t))node.classList.add('waterCaptureUnifiedFont');
    });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',apply,{once:true});
  }else{
    apply();
  }

  const root=document.documentElement;
  if(root){
    let queued=false;
    const obs=new MutationObserver(function(){
      if(queued)return;
      queued=true;
      requestAnimationFrame(function(){queued=false;apply();});
    });
    obs.observe(root,{subtree:true,childList:true,characterData:true});
  }

  [50,150,400,900,1800].forEach(function(ms){setTimeout(apply,ms);});
}

installCaptureUnifiedFont();

function load(src,done){
  const s=document.createElement('script');
  s.src=src;
  s.async=false;
  if(done)s.onload=done;
  document.head.appendChild(s);
}
const stamp='faststart-20261211-v1';
load('./water-manager-bql-message-relay-v1.js?v=20261210-consumption1&bridge='+stamp,function(){
  load('./water-fast-start-manager-embed-v1.js?v=1&bridge='+stamp);
});
window.WATER_MANAGER_TAB_V3_BUILD=BUILD;
})();