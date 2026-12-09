(function(){
  'use strict';
  const BUILD='water-auth-qlvh-ui-v2-compact-20261209';
  /* Presentation only. Existing AUTH V3 controls, session, API and events are retained. */
  const style=document.createElement('style');
  style.id='waterAuthCompactTabsStyle';
  style.textContent=`
    #waterAuthGate{
      box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;
      overflow-y:auto!important;padding:16px!important;
      background:radial-gradient(ellipse at 50% 38%,#f5faff 0%,#e6f2fb 62%,#dcecf8 100%)!important;
      color:#123b65!important;
    }
    #waterAuthGate .wa-card{
      box-sizing:border-box!important;width:min(520px,100%)!important;max-width:520px!important;
      flex:0 0 auto!important;margin:auto!important;padding:16px 22px 20px!important;
      display:grid!important;grid-template-columns:minmax(108px,.31fr) minmax(0,.69fr)!important;
      align-items:center!important;gap:9px 13px!important;
      background:linear-gradient(145deg,#b9e1f5 0%,#a5d5ef 52%,#96c9e6 100%)!important;
      border:1px solid rgba(255,255,255,.55)!important;border-radius:19px!important;
      box-shadow:0 20px 45px rgba(38,94,141,.18)!important;
    }
    #waterAuthGate .wa-title,#waterAuthGate .wa-link{display:none!important;}
    #waterAuthGate .wa-brand-box{
      grid-column:1/-1!important;min-width:0!important;margin:0 0 5px!important;padding:0!important;
      background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;text-align:center!important;
    }
    /* Crop only the white padding of the existing PNG, not the installed PWA icon asset. */
    #waterAuthGate .wa-brand-logo{
      display:block!important;width:128px!important;max-width:100%!important;height:auto!important;aspect-ratio:1!important;
      object-fit:contain!important;margin:-8px auto -3px!important;padding:0!important;border:0!important;
      border-radius:0!important;background:transparent!important;box-shadow:none!important;
      -webkit-clip-path:inset(8% round 20%);clip-path:inset(8% round 20%);
    }
    #waterAuthGate .wa-brand-title{
      margin:0 0 3px!important;color:#0b345f!important;text-align:center!important;
      font-size:20px!important;font-weight:800!important;line-height:1.2!important;white-space:nowrap!important;
    }
    #waterAuthGate .wa-brand-box .wa-sub{
      margin:0!important;color:#315a78!important;text-align:center!important;font-size:12.5px!important;line-height:1.3!important;
      overflow-wrap:anywhere;
    }
    #waterAuthGate .wa-card>label{
      display:block!important;margin:0!important;font-size:14px!important;font-weight:700!important;color:#123b65!important;line-height:1.2!important;
    }
    #waterAuthGate select,#waterAuthGate input{
      box-sizing:border-box!important;min-width:0!important;width:100%!important;height:42px!important;padding:0 11px!important;
      border:1px solid #dbe8f2!important;border-radius:9px!important;background:#fff!important;color:#163653!important;font-size:15px!important;outline:none!important;
    }
    #waterAuthGate select:focus,#waterAuthGate input:focus{border-color:#0879c8!important;box-shadow:0 0 0 3px rgba(8,121,200,.14)!important;}
    #waterAuthGate .wa-pass-wrap{position:relative!important;min-width:0!important;width:100%!important;}
    #waterAuthGate .wa-pass-wrap input{padding-right:42px!important;}
    #waterAuthGate .wa-eye{
      position:absolute!important;right:4px!important;top:50%!important;transform:translateY(-50%)!important;
      width:34px!important;height:34px!important;padding:0!important;border:0!important;background:transparent!important;
      color:#15588b!important;font-size:17px!important;cursor:pointer!important;
    }
    #waterAuthGate .wa-main{
      grid-column:1/-1!important;width:100%!important;height:43px!important;margin:0!important;border:0!important;border-radius:9px!important;
      background:linear-gradient(100deg,#0797e8,#0757b7)!important;color:#fff!important;font-size:14px!important;font-weight:800!important;cursor:pointer!important;
    }
    #waterAuthGate .wa-main:disabled{opacity:.6!important;cursor:wait!important;}
    #waterAuthGate .wa-tabs{
      grid-column:1/-1!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
      gap:9px!important;width:100%!important;box-sizing:border-box!important;margin:3px 0 0!important;padding:0!important;
      background:transparent!important;border:0!important;box-shadow:none!important;
    }
    #waterAuthGate .wa-tab{
      box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;min-width:0!important;
      width:100%!important;height:44px!important;margin:0!important;padding:0 5px!important;border:1px solid rgba(255,255,255,.35)!important;
      border-radius:9px!important;background:#e2f1fc!important;color:#124875!important;font-size:14px!important;font-weight:800!important;
      line-height:1.15!important;white-space:nowrap!important;text-align:center!important;cursor:pointer!important;
    }
    #waterAuthGate .wa-tab.active{background:linear-gradient(100deg,#0797e8,#0757b7)!important;color:#fff!important;box-shadow:0 4px 12px rgba(7,87,183,.18)!important;}
    #waterAuthGate .wa-tab:disabled{opacity:.65!important;cursor:wait!important;}
    #waterAuthGate .wa-card.wa-mode-login #waterAuthLogin{display:none!important;}
    #waterAuthGate .wa-msg{grid-column:1/-1!important;min-height:0!important;margin:0!important;font-size:12px!important;font-weight:700!important;line-height:1.35!important;text-align:center!important;overflow-wrap:anywhere;}
    #waterAuthGate .wa-msg:empty{display:none!important;}
    @media(max-width:600px){
      #waterAuthGate{padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom))!important;}
      #waterAuthGate .wa-card{width:min(360px,100%)!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important;padding:13px 14px 16px!important;border-radius:17px!important;}
      #waterAuthGate .wa-brand-logo{width:108px!important;margin:-6px auto -2px!important;}
      #waterAuthGate .wa-brand-title{font-size:clamp(12px,4.05vw,17px)!important;line-height:1.2!important;white-space:nowrap!important;}
      #waterAuthGate .wa-brand-box .wa-sub{font-size:12px!important;}
      #waterAuthGate .wa-brand-box{margin-bottom:3px!important;}
      #waterAuthGate .wa-card>label{font-size:13px!important;margin-top:2px!important;}
      #waterAuthGate select,#waterAuthGate input{height:42px!important;font-size:16px!important;}
      #waterAuthGate .wa-tabs{gap:8px!important;margin-top:5px!important;}
      #waterAuthGate .wa-tab,#waterAuthGate .wa-main{height:44px!important;font-size:12.5px!important;}
    }
    @media(max-height:550px){
      #waterAuthGate .wa-brand-logo{width:88px!important;}
      #waterAuthGate .wa-card{padding-top:10px!important;padding-bottom:12px!important;row-gap:6px!important;}
    }
  `;
  document.head.appendChild(style);

  function enhance(){
    const card=document.querySelector('#waterAuthGate .wa-card');
    if(!card)return;
    const isChange=!!card.querySelector('#waterAuthSavePassword');
    card.classList.toggle('wa-mode-change',isChange);
    card.classList.toggle('wa-mode-login',!isChange);

    let brandBox=card.querySelector('.wa-brand-box');
    if(!brandBox){
      brandBox=document.createElement('div');
      brandBox.className='wa-brand-box';
      const logo=document.createElement('img');
      logo.className='wa-brand-logo';
      logo.src='/ghi-so-nuoc/icon-module-v2/pwa-icon-512.png';
      logo.alt='Ghi chỉ số nước';logo.width=128;logo.height=128;
      brandBox.appendChild(logo);
      const brand=document.createElement('div');brand.className='wa-brand-title';
      brandBox.appendChild(brand);
      const sub=card.querySelector('.wa-sub');if(sub)brandBox.appendChild(sub);
      card.insertBefore(brandBox,card.firstChild);
    }else{
      const sub=Array.from(card.children).find(node=>node.classList&&node.classList.contains('wa-sub'));
      if(sub)brandBox.appendChild(sub);
    }
    const heading=brandBox.querySelector('.wa-brand-title');
    const title=isChange?'ĐỔI MẬT KHẨU':'ĐĂNG NHẬP GHI CHỈ SỐ NƯỚC';
    if(heading&&heading.textContent!==title)heading.textContent=title;

    let tabs=card.querySelector('.wa-tabs');
    if(!tabs){
      tabs=document.createElement('div');tabs.className='wa-tabs';
      tabs.innerHTML='<button class="wa-tab wa-tab-change" type="button">ĐỔI MẬT KHẨU</button><button class="wa-tab wa-tab-login" type="button">ĐĂNG NHẬP</button>';
      const msg=card.querySelector('.wa-msg');if(msg)card.insertBefore(tabs,msg);else card.appendChild(tabs);
      tabs.querySelector('.wa-tab-login').addEventListener('click',function(){
        const liveCard=document.querySelector('#waterAuthGate .wa-card');if(!liveCard)return;
        const back=liveCard.querySelector('#waterAuthBackLogin');if(back){back.click();return;}
        const login=liveCard.querySelector('#waterAuthLogin');if(login&&!login.disabled)login.click();
      });
      tabs.querySelector('.wa-tab-change').addEventListener('click',function(){
        const liveCard=document.querySelector('#waterAuthGate .wa-card');if(!liveCard)return;
        if(liveCard.querySelector('#waterAuthSavePassword'))return;
        const change=liveCard.querySelector('#waterAuthChangeMode');if(change)change.click();
      });
    }
    const msg=card.querySelector('.wa-msg');if(msg&&tabs.nextElementSibling!==msg)card.insertBefore(tabs,msg);
    const loginTab=tabs.querySelector('.wa-tab-login'),changeTab=tabs.querySelector('.wa-tab-change');
    const originalLogin=card.querySelector('#waterAuthLogin');
    if(loginTab){
      const busy=!!(originalLogin&&originalLogin.disabled);
      if(loginTab.disabled!==busy)loginTab.disabled=busy;
      const label=busy?'ĐANG KIỂM TRA...':'ĐĂNG NHẬP';if(loginTab.textContent.trim()!==label)loginTab.textContent=label;
      loginTab.classList.toggle('active',!isChange);
    }
    if(changeTab)changeTab.classList.toggle('active',isChange);
  }
  let scheduled=false;
  const observer=new MutationObserver(function(){
    if(scheduled)return;scheduled=true;
    requestAnimationFrame(function(){scheduled=false;enhance();});
  });
  function start(){
    observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
    enhance();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.WATER_AUTH_COMPACT_TABS_BUILD=BUILD;
})();
