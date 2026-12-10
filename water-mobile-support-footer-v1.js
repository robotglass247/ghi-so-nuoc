(function(){
'use strict';
const BUILD='20261210-mobile-support-footer-v1';
const PHONE='0934568699';
const FOOTER='appFooter';
const STYLE='waterSupportFooterStyleV1';
let watchedApp=null,watchedFooter=null,appObs=null,footerObs=null,discovery=null,queued=false;
function el(tag,text){const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;}
function ensureStyle(){
 if(document.getElementById(STYLE))return;
 const s=el('style');s.id=STYLE;
 s.textContent='#app>#appFooter.waterSupportFooterV1{flex:0 0 auto;box-sizing:border-box;display:block!important;position:relative;margin:0;padding:4px 8px calc(4px + env(safe-area-inset-bottom,0px));border-top:1px solid #e0e7ed;background:#fff;color:#62717c;text-align:center;font:11px/1.25 "Segoe UI",Tahoma,Arial,sans-serif;}'
 +'#appFooter.waterSupportFooterV1 .wsfLinks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;}'
 +'#appFooter.waterSupportFooterV1 .wsfLinks>a{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-width:0;min-height:36px;padding:5px 3px;border:1px solid #23679d;border-radius:6px;background:#23679d;color:#fff;font:700 clamp(10px,3.15vw,12px)/1.25 "Segoe UI",Tahoma,Arial,sans-serif;text-decoration:none;text-align:center;overflow-wrap:anywhere;}'
 +'#appFooter.waterSupportFooterV1 .wsfCredit{margin-top:3px;font-size:10px;line-height:1.2;}'
 +'@media(display-mode:standalone){#app.waterSupportFooterMountedV1>.bottom{padding-bottom:10px!important;}}';
 document.head.appendChild(s);
}
function link(label,href,external){
 const a=el('a',label);a.href=href;if(external){a.target='_blank';a.rel='noopener noreferrer';}return a;
}
function schedule(){if(queued)return;queued=true;Promise.resolve().then(function(){queued=false;mount();});}
function mount(){
 const app=document.getElementById('app');if(!app)return;
 ensureStyle();
 if(watchedApp!==app){if(appObs)appObs.disconnect();watchedApp=app;appObs=new MutationObserver(schedule);appObs.observe(app,{childList:true});}
 let f=document.getElementById(FOOTER);
 if(!f){f=el('div');f.id=FOOTER;}
 if(watchedFooter!==f){if(footerObs)footerObs.disconnect();watchedFooter=f;footerObs=new MutationObserver(schedule);footerObs.observe(f,{childList:true});}
 if(!f.querySelector('.wsfLinks')||!f.querySelector('.wsfCredit')){
  const links=el('div');links.className='wsfLinks';
  links.append(link('Gọi: '+PHONE,'tel:'+PHONE,false),link('Zalo: '+PHONE,'https://zalo.me/'+PHONE,true));
  const credit=el('div','Designed by Mr.Hoa');credit.className='wsfCredit';
  f.replaceChildren(links,credit);
 }
 f.classList.add('waterSupportFooterV1');
 if(f.parentNode!==app||app.lastElementChild!==f)app.appendChild(f);
 app.classList.add('waterSupportFooterMountedV1');
}
function init(){if(document.getElementById('app')){if(discovery){discovery.disconnect();discovery=null;}mount();return;}if(!discovery){discovery=new MutationObserver(init);discovery.observe(document.documentElement,{childList:true,subtree:true});}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('pageshow',init);
window.WATER_MOBILE_SUPPORT_FOOTER_BUILD=BUILD;
})();