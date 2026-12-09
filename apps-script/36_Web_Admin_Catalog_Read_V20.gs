/**
 * Read-only catalog endpoint for Web Admin V2.
 * Add to existing Apps Script and route cataloglist from waterBqlActionV20_.
 * Uses existing server-side manager guard before this function is called.
 */
function waterBqlCatalogListV20_(p,g,requestId){
  if(!g||!g.ok||['quan ly','bql','admin','quan tri','administrator'].indexOf(waterBqlNormV20_(g.role||(g.staff&&g.staff.quyen)))<0)throw new Error('Không có quyền Quản lý/BQL.');
  const ss=waterOpenProject_(g.projectId),info=ss.getSheetByName('THONG_TIN_DU_AN'),sh=ss.getSheetByName('DANH_MUC_DONG_HO');
  if(!info||!sh)throw new Error('Thiếu sheet thông tin hoặc danh mục đồng hồ.');
  const a=info.getRange('A2:M2').getDisplayValues()[0];
  if(String(a[0]||'').trim().toUpperCase()!==String(g.projectId).toUpperCase())throw new Error('Mã dự án trong CSDL không khớp.');
  const n=Math.min(4000,Math.max(0,sh.getMaxRows()-2));
  const values=n?sh.getRange(3,2,n,6).getDisplayValues():[];
  const catalog=[];
  values.forEach(function(r){const tower=String(r[0]||'').trim(),floor=String(r[1]||'').trim(),apartment=String(r[2]||'').trim(),meter=String(r[3]||'').trim(),qr=String(r[5]||'').trim();if(!tower&&!floor&&!apartment&&!meter)return;catalog.push({tower:tower,floor:floor,apartment:apartment,meter:meter,qr:qr});});
  return {type:'WATER_BQL_ACTION_RESULT',requestId:requestId,ok:true,projectId:g.projectId,info:{name:a[1],address:a[2],unit:a[3],manager:a[4],status:a[5],startDay:a[6],endDay:a[7],notes:a[9],avgMonths:a[12]},catalog:catalog};
}