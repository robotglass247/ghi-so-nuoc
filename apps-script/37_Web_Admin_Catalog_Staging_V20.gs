/**
 * DM01 staging only. Does not touch DANH_MUC_DONG_HO, readings, QR or triggers.
 * Called only after waterBqlRequireManagerV20_ validates session and project.
 */
function waterWebCatalogStageRowsV20_(raw){
  raw=String(raw||'');if(!raw||raw.length>500000)throw Error('Danh sách không hợp lệ hoặc quá lớn.');
  let items;try{items=JSON.parse(raw)}catch(e){throw Error('Dữ liệu danh mục không hợp lệ.')}
  if(!Array.isArray(items)||!items.length||items.length>4000)throw Error('Danh sách phải từ 1 đến 4.000 dòng.');
  const seen=new Set();
  return items.map(function(r,i){
    const clean=v=>typeof v==='string'?v.trim().toUpperCase():'';
    const t=clean(r&&r.tower),f=clean(r&&r.floor),a=clean(r&&r.apartment);
    if(!/^[A-Z0-9]{1,12}$/.test(t)||!(/^\d{2}$/.test(f)||(/^[A-Z0-9]{1,8}$/.test(f)&&/[A-Z]/.test(f)))||!/^\d{2}$/.test(a)||Number(a)<1)throw Error('Dòng '+(i+1)+': mã vị trí không hợp lệ.');
    const m=t+'.'+f+a;
    if(seen.has(m))throw Error('Trùng mã đồng hồ: '+m);seen.add(m);
    return [t,f,a,m];
  });
}
function waterWebCatalogStageMergeV20_(prior,rows){
  const codes=new Map(),keys=new Map();
  prior.forEach(function(r){
    const k=r.slice(0,3).join('|'),m=r[3];
    if(!m||m!==r[0]+'.'+r[1]+r[2]||codes.has(m)||keys.has(k))throw Error('Bảng chờ duyệt có dữ liệu bất thường. Không ghi đè.');
    codes.set(m,k);keys.set(k,m);
  });
  let existing=0;const added=[];
  rows.forEach(function(r){
    const k=r.slice(0,3).join('|'),m=r[3];
    if(codes.has(m)||keys.has(k)){if(codes.get(m)!==k||keys.get(k)!==m)throw Error('Xung đột mã '+m);existing++;return;}
    codes.set(m,k);keys.set(k,m);added.push(r);
  });
  if(prior.length+added.length>4000)throw Error('Bảng danh mục chờ duyệt vượt 4.000 dòng.');
  return {added:added,existing:existing};
}
function waterWebCatalogStageSaveV20_(p,g,requestId){
  if(!g||!g.ok||['quan ly','bql','admin','quan tri','administrator'].indexOf(waterBqlNormV20_(g.role||(g.staff&&g.staff.quyen)))<0)throw Error('Không có quyền Quản lý/BQL.');
  const rows=waterWebCatalogStageRowsV20_(p.rows),ss=waterOpenProject_(g.projectId),info=ss.getSheetByName('THONG_TIN_DU_AN');
  if(!info||String(info.getRange('A2').getDisplayValue()).trim().toUpperCase()!==String(g.projectId).toUpperCase())throw Error('Mã dự án không khớp.');
  const sheetName='DM01_DANH_MUC_CHO_DUYET',header=['TOA','TANG','CAN_HO','MA_DONG_HO_DU_KIEN','TRANG_THAI','NGUOI_LUU','NGAY_LUU'];
  const lock=LockService.getScriptLock();if(!lock.tryLock(10000))throw Error('Hệ thống đang bận.');
  try{
    let sh=ss.getSheetByName(sheetName);
    if(sh&&sh.getLastRow()&&JSON.stringify(sh.getRange(1,1,1,header.length).getDisplayValues()[0])!==JSON.stringify(header))throw Error('Cấu trúc bảng chờ duyệt không đúng. Không ghi đè.');
    const last=sh?sh.getLastRow():0;
    if(last>4001)throw Error('Bảng chờ duyệt vượt giới hạn.');
    const prior=last>1?sh.getRange(2,1,last-1,4).getDisplayValues():[];
    const merge=waterWebCatalogStageMergeV20_(prior,rows);
    if(!sh){sh=ss.insertSheet(sheetName);sh.setFrozenRows(1);}
    if(!last)sh.getRange(1,1,1,header.length).setValues([header]);
    if(merge.added.length){
      const start=Math.max(2,last+1),end=start+merge.added.length-1;
      if(end>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),end-sh.getMaxRows());
      // Text values preserve leading zeros; actor cannot create spreadsheet formulas.
      const actor=String(g.staffCode||(g.staff&&g.staff.ma)||'QUAN_LY').replace(/[^A-Za-z0-9_.-]/g,'').slice(0,80);
      const now=new Date().toISOString();
      const vals=merge.added.map(r=>r.concat(['CHO_DUYET','NV:'+actor,now]));
      sh.getRange(start,1,vals.length,7).setNumberFormat('@').setValues(vals);
      SpreadsheetApp.flush();
    }
    return {type:'WATER_BQL_ACTION_RESULT',ok:true,requestId:requestId,projectId:g.projectId,sheet:sheetName,added:merge.added.length,existing:merge.existing};
  }finally{lock.releaseLock()}
}
