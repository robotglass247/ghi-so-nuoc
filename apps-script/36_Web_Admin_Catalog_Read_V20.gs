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
  return {type:'WATER_BQL_ACTION_RESULT',requestId:requestId,ok:true,projectId:g.projectId,info:{name:a[1],address:a[2],unit:a[3],manager:a[4],status:a[5],startDay:a[6],endDay:a[7],notes:a[9],avgMonths:a[12],imageUrl:a[11]},catalog:catalog};
}

/** Project image read/upload with existing manager and registry isolation checks. */
function waterWebProjectImageContextV20_(g){
  if(!g||!g.ok||['quan ly','bql','admin','quan tri','administrator'].indexOf(waterBqlNormV20_(g.role||(g.staff&&g.staff.quyen)))<0)throw new Error('Không có quyền Quản lý/BQL.');
  const ss=waterOpenProject_(g.projectId),info=ss.getSheetByName('THONG_TIN_DU_AN');
  if(!info||String(info.getRange('A2').getDisplayValue()).trim().toUpperCase()!==String(g.projectId).toUpperCase())throw new Error('Mã dự án không khớp.');
  const reg=SpreadsheetApp.openById(V20_PACKAGE.REGISTRY_ID).getSheetByName(V20_PACKAGE.REGISTRY_TAB),row=v20PackageFindRegistryRow_(g.projectId,reg);
  if(!row)throw new Error('Không tìm thấy dự án trong Registry.');
  const r=reg.getRange(row,1,1,11).getDisplayValues()[0],folderId=String(r[9]||'').trim();
  if(String(r[2]||'').trim()!==ss.getId()||!folderId)throw new Error('CSDL không khớp Registry.');
  const folder=DriveApp.getFolderById(folderId);
  if(!v20PackageHasParent_(folder,V20_PACKAGE.PROJECTS_FOLDER_ID)||!v20PackageHasParent_(DriveApp.getFileById(ss.getId()),folderId))throw new Error('Không xác minh được thư mục dự án.');
  return {info:info,folder:folder};
}
function waterWebProjectImageV20_(p,g,requestId,action){
  const ctx=waterWebProjectImageContextV20_(g),cell=ctx.info.getRange('L2');
  const result={type:'WATER_BQL_ACTION_RESULT',requestId:requestId,ok:true,projectId:g.projectId};
  if(action==='projectimageget'){
    const url=String(cell.getDisplayValue()||'').trim();result.imageUrl=url;result.imageData='';
    const m=url.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)(?:\/|$)/);
    if(!m)return result;
    const f=DriveApp.getFileById(m[1]),mime=f.getMimeType();
    if(!v20PackageHasParent_(f,ctx.folder.getId())||!['image/jpeg','image/png','image/webp'].includes(mime)||f.getSize()>1050000)return result;
    result.imageData='data:'+mime+';base64,'+Utilities.base64Encode(f.getBlob().getBytes());
    return result;
  }
  if(action!=='projectimagesave')throw new Error('Thao tác không hợp lệ.');
  const raw=String(p.imageData||'');
  if(raw.length>1400000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(raw))throw new Error('Ảnh JPEG không hợp lệ hoặc quá lớn.');
  const bytes=Utilities.base64Decode(raw.slice('data:image/jpeg;base64,'.length));
  if(bytes.length<4||bytes.length>1050000||(bytes[0]&255)!==255||(bytes[1]&255)!==216||(bytes[2]&255)!==255)throw new Error('Dữ liệu ảnh không hợp lệ.');
  const lock=LockService.getScriptLock();if(!lock.tryLock(10000))throw new Error('Hệ thống đang bận.');
  let file=null,committed=false;
  try{
    if(String(cell.getDisplayValue()||'')!==String(p.expectedImageUrl||''))throw new Error('Ảnh đã được cập nhật ở phiên khác. Làm mới danh mục rồi thử lại.');
    const name='ANH_DU_AN_'+String(g.projectId).replace(/[^A-Z0-9_-]/g,'')+'_'+Utilities.getUuid()+'.jpg';
    file=ctx.folder.createFile(Utilities.newBlob(bytes,'image/jpeg',name));
    const url='https://drive.google.com/file/d/'+file.getId()+'/view';
    cell.setValue(url);committed=true;SpreadsheetApp.flush();
    result.imageUrl=url;return result;
  }catch(e){if(file&&!committed){try{file.setTrashed(true)}catch(_){}}throw e}
  finally{lock.releaseLock()}
}
