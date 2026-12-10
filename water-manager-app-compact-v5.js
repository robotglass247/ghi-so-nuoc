/* V20 App only. Route only the existing embedded management iframe. */
(function(){'use strict';
const BUILD='water-manager-app-stats-v5-recapture-20261210';
const d=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'src');
if(!d||!d.get||!d.set){console.error('[WATER APP STATS] iframe src unavailable');return;}
Object.defineProperty(HTMLIFrameElement.prototype,'src',{
 configurable:d.configurable,enumerable:d.enumerable,get:d.get,
 set:function(v){let target=v;try{const u=new URL(String(v),location.href);if(this.id==='waterManagerEmbedFrame'&&u.origin===location.origin&&u.pathname.endsWith('/quan-ly-v20-r6.html')&&u.searchParams.get('from')==='app'&&u.searchParams.get('embed')==='1'){u.pathname=u.pathname.replace(/quan-ly-v20-r6\.html$/,'quan-ly-app-v20-stats-v5.html');u.searchParams.set('appstats','20261210-10');target=u.href;}}catch(e){}return d.set.call(this,target);}
});
window.WATER_APP_READ_PENDING_V4=async function(project){
 const pid=String(window.WATER_PROJECT_ID||'').trim().toUpperCase();
 if(!pid||String(project).trim().toUpperCase()!==pid||typeof db==='undefined'||!db||db.name!=='water_meter_v6_'+pid||typeof dbAll!=='function')throw Error('Chưa mở được hàng chờ của dự án.');
 const list=await dbAll();let errors={};try{errors=JSON.parse(localStorage.getItem('water_queue_reject_v4:'+pid)||'{}')||{};}catch(e){}
 return list.map(r=>{let f=errors[String(r.clientId||'')];if(f&&((f.meter&&String(f.meter)!==String(r.meter))||(f.capturedAt&&String(f.capturedAt)!==String(r.capturedAt))))f=null;let p='';try{p=capturePeriod(r.capturedAt);}catch(e){}return {meter:String(r.meter||''),clientId:String(r.clientId||''),period:p,capturedAt:String(r.capturedAt||''),reason:f?String(f.title||''):'',image:r.image instanceof Blob?r.image:null};});
};
window.WATER_MANAGER_APP_COMPACT_BUILD=BUILD;
})();
