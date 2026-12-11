/* TEST ONLY — no live service, no persistence */
(function(root){
const P='TEST-QLDH',clone=x=>JSON.parse(JSON.stringify(x)),oknum=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const labels={CHECK:'Cần kiểm tra',REPAIR:'Cần sửa chữa',REPLACE:'Cần thay thế',ISSUE:'Cần xử lý',DONE:'Đã xử lý'};
function check(b,m){if(!b)throw Error(m)}
function time(v){const n=Date.parse(v);check(Number.isFinite(n),'Thời điểm không hợp lệ');return n}
function seed(){return {project:P,serial:0,keys:{},cases:[],meters:[
['P10401','P1','0401','NV01',350,12,'LOW',100],
['P10402','P1','0402','NV01',185,185,'',null],
['P20403','P2','0403','NV02',100,145,'HIGH',80],
['P20404','P2','0404','NV02',210,220,'',190],
['P30405','P3','0405','NV01',90,100,'',50]
].map((x,i)=>({id:x[0],tower:x[1],floor:'04',apt:x[2],staff:x[3],prev:x[4],current:x[5],flag:x[6],start:x[7],period:i===4?'11/2026':'12/2026',before:i===4?'2026-10-16T08:00:00+07:00':'2026-11-16T08:00:00+07:00',after:i===4?'2026-11-16T08:00:00+07:00':'2026-12-11T08:00:00+07:00',locked:i===4,official:i===4?10:null,prevPhoto:x[0]+'-TRUOC',photo:x[0]+'-NAY'}))}}
function apply(s,a,role){
 check(s.project===P&&a.project===P,'Sai dự án');check(['BQL','NV01','NV02'].includes(role),'Không có quyền');check(typeof a.key==='string'&&a.key,'Thiếu khóa yêu cầu');time(a.at);
 const sig=JSON.stringify([role,a]);if(Object.prototype.hasOwnProperty.call(s.keys,a.key)){check(s.keys[a.key]===sig,'Xung đột khóa');return clone(s)}
 const n=clone(s),m=n.meters.find(x=>x.id===a.meter);check(m,'Không có đồng hồ');let h=n.cases.find(x=>x.meter===m.id&&x.physical!=='DONE');
 if(a.type==='TRANSFER'||a.type==='REPORT'){
 check(a.type==='TRANSFER'?role==='BQL'&&!m.locked&&!!m.flag:role===m.staff,'Không có quyền hoặc không có cảnh báo');
 const ref=a.type==='TRANSFER'?m.id+'|'+m.period+'|'+m.photo:'REPORT|'+a.photo;
 const existing=n.cases.find(x=>x.meter===m.id&&x.refs.includes(ref));
 if(existing){n.keys[a.key]=sig;return n}
 if(a.type==='REPORT')check(a.photo&&a.reason,'Thiếu ảnh/hiện trạng');
 if(!h){h={id:'HS'+(++n.serial),meter:m.id,staff:m.staff,physical:'CHECK',data:'WAIT',sources:[],refs:[],evidence:[],events:[],opened:a.at,reason:a.reason||m.flag,audit:[]};n.cases.push(h)}
 h.refs.push(ref);if(!h.sources.includes(a.type))h.sources.push(a.type);
 if(a.type==='REPORT'){h.evidence.push({kind:'Báo hỏng',photo:a.photo,reading:a.reading,at:a.at});h.reason=a.reason;if(!oknum(a.reading))h.data='ISSUE'}
 }else{
 h=n.cases.find(x=>x.id===a.incident&&x.meter===m.id);check(h&&h.physical!=='DONE'&&h.staff===role,'Hồ sơ đã đóng hoặc không được giao');
 if(a.type==='DIAGNOSE'){
 check(h.physical==='CHECK'&&['NORMAL','REPAIR','REPLACE'].includes(a.outcome)&&a.photo,'Thiếu kết quả/ảnh kiểm tra');
 h.evidence.push({kind:'Kiểm tra',photo:a.photo,reading:a.reading,at:a.at});h.data=oknum(a.reading)?'OK':'ISSUE';h.plan=a.outcome;
 h.physical=a.outcome==='NORMAL'?(h.data==='OK'?'DONE':'CHECK'):a.outcome;
 }else if(a.type==='REPAIR'){
 check(h.physical==='REPAIR'&&a.photo,'Thiếu ảnh sau sửa');h.evidence.push({kind:'Sau sửa',photo:a.photo,reading:a.reading,at:a.at});
 h.data=oknum(a.reading)&&a.unchanged===true?'OK':'ISSUE';h.issue=h.data==='ISSUE'?'Bộ đếm đặt lại hoặc ảnh chưa hợp lệ':'';
 if(h.data==='OK')h.physical='DONE';
 }else if(a.type==='REPLACE'){
 check(h.physical==='REPLACE','Chưa có phương án thay');const o=a.old,v=a.newer;
 check(o&&v&&o.photo&&v.photo&&o.photo!==v.photo&&a.event&&o.final===true,'Thiếu chứng cứ tháo/lắp cuối');
 check(time(o.at)<time(v.at)&&time(v.at)<=time(a.at),'Sai thứ tự tháo/lắp');
 check(!n.cases.some(x=>x.meter===m.id&&x.events.some(y=>y.id===a.event||y.old.photo===o.photo||y.newer.photo===v.photo)),'Sự kiện/ảnh đã áp dụng');
 h.evidence.push({...o,kind:'Tháo cũ'},{...v,kind:'Lắp mới'});
 h.data=oknum(o.reading)&&oknum(v.reading)?'OK':'ISSUE';h.issue=h.data==='ISSUE'?'AI chưa đọc được chỉ số tháo/lắp':'';
 if(h.data==='OK'){h.events.push({id:a.event,old:clone(o),newer:clone(v)});h.physical='DONE'}
 }else throw Error('Thao tác không hợp lệ');
 }
 h.audit.push({type:a.type,by:role,at:a.at});if(h.physical==='DONE')h.closed=a.at;n.keys[a.key]=sig;return n;
}
function result(s,m){
 const fail=reason=>({state:'ISSUE',usage:null,A:null,reason});
 if(m.locked)return {state:'LOCKED',usage:m.official,A:null,reason:'Kỳ khóa — giữ nguyên'};
 if(!oknum(m.prev)||!oknum(m.current))return fail('Thiếu chỉ số');
 const lo=time(m.before),hi=time(m.after);if(lo>=hi)return fail('Sai thứ tự kỳ');
 const hs=s.cases.filter(x=>x.meter===m.id),pending=hs.find(x=>x.physical!=='DONE'&&(x.refs.some(r=>r.startsWith(m.id+'|'+m.period+'|'))||time(x.opened)<=hi));
 if(pending)return {state:pending.data==='ISSUE'?'ISSUE':'WAIT',usage:null,A:null,reason:pending.issue||labels[pending.physical]};
 let A=0,last=m.prev,t=lo,events=[];
 for(const x of hs.flatMap(h=>h.events)){
 const o=time(x.old.at),v=time(x.newer.at);
 if(o>=v)return fail('Sai thứ tự sự kiện');
 if(o===lo||v===lo||o===hi||v===hi||(o<lo&&v>lo)||(o<hi&&v>hi))return fail('Giao ranh giới kỳ — cần xác định thứ tự');
 if(o>lo&&v<hi)events.push(x)
 }
 events.sort((a,b)=>time(a.old.at)-time(b.old.at));const ids=new Set();
 for(const x of events){if(ids.has(x.id)||!oknum(x.old.reading)||!oknum(x.newer.reading)||time(x.old.at)<=t||x.old.reading<last)return fail('Trùng sự kiện hoặc đoạn tiêu thụ không hợp lệ');ids.add(x.id);A+=x.old.reading-x.newer.reading;last=x.newer.reading;t=time(x.newer.at)}
 if(m.current<last)return fail('Chỉ số giảm chưa giải thích được');
 const usage=+(m.current-m.prev+A).toFixed(4);
 if(m.flag==='HIGH'||(m.flag==='LOW'&&!events.length))return {...fail('Cảnh báo còn bất thường — đối chiếu'),candidate:usage,A};
 return {state:'VALID',usage,A,reason:events.length?'Đã điều chỉnh':'Bình thường'};
}
function group(h){return h.physical==='DONE'?'DONE':h.data==='ISSUE'?'ISSUE':h.physical}
root.QLDH={P,seed,apply,result,group,labels};
})(globalThis);