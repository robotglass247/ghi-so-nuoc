/**
 * V3.02 queue-only review. Additive; existing AI promotion and normal BQL actions unchanged.
 * Deploy with PATCH_43_Queue_Review_V302.txt. Never treats a queue record as official usage.
 */
function waterQR302Text_(v){return String(v==null?'':v).trim();}
function waterQR302Number_(v){if(typeof v!=='number'&&typeof v!=='string'||String(v).trim()==='')return null;const s=String(v).trim().replace(',','.');if(!/^\d+(?:\.\d{1,4})?$/.test(s))return null;const n=Number(s);return Number.isFinite(n)&&n>=0?n:null;}
function waterQR302Time_(v){return v instanceof Date?v.getTime():Date.parse(v);}
function waterQR302Key_(v){return waterBqlMeterKeyV20_(v);}
function waterQR302Hash_(v){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(v),Utilities.Charset.UTF_8).map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');}
function waterQR302Last_(sh){const max=sh.getMaxRows();if(max<2)return 1;const b=sh.getRange(max,6);if(waterQR302Text_(b.getDisplayValue()))return max;const x=b.getNextDataCell(SpreadsheetApp.Direction.UP);return x.getRow()>1&&waterQR302Text_(x.getDisplayValue())?x.getRow():1;}
function waterQR302PeriodScore_(p){return Number(p.slice(3))*12+Number(p.slice(0,2));}
function waterQR302Latest_(entries,p){
 const map=new Map();
 for(const e of entries){const r=e.r,k=waterQR302Key_(r[5]);if(!k||waterBqlCanonPeriodV20_(r[1])!==p)continue;
  const old=map.get(k),t=waterQR302Time_(r[0]),ot=old?waterQR302Time_(old.r[0]):NaN;
  if(!old||(Number.isFinite(t)&&Number.isFinite(ot)?t>ot||t===ot&&e.row>old.row:e.row>old.row))map.set(k,e);
 }
 return [...map.values()];
}
function waterQR302Problem_(r){
 const status=waterQR302Text_(r[14]),process=waterQR302Text_(r[20]),chosen=waterQR302Text_(r[25]);
 if(!waterQR302Text_(r[18])||!waterQR302Text_(r[17])||waterQR302Text_(r[19])!=='ĐÃ ĐỒNG BỘ')return false;
 if(/CHỜ AI|ĐANG AI/.test(process)||/TRÙNG - CHỜ DỌN|ĐÃ DỌN|BẢN CHÍNH|ĐÃ CÓ BẢN CHÍNH/.test(chosen))return false;
 return /CẦN KIỂM TRA|YÊU CẦU CHỤP LẠI/.test(status+' '+process)||/GIỮ CẢ HAI ẢNH|GIỮ ẢNH ĐỂ ĐỐI CHIẾU/.test(chosen);
}
function waterQR302Reason_(r){
 const p=waterQR302Number_(r[6]),c=waterQR302Number_(r[7]),s=waterQR302Text_(r[14])+' '+waterQR302Text_(r[20]);
 if(/YÊU CẦU CHỤP LẠI/.test(s))return 'Yêu cầu chụp lại – chưa có bản chính';
 if(c!==null&&p!==null&&c<p)return 'Chỉ số kỳ này nhỏ hơn kỳ trước – chưa có bản chính';
 if(c===null)return 'AI chưa đọc được chỉ số – chưa có bản chính';
 if(p===null)return 'Thiếu chỉ số kỳ trước – chưa có bản chính';
 return 'Ảnh cần đối chiếu – chưa có bản chính';
}
function waterQR302Read_(ss,p){
 const q=ss.getSheetByName(WATER_BQL_V20.QUEUE_SHEET);
 if(!q)return {q:null,months:[],period:p,latest:[]};
 const last=waterQR302Last_(q),months=new Set(),entries=[];
 if(last<2)return {q,months:[],period:p,latest:[]};
 const periods=q.getRange(2,2,last-1,1).getDisplayValues().map(a=>waterBqlCanonPeriodV20_(a[0]));
 for(const x of periods)if(x)months.add(x);
 const all=[...months].sort((a,b)=>waterQR302PeriodScore_(b)-waterQR302PeriodScore_(a));
 const selected=p||all[0]||'';
 // Read only contiguous runs of the selected period; cap to fail explicitly, never silently truncate.
 let selectedCount=0;
 for(let i=0;i<periods.length;){if(periods[i]!==selected){i++;continue;}const start=i;while(i<periods.length&&periods[i]===selected)i++;const n=i-start;selectedCount+=n;if(selectedCount>30000)throw Error('Hàng đợi kỳ ghi quá lớn, cần phân trang xử lý.');const v=q.getRange(start+2,1,n,27).getValues();v.forEach((r,j)=>entries.push({row:start+2+j,r}));}
 return {q,months:all,period:selected,latest:waterQR302Latest_(entries,selected)};
}
function waterQR302Project_(entries,main,p,tz){
 const existing=new Set(main.filter(r=>waterBqlCanonPeriodV20_(r.period||p)===p).map(r=>waterQR302Key_(r.meter)));
 const result=[];
 for(const e of entries){const r=e.r;if(existing.has(waterQR302Key_(r[5]))||!waterQR302Problem_(r))continue;
  const previous=waterQR302Number_(r[6]),current=waterQR302Number_(r[7]);
  const d=r[0] instanceof Date?Utilities.formatDate(r[0],tz,'dd/MM/yyyy HH:mm:ss'):waterQR302Text_(r[0]);
  result.push({sheetRow:0,queueRow:e.row,queueOnly:true,queueToken:waterQR302Hash_(r),timestamp:d,period:p,tower:waterQR302Text_(r[2]),floor:waterQR302Text_(r[3]),apartment:waterQR302Text_(r[4]),meter:waterQR302Text_(r[5]),previous:previous===null?'':previous,current:current===null?'':current,consumption:'',image:waterQR302Text_(r[9]),fileId:waterQR302Text_(r[17]),clientId:waterQR302Text_(r[18]),staffCode:waterQR302Text_(r[10]),staffName:waterQR302Text_(r[11]),confidence:waterQR302Number_(r[13])??'',aiStatus:'CẦN KIỂM TRA',aiProcessStatus:waterQR302Text_(r[20]),syncStatus:waterQR302Text_(r[19]),assessment:waterQR302Reason_(r),aiNote:waterQR302Text_(r[15]),reviewNote:'',checked:false,reviewResult:'',needsReview:true});
 }
 return result;
}
function waterQueueReviewDataV302_(p,g,requestId){
 const ss=waterOpenProject_(g.projectId),requested=waterBqlCanonPeriodV20_(p.period),known=waterQR302Text_(p.knownVersion);
 let parts=[];try{if(known.startsWith('QR302:'))parts=JSON.parse(decodeURIComponent(known.slice(6)));}catch(e){parts=[];}
 const baseReq=Object.assign({},p,{knownVersion:parts[0]||''});
 let d=waterBqlDataV20_(baseReq,g,requestId);
 if(!d||d.ok!==true)return d;
 let selected=requested||waterBqlCanonPeriodV20_(d.period)||'';
 let read=waterQR302Read_(ss,selected);
 if(!requested&&read.months[0]&&(!selected||waterQR302PeriodScore_(read.months[0])>waterQR302PeriodScore_(selected))){
  selected=read.months[0];read=waterQR302Read_(ss,selected);
  d=waterBqlDataV20_(Object.assign({},p,{period:selected,knownVersion:''}),g,requestId);
 }
 selected=selected||read.period;
 const qHash=waterQR302Hash_([selected,read.months,read.latest.map(e=>e.r)]);
 const same=parts[1]===qHash&&parts[2]===selected;
 if(d.unchanged===true&&same&&parts[0]&&d.version===parts[0])return Object.assign({},d,{version:known,period:selected,queueReviewVersion:'302'});
 if(d.unchanged===true)d=waterBqlDataV20_(Object.assign({},p,{period:selected,knownVersion:''}),g,requestId);
 if(!d||d.ok!==true||!Array.isArray(d.rows))throw Error('API bản chính chưa trả dữ liệu đầy đủ.');
 if(d.rows.length>=WATER_BQL_V20.MAX_ROWS_RETURN)throw Error('Danh sách bản chính chạm giới hạn; cần phân trang trước khi ghép hàng đợi.');
 const tz=ss.getSpreadsheetTimeZone()||'Asia/Ho_Chi_Minh',extra=waterQR302Project_(read.latest,d.rows,selected,tz);
 const version=d.version?'QR302:'+encodeURIComponent(JSON.stringify([d.version,qHash,selected])):'';
 return Object.assign({},d,{period:selected,months:[...new Set([...(d.months||[]),...read.months])].sort((a,b)=>waterQR302PeriodScore_(b)-waterQR302PeriodScore_(a)),rows:d.rows.concat(extra),version,unchanged:false,queueReviewVersion:'302',queueOnlyCount:extra.length});
}
function waterQR302Restore_(range,values,formulas){range.setValues([values.map((v,i)=>formulas[i]||v)]);}
function waterQueueReviewResolveV302_(p,g,requestId){
 const period=waterBqlCanonPeriodV20_(p.period),meter=waterQR302Text_(p.meter),client=waterQR302Text_(p.clientId),token=waterQR302Text_(p.queueToken),op=waterQR302Text_(p.operation),note=waterBqlCleanNoteV20_(p.note);
 if(!period||!meter||!client||!token||!['edit','confirm','recapture'].includes(op))throw Error('Yêu cầu xử lý hàng đợi không hợp lệ.');
 if(op==='edit'&&!note)throw Error('Cần ghi lý do chỉnh sửa.');
 const lock=LockService.getScriptLock();if(!lock.tryLock(20000))throw Error('Hệ thống đang xử lý, hãy thử lại.');
 try{
  const ss=waterOpenProject_(g.projectId),main=ss.getSheetByName(WATER_BQL_V20.MAIN_SHEET),audit=ss.getSheetByName(WATER_BQL_V20.AUDIT_SHEET);
  if(!main||!audit||audit.getRange('A1').getDisplayValue()!=='Thời gian sửa')throw Error('Thiếu bảng chính hoặc nhật ký.');
  if(waterBqlFindMainRowV20_(main,period,meter))throw Error('Đã có bản chính mới; làm mới để xử lý theo quy trình hiện tại.');
  const read=waterQR302Read_(ss,period),e=read.latest.find(x=>waterQR302Key_(x.r[5])===waterQR302Key_(meter));
  if(!e||!waterQR302Problem_(e.r)||waterQR302Text_(e.r[18])!==client||waterQR302Hash_(e.r)!==token)throw Error('Ảnh hoặc trạng thái đã thay đổi. Làm mới danh sách.');
  const r=e.r,actor=waterBqlActorV20_(g),oldReading=waterQR302Number_(r[7]);
  if(op==='recapture'){
   const q=read.q,rg=q.getRange(e.row,15,1,12),original=rg.getValues()[0],f=rg.getFormulas()[0],next=original.slice();
   next[0]='YÊU CẦU CHỤP LẠI';next[1]='BQL yêu cầu chụp lại: '+(note||'Ảnh/chỉ số cần đối chiếu.');next[6]='YÊU CẦU CHỤP LẠI';
   try{rg.setValues([next]);SpreadsheetApp.flush();waterBqlAuditV20_(ss,r,g,'BQL_QUEUE_RECAPTURE',oldReading,oldReading,note||'Yêu cầu chụp lại',{queueRow:e.row,clientId:client});}
   catch(err){waterQR302Restore_(rg,original,f);SpreadsheetApp.flush();throw err;}
   return {type:'WATER_BQL_ACTION_RESULT',requestId,ok:true,queueReviewVersion:'302',projectId:g.projectId,period,meter,operation:op};
  }
  if(typeof layChiSoKyTruoc_!=='function'||typeof waterLinkRowV877_!=='function'||typeof waterNextMainRowV8711_!=='function')throw Error('Backend thiếu hàm liên kết chỉ số gốc.');
  const authoritative=waterQR302Number_(layChiSoKyTruoc_(main,chuanHoaMaDongHo_(r[5]),period,0)),expected=waterQR302Number_(p.newPrevious==null||p.newPrevious===''?r[6]:p.newPrevious),next=op==='confirm'?oldReading:waterQR302Number_(p.newReading);
  if(authoritative===null||expected===null||expected!==authoritative)throw Error('Chỉ số kỳ trước không khớp nguồn gốc. Kiểm tra CHI_SO_DAU/lịch sử trước khi lưu.');
  if(next===null||next<authoritative)throw Error('Chỉ số kỳ này phải lớn hơn hoặc bằng chỉ số kỳ trước.');
  if(!waterQR302Text_(r[9])||!waterQR302Text_(r[17]))throw Error('Thiếu ảnh để đối chiếu.');
  const dest=waterNextMainRowV8711_(main),rg=main.getRange(dest,1,1,34),old=rg.getValues()[0],formulas=rg.getFormulas()[0];
  if(old.slice(0,22).some((v,i)=>i!==6&&i!==8&&v!==''&&v!=null))throw Error('Dòng đích không trống an toàn.');
  const v=r.slice(0,22);v[6]=authoritative;v[7]=next;v[8]=Number((next-authoritative).toFixed(4));v[14]='AI ĐÃ ĐỌC - CHỜ ĐỐI CHIẾU';v[15]=waterQR302Text_(r[15]);v[19]='ĐÃ ĐỒNG BỘ';v[20]='ĐÃ XỬ LÝ';
  try{
   main.getRange(dest,2).setNumberFormat('@');main.getRange(dest,4,1,3).setNumberFormat('@');
   main.getRange(dest,1,1,22).setValues([v]);waterLinkRowV877_(ss,main,dest);main.getRange(dest,7,1,3).setNumberFormat('0.0000');SpreadsheetApp.flush();
   let saved=rg.getValues()[0];
   if(!main.getRange(dest,7).getFormula()||!main.getRange(dest,9).getFormula()||waterQR302Number_(saved[6])!==authoritative||waterQR302Number_(saved[7])!==next||waterQR302Number_(saved[8])!==v[8])throw Error('Công thức chỉ số/tiêu thụ chưa khớp. Chưa chuyển bản chính.');
   if(op==='confirm')waterBqlConfirmV20_(ss,main,dest,saved,actor,note,g);
   else{main.getRange(dest,24).clearContent();main.getRange(dest,26,1,3).setValues([[actor,new Date(),'BQL SỬA CHỈ SỐ: '+note]]);main.getRange(dest,29).clearContent();saved=rg.getValues()[0];main.getRange(dest,30).setValue(waterBqlHashV20_(saved,waterBqlQueueForRowV20_(ss,saved)));waterBqlAuditV20_(ss,r,g,'BQL_QUEUE_EDIT',oldReading,next,note,{queueRow:e.row,clientId:client,mainRow:dest});}
   SpreadsheetApp.flush();
  }catch(err){waterQR302Restore_(rg,old,formulas);SpreadsheetApp.flush();throw err;}
  // Original queue row and every image are retained as evidence. Main record now excludes it from projection.
  return {type:'WATER_BQL_ACTION_RESULT',requestId,ok:true,queueReviewVersion:'302',projectId:g.projectId,period,meter,operation:op,mainRow:dest};
 }finally{lock.releaseLock();}
}
