(function(){
'use strict';
const events=[],start=performance.now(),enabled=new URLSearchParams(location.search).get('perf')==='1';
const names=new Set(['authstaff_start','authstaff_end','authstaff_error','sessioncheck_start','sessioncheck_end','login_screen_ready','login_start','login_response','uistate_start','uistate_end','manager_open','dom_ready','auth_ok','camera_ready','boot']);
function mark(name){if(!names.has(name)||events.length>=120)return;events.push({step:name,ms:Math.round(performance.now())});}
function report(){return {build:'FAST START TEST V1',standalone:matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,events:events.slice(),navigation:{start:0,script:Math.round(start)},note:'Thời gian ms từ lúc bắt đầu điều hướng. Không có token, mật khẩu hoặc chỉ số.'};}
window.WATER_FAST_START={mark,report};mark('boot');
function camera(){const v=document.querySelector('#app video');if(window.WATER_AUTH_OK&&v&&v.readyState>=2&&v.videoWidth>0&&!events.some(e=>e.step==='camera_ready'))mark('camera_ready');}
document.addEventListener('loadeddata',camera,true);document.addEventListener('playing',camera,true);
window.addEventListener('WATER_AUTH_OK',()=>{mark('auth_ok');camera();});
document.addEventListener('DOMContentLoaded',()=>{mark('dom_ready');if(!enabled)return;const b=document.createElement('button');b.type='button';b.textContent='TEST TỐC ĐỘ';b.id='waterFastPerfButton';b.style.cssText='position:fixed;right:8px;bottom:48px;z-index:2147483000;padding:5px 8px;border:1px solid #3875a0;border-radius:6px;color:#174a70;background:#fff;font:700 11px Arial';b.onclick=()=>{const text=JSON.stringify(report(),null,2);if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>{b.textContent='ĐÃ SAO CHÉP';setTimeout(()=>{b.textContent='TEST TỐC ĐỘ'},2000)}).catch(()=>window.prompt('Sao chép nhật ký tốc độ',text));else window.prompt('Sao chép nhật ký tốc độ',text);};document.body.appendChild(b);});
})();