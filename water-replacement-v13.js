/* V1.3 staged module. No activation until an integration adapter verifies backend support.
   No network, AI, login, or camera changes in this file. */
(function(root){
'use strict';
function makeModeController(){
 let open=false,mode="",busy=false,serial=0;
 return {
  state:()=>({open,mode,busy}),
  show(){if(busy)return false;open=true;mode="";return true;},
  choose(kind){if(busy||!open||!["OLD","NEW"].includes(kind))return false;mode=kind;open=false;return true;},
  cancel(){if(busy)return false;open=false;mode="";return true;},
  begin(){if(open||busy)return null;busy=true;return Object.freeze({serial:++serial,kind:mode});},
  saved(token){if(!busy||!token||token.serial!==serial)return false;busy=false;mode="";open=false;return true;},
  failed(token){if(!busy||!token||token.serial!==serial)return false;busy=false;return true;}
 };
}
if(typeof module!=='undefined'&&module.exports){module.exports={makeModeController};return;}
const ctl=makeModeController();
let ready=false,button=null,popup=null;
const qs=id=>document.getElementById(id);
function blocked(){try{return !!(root.waterV13RecaptureActive&&root.waterV13RecaptureActive());}catch(_){return true;}}
function captureBusy(){try{return typeof shotRunning!=='undefined'&&shotRunning;}catch(_){return true;}}
function render(){
 if(!button||!popup)return;
 const s=ctl.state();
 const row=qs('progressBar');if(row)row.classList.toggle('waterV13Enabled',ready);
 button.hidden=!ready;button.setAttribute('aria-pressed',String(!!(s.mode||s.open)));
 button.style.background=s.mode||s.open?'#164c7d':'#fff';
 button.style.color=s.mode||s.open?'#fff':'#164c7d';
 popup.hidden=!ready||!s.open;
 if(s.open){const b=qs('shotBtn');if(b)b.disabled=true;}
}
function install(){
 if(!ready)return false;
 const row=qs('progressBar'),pending=qs('pending'),camera=document.querySelector('#app .camera');
 // Never mount in the wrong header; wait for the existing statistics row.
 if(!row||!camera||(!pending||!row.contains(pending))&&!/Chờ\s*:/i.test(row.textContent||''))return false;
 if(button&&popup){if(!button.isConnected||!popup.isConnected)return false;return true;}
 if(getComputedStyle(camera).position==='static')camera.style.position='relative';
 const style=document.createElement('style');
 style.textContent='#progressBar.waterV13Enabled{position:relative!important;padding-right:30px!important}#waterV13ReplaceBtn{position:absolute;right:3px;top:50%;transform:translateY(-50%);display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;margin:0;border:1px solid #b9c7d4;border-radius:7px;background:#fff;color:#164c7d;font-size:20px;line-height:1;cursor:pointer}#waterV13ReplaceBtn[hidden],#waterV13ReplacePopup[hidden]{display:none!important}#waterV13ReplacePopup{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:35;width:min(78%,320px);box-sizing:border-box;background:#fff;border-radius:10px;border:1px solid #c7d5df;padding:9px;color:#164c7d;box-shadow:0 3px 16px #0003}#waterV13ReplacePopup .v13head{display:flex;align-items:center;justify-content:center;position:relative;font-size:13px;font-weight:800;padding:3px 22px 9px}#waterV13ReplacePopup .v13close{position:absolute;right:0;top:0;border:0;background:none;color:#64748b;font-size:22px;line-height:1;padding:0 4px}#waterV13ReplacePopup .v13choices{display:flex;gap:7px}#waterV13ReplacePopup .v13choices button{flex:1;min-width:0;font-size:13px;line-height:1.15;padding:10px 4px;border:1px solid #164c7d;color:#164c7d;background:#edf5fa;border-radius:7px;font-weight:700}';
 document.head.appendChild(style);
 button=document.createElement('button');button.id='waterV13ReplaceBtn';button.type='button';button.textContent='↻';button.title='Thay đồng hồ';button.setAttribute('aria-label','Thay đồng hồ');
 button.onclick=()=>{if(!ready||captureBusy()||blocked())return;if(ctl.state().open||ctl.state().mode)ctl.cancel();else ctl.show();render();};
 // Insert after the pending text wrapper only if it is a direct child of the statistics row.
 // Absolute positioning preserves the existing statistics row height.
 row.appendChild(button);
 popup=document.createElement('div');popup.id='waterV13ReplacePopup';popup.setAttribute('role','dialog');popup.setAttribute('aria-label','Thay đồng hồ');
 popup.innerHTML='<div class="v13head">THAY ĐỒNG HỒ<button type="button" class="v13close" aria-label="Đóng">×</button></div><div class="v13choices"><button type="button" data-kind="OLD">Đồng hồ cũ</button><button type="button" data-kind="NEW">Đồng hồ mới</button></div>';
 camera.appendChild(popup);
 popup.querySelector('.v13close').onclick=()=>{ctl.cancel();render();};
 popup.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{if(!ready||blocked()||captureBusy())return;ctl.choose(b.dataset.kind);render();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(ctl.state().open||ctl.state().mode)&&!captureBusy()){ctl.cancel();render();}});
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#waterMainTabs')&&!captureBusy()){ctl.cancel();render();}});
 render();return true;
}
root.WaterReplacementV13={
 // Deliberately NOT called anywhere in this staged branch. Backend must first confirm
 // typed persistence, idempotency, period locking, authoritative progress and typed ACK.
 activateVerifiedBackend(cap){if(!cap||cap.version!==13||cap.typedAck!==true||cap.typedPersistence!==true)return false;ready=true;if(!install()){ready=false;render();return false;}return true;},
 deactivate(){ready=false;ctl.cancel();render();},
 ready:()=>ready,
 state:()=>ctl.state(),
 blockCapture:()=>ctl.state().open||(!ready&&!!ctl.state().mode)||(!!ctl.state().mode&&blocked()),
 begin(){if(this.blockCapture())return null;return ctl.begin();},
 saved(token){ctl.saved(token);render();},
 failed(token){ctl.failed(token);render();}
};
})(typeof window!=='undefined'?window:globalThis);
