(function(){
  'use strict';

  const BUILD='water-auth-qlvh-ui-v1-20261209';

  /* =========================================================
   * GIAO DIỆN AUTH - COMPACT / CÂN ĐỐI MOBILE
   * Không thay đổi logic đăng nhập / đổi mật khẩu
   * ======================================================= */

  const style=document.createElement('style');
  style.id='waterAuthCompactTabsStyle';

  style.textContent=`
    #waterAuthGate{
      box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;
      overflow-y:auto!important;padding:24px!important;
      background:radial-gradient(ellipse at 50% 38%,#f5faff 0%,#e6f2fb 62%,#dcecf8 100%)!important;
      color:#123b65!important;
    }
    #waterAuthGate .wa-card{
      box-sizing:border-box!important;width:min(750px,100%)!important;max-width:750px!important;
      flex:0 0 auto!important;margin:auto!important;padding:22px 34px 26px!important;
      display:grid!important;grid-template-columns:minmax(145px,.36fr) minmax(0,.64fr)!important;
      align-items:center!important;gap:14px 22px!important;
      background:linear-gradient(145deg,#b9e1f5 0%,#a5d5ef 52%,#96c9e6 100%)!important;
      border:1px solid rgba(255,255,255,.55)!important;border-radius:24px!important;
      box-shadow:0 28px 60px rgba(38,94,141,.20)!important;
    }
    #waterAuthGate .wa-title,#waterAuthGate .wa-link{display:none!important;}
    #waterAuthGate .wa-brand-box{
      grid-column:1/-1!important;margin:0 0 5px!important;padding:0!important;
      background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;
      text-align:center!important;
    }
    #waterAuthGate .wa-brand-logo{display:block!important;width:clamp(110px,22vh,218px)!important;height:auto!important;aspect-ratio:1!important;object-fit:contain!important;margin:0 auto 10px!important;border-radius:17px!important;}
    #waterAuthGate .wa-brand-title{margin:0 0 5px!important;color:#0b345f!important;text-align:center!important;font-size:clamp(18px,3vw,29px)!important;font-weight:800!important;line-height:1.22!important;white-space:normal!important;}
    #waterAuthGate .wa-brand-box .wa-sub{margin:0!important;color:#315a78!important;text-align:center!important;font-size:14px!important;line-height:1.4!important;}
    #waterAuthGate .wa-card>label{display:block!important;margin:0!important;font-size:16px!important;font-weight:700!important;color:#123b65!important;line-height:1.3!important;}
    #waterAuthGate select,#waterAuthGate input{box-sizing:border-box!important;min-width:0!important;width:100%!important;height:54px!important;padding:0 14px!important;border:1px solid #dbe8f2!important;border-radius:11px!important;background:#fff!important;color:#163653!important;font-size:16px!important;outline:none!important;}
    #waterAuthGate select:focus,#waterAuthGate input:focus{border-color:#0879c8!important;box-shadow:0 0 0 3px rgba(8,121,200,.14)!important;}
    #waterAuthGate .wa-pass-wrap{position:relative!important;min-width:0!important;width:100%!important;}
    #waterAuthGate .wa-pass-wrap input{padding-right:48px!important;}
    #waterAuthGate .wa-eye{position:absolute!important;right:5px!important;top:50%!important;transform:translateY(-50%)!important;width:40px!important;height:40px!important;padding:0!important;border:0!important;background:transparent!important;color:#15588b!important;font-size:20px!important;cursor:pointer!important;}
    #waterAuthGate .wa-main{grid-column:1/-1!important;width:100%!important;height:52px!important;margin:0!important;border:0!important;border-radius:11px!important;background:linear-gradient(100deg,#0797e8,#0757b7)!important;color:#fff!important;font-size:16px!important;font-weight:800!important;cursor:pointer!important;}
    #waterAuthGate .wa-main:disabled{opacity:.6!important;cursor:wait!important;}
    #waterAuthGate .wa-tabs{grid-column:1/-1!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px!important;width:100%!important;margin:3px 0 0!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;}
    #waterAuthGate .wa-tab{box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:54px!important;margin:0!important;padding:0 6px!important;border:1px solid rgba(255,255,255,.35)!important;border-radius:11px!important;background:#e2f1fc!important;color:#124875!important;font-size:16px!important;font-weight:800!important;line-height:1.15!important;white-space:normal!important;text-align:center!important;cursor:pointer!important;}
    #waterAuthGate .wa-tab.active{background:linear-gradient(100deg,#0797e8,#0757b7)!important;color:#fff!important;box-shadow:0 4px 12px rgba(7,87,183,.18)!important;}
    #waterAuthGate .wa-tab:disabled{opacity:.65!important;cursor:wait!important;}
    #waterAuthGate .wa-card.wa-mode-login #waterAuthLogin{display:none!important;}
    #waterAuthGate .wa-msg{grid-column:1/-1!important;min-height:0!important;margin:0!important;font-size:13px!important;font-weight:700!important;line-height:1.4!important;text-align:center!important;}
    #waterAuthGate .wa-msg:empty{display:none!important;}
    @media(max-width:600px){
      #waterAuthGate{padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))!important;}
      #waterAuthGate .wa-card{width:min(430px,100%)!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;padding:20px 18px!important;border-radius:20px!important;}
      #waterAuthGate .wa-brand-logo{width:clamp(92px,20vh,155px)!important;margin-bottom:8px!important;}
      #waterAuthGate .wa-brand-title{font-size:21px!important;}
      #waterAuthGate .wa-brand-box{margin-bottom:8px!important;}
      #waterAuthGate .wa-card>label{font-size:14px!important;margin-top:4px!important;}
      #waterAuthGate select,#waterAuthGate input{height:46px!important;}
      #waterAuthGate .wa-tabs{gap:8px!important;margin-top:8px!important;}
      #waterAuthGate .wa-tab,#waterAuthGate .wa-main{height:47px!important;font-size:13px!important;}
    }
    @media(max-height:550px){#waterAuthGate .wa-brand-logo{width:90px!important;}#waterAuthGate .wa-card{padding-top:14px!important;padding-bottom:14px!important;gap:8px 16px!important;}}
`;

  document.head.appendChild(style);


  /* =========================================================
   * TẠO / CẬP NHẬT GIAO DIỆN
   * ======================================================= */

  function enhance(){

    const card=
      document.querySelector(
        '#waterAuthGate .wa-card'
      );

    if(!card)return;


    const isChange=
      !!card.querySelector(
        '#waterAuthSavePassword'
      );


    card.classList.toggle(
      'wa-mode-change',
      isChange
    );

    card.classList.toggle(
      'wa-mode-login',
      !isChange
    );


    /* =====================================================
     * KHỐI TIÊU ĐỀ
     * =================================================== */

    let brandBox=
      card.querySelector(
        '.wa-brand-box'
      );


    if(!brandBox){

      brandBox=
        document.createElement('div');

      brandBox.className=
        'wa-brand-box';


      const brand=
        document.createElement('div');

      brand.className=
        'wa-brand-title';

      brand.textContent='ĐĂNG NHẬP GHI CHỈ SỐ NƯỚC';
      const logo=document.createElement('img');
      logo.className='wa-brand-logo';
      logo.src='/ghi-so-nuoc/icon-module-v2/pwa-icon-512.png';
      logo.alt='Ghi chỉ số nước';
      logo.width=218;logo.height=218;
      brandBox.appendChild(logo);


      brandBox.appendChild(
        brand
      );


      const sub=
        card.querySelector(
          '.wa-sub'
        );


      if(sub){

        brandBox.appendChild(
          sub
        );

      }


      card.insertBefore(
        brandBox,
        card.firstChild
      );

    }else{

      /* Sau khi Auth đổi mode,
         .wa-sub được tạo lại.
         Đưa lại vào header. */

      const children=
        Array.from(
          card.children
        );


      const sub=
        children.find(
          function(node){

            return (
              node &&
              node.classList &&
              node.classList.contains(
                'wa-sub'
              )
            );

          }
        );


      if(sub){

        brandBox.appendChild(
          sub
        );

      }

    }


    const heading=brandBox.querySelector('.wa-brand-title');
    const title=isChange?'ĐỔI MẬT KHẨU':'ĐĂNG NHẬP GHI CHỈ SỐ NƯỚC';
    if(heading&&heading.textContent!==title)heading.textContent=title;

    /* =====================================================
     * TẠO THANH TAB
     * =================================================== */

    let tabs=
      card.querySelector(
        '.wa-tabs'
      );


    if(!tabs){

      tabs=
        document.createElement(
          'div'
        );


      tabs.className=
        'wa-tabs';


      tabs.innerHTML=`

        <button
          class="wa-tab wa-tab-change"
          type="button">
          ĐỔI MẬT KHẨU
        </button>

        <button
          class="wa-tab wa-tab-login"
          type="button">
          ĐĂNG NHẬP
        </button>

      `;


      const msg=
        card.querySelector(
          '.wa-msg'
        );


      if(msg){

        card.insertBefore(
          tabs,
          msg
        );

      }else{

        card.appendChild(
          tabs
        );

      }


      /* ===============================================
       * TAB ĐĂNG NHẬP
       * ============================================= */

      tabs
        .querySelector(
          '.wa-tab-login'
        )
        .addEventListener(
          'click',
          function(){

            const liveCard=
              document.querySelector(
                '#waterAuthGate .wa-card'
              );


            if(!liveCard)return;


            /* Nếu đang ở màn đổi mật khẩu
               thì chuyển về đăng nhập */

            const back=
              liveCard.querySelector(
                '#waterAuthBackLogin'
              );


            if(back){

              back.click();

              return;

            }


            /* Nếu đang ở màn đăng nhập
               thì thực hiện đăng nhập */

            const login=
              liveCard.querySelector(
                '#waterAuthLogin'
              );


            if(login&&!login.disabled){

              login.click();

            }

          }
        );


      /* ===============================================
       * TAB ĐỔI MẬT KHẨU
       * ============================================= */

      tabs
        .querySelector(
          '.wa-tab-change'
        )
        .addEventListener(
          'click',
          function(){

            const liveCard=
              document.querySelector(
                '#waterAuthGate .wa-card'
              );


            if(!liveCard)return;


            /* Nếu đã ở màn đổi mật khẩu
               thì không làm gì */

            if(
              liveCard.querySelector(
                '#waterAuthSavePassword'
              )
            ){

              return;

            }


            const change=
              liveCard.querySelector(
                '#waterAuthChangeMode'
              );


            if(change){

              change.click();

            }

          }
        );

    }


    /* =====================================================
     * ĐƯA TAB VỀ ĐÚNG VỊ TRÍ
     * =================================================== */

    const msg=
      card.querySelector(
        '.wa-msg'
      );


    if(
      msg &&
      tabs.nextElementSibling !== msg
    ){

      card.insertBefore(
        tabs,
        msg
      );

    }


    /* =====================================================
     * TRẠNG THÁI TAB ACTIVE
     * =================================================== */

    const loginTab=
      tabs.querySelector(
        '.wa-tab-login'
      );


    const changeTab=
      tabs.querySelector(
        '.wa-tab-change'
      );


    const originalLogin=card.querySelector('#waterAuthLogin');
    if(loginTab){
      const busy=!!(originalLogin&&originalLogin.disabled);
      if(loginTab.disabled!==busy)loginTab.disabled=busy;
      const label=busy?'ĐANG KIỂM TRA...':'ĐĂNG NHẬP';
      if(loginTab.textContent.trim()!==label)loginTab.textContent=label;
      loginTab.classList.toggle(
        'active',
        !isChange
      );

    }


    if(changeTab){

      changeTab.classList.toggle(
        'active',
        isChange
      );

    }

  }


  /* =========================================================
   * THEO DÕI AUTH V3 RENDER LẠI GIAO DIỆN
   * ======================================================= */

  const observer=
    new MutationObserver(
      function(){

        requestAnimationFrame(
          enhance
        );

      }
    );


  function start(){

    observer.observe(
      document.documentElement,
      {
        childList:true,
        subtree:true,
        attributes:true,
        attributeFilter:['disabled']
      }
    );


    enhance();

  }


  if(
    document.readyState ===
    'loading'
  ){

    document.addEventListener(
      'DOMContentLoaded',
      start,
      {
        once:true
      }
    );

  }else{

    start();

  }


  window.WATER_AUTH_COMPACT_TABS_BUILD=
    BUILD;

})();
