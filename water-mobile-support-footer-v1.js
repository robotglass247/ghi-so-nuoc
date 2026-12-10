(function(){
'use strict';
const BUILD='20261210-mobile-support-footer-v5';
const PHONE='0934568699';
const FOOTER='appFooter';
const STYLE='waterSupportFooterStyleV1';
let watchedApp=null,watchedFooter=null,appObs=null,footerObs=null,fitObs=null,discovery=null,queued=false;
function el(tag,text){const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;}
function ensureStyle(){
 if(document.getElementById(STYLE))return;
 const s=el('style');s.id=STYLE;
 s.textContent='#app>#appFooter.waterSupportFooterV1{flex:0 0 auto;box-sizing:border-box;display:flex!important;align-items:center;justify-content:space-between;gap:7px;position:relative;width:100%;margin:0!important;padding:3px 18px calc(3px + env(safe-area-inset-bottom,0px)) 8px;padding-right:18px!important;padding-top:3px!important;border-top:1px solid #e0e7ed;background:#fff;color:#62717c;font:11px/1.2 "Segoe UI",Tahoma,Arial,sans-serif;white-space:nowrap;}'
 +'#appFooter.waterSupportFooterV1 .wsfLinks{display:flex;flex:0 0 auto;align-items:center;gap:8px;}'
 +'#appFooter.waterSupportFooterV1 .wsfLinks>a{box-sizing:border-box;display:flex;flex:0 0 32px;width:32px;height:32px;align-items:center;justify-content:center;padding:0;border:1px solid #23679d;border-radius:6px;background:#fff;color:#23679d;font:700 10px/1 "Segoe UI",Tahoma,Arial,sans-serif;text-decoration:none;text-align:center;}'
 +'#appFooter.waterSupportFooterV1 .wsfLinks>a.wsfZalo{border-color:#0068ff;color:#0068ff;}'
 +'#appFooter.waterSupportFooterV1 .wsfLinks svg{display:block;width:17px;height:17px;pointer-events:none;}'
 +'#appFooter.waterSupportFooterV1 .wsfLinks>a:focus-visible{outline:2px solid #174a7e;outline-offset:1px;}'
 +'#appFooter.waterSupportFooterV1 .wsfCredit{flex:1 1 auto;min-width:0;display:flex;justify-content:center;align-items:center;overflow:hidden;text-align:center;font-size:clamp(12px,3.85vw,15px)!important;line-height:1.25;white-space:nowrap;letter-spacing:-.2px;}'
 +'#appFooter.waterSupportFooterV1 .wsfText{display:inline-block;flex:0 0 auto;white-space:nowrap;transform-origin:center;font-size:inherit!important;line-height:inherit;}'
 +'#appFooter.waterSupportFooterV1 .wsfCredit strong{color:#173d59;font-weight:700;}'
 +'@media(max-width:340px){#app>#appFooter.waterSupportFooterV1{gap:5px;padding-left:5px;padding-right:14px!important;}#appFooter.waterSupportFooterV1 .wsfCredit{font-size:12px!important;letter-spacing:-.25px;}}'
 +'#app.waterSupportFooterMountedV1>.bottom{padding-bottom:3px!important;margin-bottom:0!important;}'
 +'#app.waterSupportFooterMountedV1>.bottom #waterQueueActionsV4:has(>#discardInvalidQrBtn:only-child){margin-top:0!important;margin-bottom:0!important;padding:0!important;min-height:0!important;}';
 document.head.appendChild(s);
}
function link(label,href,external){
 const a=el('a');a.href=href;a.setAttribute('aria-label',label);a.title=label;
 if(external){a.target='_blank';a.rel='noopener noreferrer';a.className='wsfZalo';a.textContent='Zalo';}
 else{
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
  path.setAttribute('d','M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.68 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.56 2.81.68A2 2 0 0 1 22 16.92z');
  svg.append(path);a.append(svg);
 }
 return a;
}
function fitText(){
 const footer=document.getElementById(FOOTER);if(!footer)return;
 const credit=footer.querySelector('.wsfCredit'),label=footer.querySelector('.wsfText');if(!credit||!label||!credit.clientWidth||!label.offsetWidth)return;
 const scale=Math.min(1,credit.clientWidth/label.offsetWidth);
 label.style.transform=scale<1?'scaleX('+scale+')':'none';
}
function schedule(){if(queued)return;queued=true;Promise.resolve().then(function(){queued=false;mount();});}
function mount(){
 const app=document.getElementById('app');if(!app)return;
 ensureStyle();
 if(watchedApp!==app){if(appObs)appObs.disconnect();watchedApp=app;appObs=new MutationObserver(schedule);appObs.observe(app,{childList:true});}
 let f=document.getElementById(FOOTER);
 if(!f){f=el('div');f.id=FOOTER;}
 if(watchedFooter!==f){if(footerObs)footerObs.disconnect();if(fitObs)fitObs.disconnect();watchedFooter=f;footerObs=new MutationObserver(schedule);footerObs.observe(f,{childList:true});if(typeof ResizeObserver==='function'){fitObs=new ResizeObserver(fitText);fitObs.observe(f);}}
 if(!f.querySelector('.wsfLinks')||!f.querySelector('.wsfText strong')){
  const links=el('div');links.className='wsfLinks';
  links.append(link('Gọi hỗ trợ: '+PHONE,'tel:'+PHONE,false),link('Zalo hỗ trợ: '+PHONE,'https://zalo.me/'+PHONE,true));
  const credit=el('div');credit.className='wsfCredit';
  const label=el('span','Designed by Mr.Hoa – ');label.className='wsfText';label.append(el('strong','Hỗ trợ: '+PHONE));credit.append(label);
  f.replaceChildren(credit,links);
 }
 f.classList.add('waterSupportFooterV1');
 if(f.parentNode!==app||app.lastElementChild!==f)app.appendChild(f);
 app.classList.add('waterSupportFooterMountedV1');
 fitText();
}
function init(){if(document.getElementById('app')){if(discovery){discovery.disconnect();discovery=null;}mount();return;}if(!discovery){discovery=new MutationObserver(init);discovery.observe(document.documentElement,{childList:true,subtree:true});}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('pageshow',init);
window.addEventListener('resize',fitText);
window.WATER_MOBILE_SUPPORT_FOOTER_BUILD=BUILD;
})();