(function(){
'use strict';

const BUILD='water-manager-embed-pass-v16-r10a2-shared-progress';
const qs=new URLSearchParams(location.search);
const PROJECT=String(qs.get('project')||qs.get('projectId')||window.WATER_PROJECT_ID||'').trim().toUpperCase();
const APP_KEY='water_auth_v3_'+PROJECT;
const BQL_KEY='water_bql_auth_v20_'+PROJECT;
const MANAGER_URL='./quan-ly-app-v20-stats-v5.html?project='+encodeURIComponent(PROJECT)+'&from=app&embed=1&v=speed-r10a2-20261216';
const CHANGE_DEBOUNCE_MS=1000;
let loaded=false;
let applying=false;
let progressTimer=0;
let refreshTimer=0;
let lastProgressSignature='';
let pendingRefresh='';

function txt(v){return String(v==null?'':v).trim();}
function canonPeriod(v){
  const m=txt(v).match(/^(\d{1,2})\/(\d{4})$/);
  return m?String(Number(m[1])).padStart(2,'0')+'/'+m[2]:'';
}
function readSession(){
  try{
    const d=JSON.parse(sessionStorage.getItem(APP_KEY)||'null');
    return d&&d.sessionToken&&d.staff?d:null;
  }catch(e){return null;}
}
function isManager(staff){
  const r=txt(staff&&(staff.quyen||staff.role||staff.phanQuyen||staff.permission))
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  return ['quan ly','bql','admin','quan tri','administrator'].indexOf(r)>=0;
}
function byId(id){return document.getElementById(id);}
function managerIsActive(){
  if(document.visibilityState==='hidden')return false;
  const tab=byId('waterTabManage');
  const panel=byId('waterManagePanel');
  return !!((tab&&tab.classList.contains('active'))||(panel&&panel.classList.contains('active')));
}

function appProgressSnapshot(){
  const totalEl=byId('progressTotal');
  const doneEl=byId('progressDone');
  const leftEl=byId('progressLeft');
  if(!totalEl||!doneEl||!leftEl)return null;

  function readNumber(el){
    const raw=txt(el&&el.textContent);
    if(!/^\d+(?:[., ]\d{3})*$/.test(raw))return NaN;
    const n=Number(raw.replace(/[., ]/g,''));
    return Number.isSafeInteger(n)&&n>=0?n:NaN;
  }

  const total=readNumber(totalEl);
  const captured=readNumber(doneEl);
  const remaining=readNumber(leftEl);
  if(!Number.isFinite(total)||!Number.isFinite(captured)||!Number.isFinite(remaining))return null;

  const periodEl=byId('progressPeriod'),p=canonPeriod(periodEl&&periodEl.textContent);
  if(!PROJECT||!readSession()||!/^\d{2}\/\d{4}$/.test(p)||Number(p.slice(0,2))<1||Number(p.slice(0,2))>12||captured+remaining!==total)return null;
  return {project:PROJECT,period:p,total,captured,remaining};
}

window.WATER_APP_READ_PROGRESS_R10A2=function(project,period){
  const p=appProgressSnapshot();
  return p&&p.project===txt(project).toUpperCase()&&p.period===canonPeriod(period)?{...p}:null;
};
function managerFrame(){return byId('waterManagerEmbedFrame');}

// Only notify the embedded manager; it owns loading, retries and edit protection.
function dispatchManagerRefresh(reason){
  if(!managerIsActive())return false;
  const frame=managerFrame();
  if(!frame||!frame.contentWindow)return false;
  try{
    const refresh=frame.contentWindow.WATER_APP_MANAGE_REQUEST_REFRESH;
    if(typeof refresh!=='function')return false;
    refresh(reason||'manual');
    pendingRefresh='';
    window.WATER_MANAGER_LAST_REFRESH_REASON=reason||'manual';
    return true;
  }catch(e){return false;}
}
function queueManagerRefresh(reason,delay){
  pendingRefresh=reason||'manual';
  if(!managerIsActive())return;
  if(refreshTimer)clearTimeout(refreshTimer);
  refreshTimer=setTimeout(function(){
    refreshTimer=0;
    dispatchManagerRefresh(reason);
  },Math.max(0,Number(delay)||0));
}

function syncProgressToManager(frame){
  try{
    if(!frame||!frame.contentDocument)return;
    const d=frame.contentDocument;
    const p=appProgressSnapshot();
    if(!p)return;

    const month=d.getElementById('mainMonth');
    const selected=canonPeriod(month&&month.value);
    if(p.period&&selected&&p.period!==selected)return;
    const accept=frame.contentWindow.WATER_APP_MANAGE_ACCEPT_PROGRESS_R10A2;
    if(typeof accept==='function')accept(p);

    const signature=[p.period,p.total,p.captured,p.remaining].join('|');
    const changed=!!lastProgressSignature&&signature!==lastProgressSignature;
    lastProgressSignature=signature;

    if(changed)queueManagerRefresh('progress-change',CHANGE_DEBOUNCE_MS);
  }catch(e){}
}

function startProgressBridge(frame){
  if(progressTimer)return;
  syncProgressToManager(frame);
  progressTimer=setInterval(function(){
    const f=managerFrame();
    if(f)syncProgressToManager(f);
    if(pendingRefresh&&managerIsActive()&&!refreshTimer)dispatchManagerRefresh(pendingRefresh);
  },400);


}

function publishSession(){
  const s=readSession();
  if(!s)return null;
  const shared={
    sessionToken:String(s.sessionToken||''),
    expiresAt:Number(s.expiresAt||0),
    staff:s.staff
  };
  try{sessionStorage.setItem(BQL_KEY,JSON.stringify(shared));}catch(e){}
  window.WATER_MANAGER_BRIDGE_SESSION=shared;
  window.WATER_MANAGER_BRIDGE_IS_MANAGER=isManager(shared.staff);
  return shared;
}

function ensureStyle(){
  if(byId('waterManagerEmbedPassStyle'))return;
  const s=document.createElement('style');
  s.id='waterManagerEmbedPassStyle';
  s.textContent=`
    #waterManagePanel.waterManagerEmbedPass{padding:0!important;overflow:hidden!important;background:#f4f7f9!important}
    #waterManagePanel.waterManagerEmbedPass.active{display:flex!important;flex-direction:column!important}
    #waterManagerEmbedShell{display:flex;flex:1 1 auto;min-height:0;width:100%;background:#f4f7f9}
    #waterManagerEmbedFrame{display:none;border:0;width:100%;height:100%;min-height:0;flex:1 1 auto;background:#f4f7f9}
    #waterManagerEmbedLoading{margin:auto;padding:20px;text-align:center;color:#607080;font:700 13px Arial,sans-serif}
    #waterTabManage:disabled{opacity:.38!important;filter:grayscale(1)!important;cursor:not-allowed!important}
  `;
  document.head.appendChild(s);
}

function decorate(frame){
  try{
    const d=frame.contentDocument;
    if(!d||!d.head)return;
    if(d.getElementById('waterManagerEmbeddedOnlyStyle'))return;
    const st=d.createElement('style');
    st.id='waterManagerEmbeddedOnlyStyle';
    st.textContent=`
      .top{display:none!important}
      #waterBqlLogout{display:none!important}
      .wrap{padding:5px 12px 12px!important}
      .f label{font-weight:800!important;color:#435866!important}
      .tableWrap tbody td:nth-child(13){white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
      @media(min-width:761px){
        .summary{gap:8px!important;margin-bottom:7px!important}
        .box{padding:7px 10px!important;border-radius:8px!important}
        .box h3{font-size:13px!important;line-height:1.15!important;margin:0 0 5px!important}
        .metrics{gap:5px!important}
        .metric{min-height:31px!important;padding:4px 7px!important;gap:5px!important}
        .metric span{font-size:11.5px!important;line-height:1.15!important}
        .metric b{font-size:18px!important;line-height:1!important}
        .btn,.period select{min-height:31px!important;height:31px!important;font-size:12.5px!important;padding:4px 8px!important}
        .period label{font-size:11px!important;line-height:1.1!important;margin-bottom:3px!important}
        .status{min-height:27px!important;margin-top:4px!important;padding:4px 7px!important;font-size:11px!important;line-height:1.2!important}
        .detail{padding:0 10px 10px!important}
        .detailTitle{width:calc(100% + 20px)!important;min-height:35px!important;margin:0 -10px 7px!important;padding:5px 10px!important;font-size:15px!important;line-height:1.15!important}
        .filters{gap:7px!important}
        .f label{font-size:12px!important;line-height:1.1!important;margin-bottom:3px!important}
        .f select,.f input{height:33px!important;min-height:33px!important;padding:5px 8px!important;font-size:12.5px!important}
        .tableStatus{padding:5px 0!important;font-size:11px!important;line-height:1.2!important}
        .tableWrap{max-height:calc(100vh - 252px)!important;min-height:260px!important}
        .tableWrap thead th{height:32px!important;min-height:32px!important;padding:4px 7px!important;font-size:11.5px!important;line-height:1.15!important}
        .tableWrap tbody tr{height:30px!important}
        .tableWrap tbody td{height:30px!important;padding:2px 5px!important;font-size:12px!important;line-height:1.05!important;vertical-align:middle!important}
        .tableWrap tbody td:nth-child(10),.tableWrap tbody td:nth-child(13){line-height:1.05!important}
        .actionSel,.noteInput,.readingInput,.readingInput.editing{
          min-height:0!important;height:24px!important;padding:0 4px!important;
          border:0!important;border-radius:0!important;background:transparent!important;
          box-shadow:none!important;font-size:12px!important;line-height:1.05!important;
        }
        .actionSel:focus,.noteInput:focus,.readingInput:focus{
          outline:none!important;border-bottom:1px solid #58a9d3!important;
        }
        .actionSel{cursor:pointer!important}
        .imgBtn{
          min-height:0!important;height:24px!important;padding:0 2px!important;
          border:0!important;border-radius:0!important;background:transparent!important;
          font-size:11.5px!important;line-height:1!important;text-decoration:underline!important;
        }
      }
      @media(max-width:760px){
        .wrap{padding-top:7px!important}
        .f label{font-weight:800!important}
      }
    `;
    d.head.appendChild(st);

    const cleanVerifierNames=function(){
      const body=d.getElementById('reviewBody');
      if(!body)return;
      Array.from(body.rows||[]).forEach(function(row){
        const cell=row&&row.cells&&row.cells[12];
        if(!cell)return;
        const raw=txt(cell.textContent);
        if(!raw)return;
        const name=raw.replace(/^\s*[A-Za-z]{1,8}\d{1,10}\s*[-–—:]\s*/,'').trim();
        if(name&&name!==raw)cell.textContent=name;
      });
    };

    cleanVerifierNames();
    const body=d.getElementById('reviewBody');
    if(body&&body.dataset.waterVerifierNameObserver!=='1'&&frame.contentWindow.MutationObserver){
      body.dataset.waterVerifierNameObserver='1';
      const observer=new frame.contentWindow.MutationObserver(function(){cleanVerifierNames();});
      observer.observe(body,{childList:true,subtree:true,characterData:true});
    }
  }catch(e){}
}

function ensureFrame(){
  const panel=byId('waterManagePanel');
  if(!panel)return null;
  ensureStyle();
  panel.classList.add('waterManagerEmbedPass');
  let shell=byId('waterManagerEmbedShell');
  if(!shell){
    panel.innerHTML='';
    shell=document.createElement('div');
    shell.id='waterManagerEmbedShell';
    const loading=document.createElement('div');
    loading.id='waterManagerEmbedLoading';
    loading.textContent='Đang mở Trang quản lý...';
    shell.appendChild(loading);
    panel.appendChild(shell);
  }
  let frame=managerFrame();
  if(!frame){
    frame=document.createElement('iframe');
    frame.id='waterManagerEmbedFrame';
    frame.title='Trang quản lý ghi chỉ số nước';
    frame.setAttribute('loading','eager');
    frame.src='about:blank';
    shell.appendChild(frame);
    frame.addEventListener('load',function(){
      if(frame.src==='about:blank')return;
      const loading=byId('waterManagerEmbedLoading');
      if(loading)loading.style.display='none';
      frame.style.display='block';
      decorate(frame);
      startProgressBridge(frame);
      [0,150,400,900,1600].forEach(function(ms){
        setTimeout(function(){syncProgressToManager(frame);},ms);
      });
    });
  }
  return frame;
}

function loadManager(){
  if(loaded)return;
  const s=publishSession();
  if(!s)return;
  const frame=ensureFrame();
  if(!frame)return;
  frame.src=MANAGER_URL;
  loaded=true;
}

function preloadManager(){
  if(loaded||!readSession())return;
  loadManager();
}

function applyPermission(){
  const tab=byId('waterTabManage');
  if(!tab)return;
  const s=readSession();
  const allowed=!!s;
  tab.disabled=!allowed;
  tab.setAttribute('aria-disabled',allowed?'false':'true');
  tab.title=allowed
    ? (isManager(s.staff)?'Mở Trang quản lý':'Mở Trang quản lý - tài khoản Nhân viên chỉ được xem')
    : 'Vui lòng đăng nhập để sử dụng Trang quản lý';
  if(allowed&&tab.classList.contains('active'))loadManager();
  if(allowed)preloadManager();
}

function bindTab(){
  const tab=byId('waterTabManage');
  if(!tab||tab.dataset.waterManagerEmbedPassBound==='1')return;
  tab.dataset.waterManagerEmbedPassBound='1';
  tab.addEventListener('click',function(){
    const alreadyLoaded=loaded;
    setTimeout(function(){
      applyPermission();
      if(!tab.disabled)loadManager();
      const frame=managerFrame();
      if(frame)syncProgressToManager(frame);
      if(alreadyLoaded)queueManagerRefresh('manage-tab-open',120);
    },0);
  });
}

function apply(){
  if(applying)return;
  applying=true;
  try{
    ensureStyle();
    bindTab();
    applyPermission();
    const frame=managerFrame();
    if(frame)syncProgressToManager(frame);
  }finally{applying=false;}
}

function schedule(){[0,80,180,400,800,1500,2600].forEach(function(ms){setTimeout(apply,ms);});}
window.addEventListener('message',function(ev){
  const d=ev&&ev.data;
  if(!d||d.type!=='WATER_TURBO_UPLOAD_RESULT'||d.ok!==true||!Array.isArray(d.results))return;
  try{if(typeof turboTrustedMessageOrigin!=='function'||!turboTrustedMessageOrigin(ev.origin))return;}catch(e){return;}
  if(d.results.some(r=>r&&r.ok===true&&r.clientId))queueManagerRefresh('upload-ack',CHANGE_DEBOUNCE_MS);
});
window.addEventListener('online',function(){queueManagerRefresh('online',150);});
window.addEventListener('WATER_AUTH_OK',function(){schedule();preloadManager();});
document.addEventListener('DOMContentLoaded',schedule,{once:true});
window.addEventListener('pageshow',function(){
  schedule();
  if(managerIsActive())queueManagerRefresh('pageshow',150);
});
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='visible'&&managerIsActive())queueManagerRefresh('visibility-return',150);
});
if(document.readyState!=='loading')schedule();

window.WATER_MANAGER_SYNC_PROGRESS=function(){
  const frame=managerFrame();
  if(frame)syncProgressToManager(frame);
};
window.WATER_MANAGER_REFRESH=function(reason){
  queueManagerRefresh(reason||'manual',0);
};
window.WATER_MANAGER_EMBED_PASS_BUILD=BUILD;
})();
