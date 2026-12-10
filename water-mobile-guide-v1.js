(function(){
'use strict';
const BUILD='20261210-mobile-guide-v3';
const BUTTON_ID='waterMobileGuideOpenV1', DIALOG_ID='waterMobileGuideDialogV1';
const sections=[
 {title:'I. Giới thiệu ứng dụng',intro:'Ứng dụng GHI CHỈ SỐ NƯỚC số hóa công tác ghi nhận, kiểm tra, đối chiếu và quản lý chỉ số tiêu thụ nước tại các tòa nhà, chung cư và khu đô thị.',items:[
 'Nhận diện đồng hồ bằng mã QR; nhân viên chỉ cần chụp ảnh đúng đồng hồ.',
 'Lưu ảnh trên thiết bị khi mất mạng trong quá trình sử dụng; đồng bộ khi có kết nối.',
 'AI tự động đọc chỉ số từ ảnh, hệ thống tính lượng nước tiêu thụ khi dữ liệu hợp lệ.',
 'Cảnh báo bất thường, yêu cầu chụp lại, thống kê tiến độ và tra cứu theo từng đồng hồ, từng kỳ ghi số.',
 'Giảm thời gian ghi số, hạn chế nhập liệu thủ công và hỗ trợ đối chiếu minh bạch.'
 ],flow:['Nhận diện QR','Chụp ảnh','Đồng bộ','AI đọc chỉ số','Tính tiêu thụ','Kiểm tra và xác nhận']},
 {title:'II. Cài đặt App',groups:[
 {title:'Android',steps:['Mở đường dẫn cài đặt đúng dự án bằng Chrome.','Bấm CÀI ICON. Nếu trình duyệt yêu cầu, chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính.','Xác nhận Cài đặt.','Mở biểu tượng GHI CHỈ SỐ NƯỚC trên màn hình điện thoại.'],sample:[['CÀI ICON','primary'],['MỞ APP','outline'],['Cài đặt','primary']]},
 {title:'iPhone / iPad',steps:['Mở đường dẫn cài đặt bằng Safari.','Bấm Chia sẻ, chọn Thêm vào màn hình chính.','Bấm Thêm, sau đó mở App từ biểu tượng trên màn hình chính.']}
 ],note:'Nếu nhận đường dẫn qua Zalo, mở bằng Chrome (Android) hoặc Safari (iPhone/iPad).'},
 {title:'III. Đăng nhập và đổi mật khẩu',groups:[
 {title:'1. Đăng nhập',steps:['Mở App và kiểm tra tên dự án.','Chọn họ và tên của mình trong danh sách.','Nhập mật khẩu được cấp, bấm ĐĂNG NHẬP.'],fields:['Họ và tên — Chọn người dùng','Mật khẩu — Nhập mật khẩu'],sample:[['ĐỔI MẬT KHẨU','outline'],['ĐĂNG NHẬP','primary']]},
 {title:'2. Đổi mật khẩu',steps:['Tại màn hình đăng nhập, bấm ĐỔI MẬT KHẨU.','Chọn họ và tên của mình.','Nhập mật khẩu hiện tại.','Nhập mật khẩu mới từ 4 đến 64 ký tự. Nên sử dụng mật khẩu dài, khó đoán và riêng cho tài khoản này.','Nhập lại mật khẩu mới để xác nhận.','Bấm LƯU MẬT KHẨU MỚI.','Sau khi lưu thành công, chọn ĐĂNG NHẬP và sử dụng mật khẩu mới.'],fields:['Mật khẩu hiện tại','Mật khẩu mới — Từ 4 đến 64 ký tự','Nhập lại mật khẩu mới'],sample:[['LƯU MẬT KHẨU MỚI','primary'],['ĐĂNG NHẬP','outline']]}
 ],note:'Bấm biểu tượng con mắt để kiểm tra mật khẩu nếu cần. Không chia sẻ mật khẩu. Nếu quên mật khẩu, liên hệ quản trị dự án.'},
 {title:'IV. Các chức năng chính',groups:[
 {title:'DỰ ÁN',text:'Xem tên dự án, địa chỉ, đơn vị quản lý vận hành, người quản lý và ảnh dự án. Kiểm tra đúng dự án trước khi ghi chỉ số. Mở hướng dẫn tại nút dưới thông tin dự án.'},
 {title:'CHỤP SỐ',text:'Chụp ảnh, nhận diện mã QR, theo dõi tiến độ, quản lý ảnh chờ và đồng bộ.'},
 {title:'QUẢN LÝ',text:'Theo dõi tổng quan kỳ ghi, tra cứu, kiểm tra ảnh và chỉ số, xử lý dữ liệu theo quyền được cấp.'}
 ],sample:[['DỰ ÁN','primary'],['CHỤP SỐ','outline'],['QUẢN LÝ','outline']]},
 {title:'V. Chụp chỉ số nước',groups:[
 {title:'Bước 1. Chuẩn bị',text:'Chọn CHỤP SỐ và cho phép sử dụng camera nếu điện thoại yêu cầu.',sample:[['SẴN SÀNG CHỤP ĐỒNG HỒ','soft']]},
 {title:'Bước 2. Nhận diện mã QR',text:'Đưa toàn bộ mặt đồng hồ và QR vào khung hình. Giữ điện thoại ổn định, đảm bảo nhìn rõ số, kim chỉ thị và QR, tránh rung và lóa.'},
 {title:'Bước 3. Chụp ảnh',text:'Khi nút chuyển màu xanh, kiểm tra mã đồng hồ đúng vị trí thực tế rồi bấm BẤM ĐỂ CHỤP.',sample:[['BẤM ĐỂ CHỤP','green']]},
 {title:'Bước 4. Chụp tiếp',text:'Sau khi ảnh được ghi nhận, di chuyển sang đồng hồ tiếp theo. Không cần đợi AI đọc xong ảnh trước.',sample:[['SẴN SÀNG CHỤP ẢNH TIẾP THEO','soft']]}
 ],note:'Ảnh đạt yêu cầu: toàn bộ mặt đồng hồ và QR rõ nét, đủ ánh sáng, không che khuất chữ số hoặc kim chỉ thị, đúng mã đồng hồ.'},
 {title:'VI. Đồng hồ đã chụp',intro:'App cảnh báo khi đồng hồ đã có ảnh trong kỳ ghi để tránh chụp trùng.',groups:[
 {title:'GIỮ ẢNH CŨ',text:'Tiếp tục sử dụng ảnh đã ghi nhận trước đó.'},
 {title:'THAY THẾ ẢNH CŨ',text:'Chọn khi ảnh mới rõ hơn. Ảnh mới được gửi xử lý và kiểm tra trước khi thay thế; ảnh lỗi được giữ để đối chiếu.'}
 ],sample:[['GIỮ ẢNH CŨ','outline'],['THAY THẾ ẢNH CŨ','outline'],['HÃY CHỌN ĐỒNG HỒ KHÁC ĐỂ CHỤP','amber']],note:'Nếu vừa chụp xong đồng hồ này, chuyển sang đồng hồ khác theo cảnh báo.'},
 {title:'VII. Đồng bộ dữ liệu',groups:[
 {title:'Đồng bộ tự động',text:'Ảnh được lưu và gửi lên hệ thống khi có kết nối. Trong lúc đồng bộ, có thể tiếp tục ghi chỉ số.',sample:[['Đang đồng bộ ảnh. Có thể tiếp tục ghi chỉ số.','amber'],['Đã đồng bộ ảnh thành công.','success']]},
 {title:'ĐỒNG BỘ NGAY',text:'Bấm để gửi các ảnh đang chờ khi mạng đã ổn định.'},
 {title:'XÓA ẢNH CHỜ',text:'Kiểm tra ảnh lỗi trong danh sách, chỉ chọn ảnh lỗi được phép xóa và đọc kỹ thông báo xác nhận. Không xóa ảnh hợp lệ còn chờ đồng bộ.'}
 ],sample:[['XÓA ẢNH CHỜ','danger'],['ĐỒNG BỘ NGAY','outline']],note:'Không gỡ App hoặc xóa dữ liệu trình duyệt khi còn ảnh chờ. Đồng bộ ảnh thành công không đồng nghĩa với AI đã đọc hoặc quản lý đã xác nhận chỉ số.'},
 {title:'VIII. Yêu cầu chụp lại',steps:['Bấm thông báo YÊU CẦU CHỤP LẠI.','Kiểm tra mã đồng hồ, vị trí và lý do.','Bấm Xem ảnh lỗi để xem ảnh đã ghi.','Bấm Chụp lại, đến đúng đồng hồ và chụp ảnh mới rõ toàn bộ mặt đồng hồ và QR.','Đồng bộ ảnh mới, theo dõi đến khi yêu cầu được xử lý hoàn thành.'],sample:[['YÊU CẦU CHỤP LẠI','danger'],['Xem ảnh lỗi','outline'],['Chụp lại','primary'],['Đóng','outline']],note:'Ảnh không rõ chỉ số. Vui lòng chụp lại toàn bộ mặt đồng hồ và mã QR. Yêu cầu có thể do AI phát hiện hoặc do quản lý gửi.'},
 {title:'IX. Quản lý – Kiểm tra – Đối chiếu',groups:[
 {title:'1. Tổng quan',text:'Chọn kỳ ghi số. Bấm từng ô thống kê để xem danh sách tương ứng.',metrics:[['Tổng đồng hồ','Danh mục dự án'],['Đã chụp','Đã ghi nhận'],['Chưa chụp','Chưa ghi nhận'],['Đang chờ','Ảnh chờ đồng bộ'],['Cần xử lý','Cần kiểm tra'],['Cần chụp lại','Yêu cầu chưa xong']]},
 {title:'2. Tra cứu dữ liệu',text:'Sử dụng bộ lọc Kỳ, Tòa, Tầng, Căn hộ, Mã đồng hồ và Trạng thái. Vuốt bảng sang trái hoặc phải để xem các cột còn lại.',fields:['Kỳ • Tòa','Tầng • Căn hộ','Mã đồng hồ • Trạng thái']},
 {title:'3. Kiểm tra và đối chiếu',text:'Đối chiếu ảnh đồng hồ với chỉ số kỳ trước, kỳ này và lượng nước tiêu thụ. Người có quyền quản lý kiểm tra, chỉnh sửa, xác nhận kết quả hoặc yêu cầu chụp lại theo chức năng được phân quyền.',formula:'Tiêu thụ (m³) = Chỉ số kỳ này − Chỉ số kỳ trước'}
 ],note:'Chỉ số và tiêu thụ chưa được xác nhận vẫn là số liệu tạm tính. Kiểm tra số bất thường hoặc ảnh trùng trước khi chốt.'},
 {title:'X. Xử lý lỗi thường gặp',faq:[
 ['Camera không hoạt động','Kiểm tra quyền sử dụng camera của App/trình duyệt.'],
 ['Không nhận diện QR','Điều chỉnh khoảng cách, ánh sáng; kiểm tra tem QR.'],
 ['Mã QR không hợp lệ','Báo quản lý kiểm tra tem và danh mục đồng hồ.'],
 ['Nút chưa chuyển xanh','Đưa toàn bộ đồng hồ và QR vào khung, giữ ổn định.'],
 ['Ảnh chưa đồng bộ','Kiểm tra mạng, bấm ĐỒNG BỘ NGAY.'],
 ['AI chưa đọc chỉ số','Kiểm tra trạng thái xử lý; nếu ảnh lỗi, làm theo yêu cầu chụp lại.'],
 ['Tiêu thụ bất thường','Đối chiếu ảnh, chỉ số kỳ trước và kỳ này.'],
 ['Không đăng nhập được','Kiểm tra đúng dự án, tài khoản, mật khẩu; liên hệ quản trị dự án.']
 ]},
 {title:'XI. Hỗ trợ kỹ thuật',intro:'GHI CHỈ SỐ NƯỚC — Designed by Mr.Hoa.',contact:'0934568699',note:'Khi cần hỗ trợ, cung cấp tên dự án, mã đồng hồ (nếu có), kỳ ghi và ảnh màn hình lỗi. Không gửi mật khẩu.'}
];
function node(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
function samples(parent,list){if(!list||!list.length)return;const x=node('div',null,'wmgV1Sample');x.append(node('div','Minh họa nút trên App (không phải ảnh chụp)','wmgV1SampleLabel'));for(const pair of list){const n=node('div',pair[0],'wmgV1Chip '+pair[1]);x.append(n);}parent.append(x);}
function renderContent(parent,s){
 if(s.intro)parent.append(node('p',s.intro));
 if(s.text)parent.append(node('p',s.text));
 if(s.steps||s.items){const list=node(s.steps?'ol':'ul');for(const t of (s.steps||s.items))list.append(node('li',t));parent.append(list);}
 if(s.flow){const flow=node('div',s.flow.join(' > '),'wmgV1Flow');parent.append(flow);}
 if(s.fields){const f=node('div',null,'wmgV1Fields');for(const t of s.fields)f.append(node('div',t));parent.append(f);}
 if(s.metrics){const m=node('div',null,'wmgV1Metrics');for(const p of s.metrics){const item=node('div');item.append(node('strong',p[0]),node('small',p[1]));m.append(item);}parent.append(m);}
 if(s.formula)parent.append(node('p',s.formula,'wmgV1Formula'));
 if(s.groups)for(const g of s.groups){const div=node('div',null,'wmgV1Group');div.append(node('h3',g.title));renderContent(div,g);parent.append(div);}
 samples(parent,s.sample);
 if(s.faq){const dl=node('dl');for(const p of s.faq)dl.append(node('dt',p[0]),node('dd',p[1]));parent.append(dl);}
 if(s.note)parent.append(node('p',s.note,'wmgV1Note'));
 if(s.contact){const links=node('div',null,'wmgV1Contact');const link=node('a','Gọi hỗ trợ: '+s.contact,'wmgV1Call');link.href='tel:'+s.contact;const zalo=node('a','Zalo: '+s.contact,'wmgV1Call');zalo.href='https://zalo.me/'+encodeURIComponent(s.contact);zalo.target='_blank';zalo.rel='noopener noreferrer';links.append(link,zalo);parent.append(links);}
}
const css=[
 '#'+BUTTON_ID+'{display:block;width:100%;box-sizing:border-box;min-height:44px;margin:10px 0 8px;padding:10px 7px;border:1px solid #23679d;border-radius:9px;background:#23679d;color:white;font:700 13px/1.3 "Segoe UI",Tahoma,Arial,sans-serif;text-align:center;white-space:normal;cursor:pointer;}',
 '#'+DIALOG_ID+'{position:fixed;inset:0;box-sizing:border-box;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;background:#f4f7fb;color:#173d59;font:14px/1.55 "Segoe UI",Tahoma,Arial,sans-serif;z-index:2147483000;overflow:hidden;}',
 '#'+DIALOG_ID+':not([open]){display:none!important;} #'+DIALOG_ID+'[open]{display:flex;flex-direction:column;} #'+DIALOG_ID+'::backdrop{background:#0006;}',
 '#'+DIALOG_ID+' *{box-sizing:border-box;}',
 '#'+DIALOG_ID+' .wmgV1Head{flex:none;background:#23679d;color:white;padding:calc(9px + env(safe-area-inset-top,0px)) 10px 9px;display:flex;align-items:center;justify-content:space-between;gap:8px;}',
 '#'+DIALOG_ID+' .wmgV1Head h2{font-size:14px;line-height:1.3;margin:0;flex:1;color:white;font-weight:800;}',
 '#'+DIALOG_ID+' .wmgV1Close{width:auto;min-width:58px;min-height:36px;background:#fff;color:#173d59;border:0;border-radius:6px;padding:6px 10px;font:700 12px "Segoe UI",Arial,sans-serif;cursor:pointer;}',
 '#'+DIALOG_ID+' .wmgV1Body{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:10px 9px 16px;}',
 '#'+DIALOG_ID+' .wmgV1Wrap{max-width:760px;margin:0 auto;}',
 '#'+DIALOG_ID+' details{margin:0 0 8px;border:1px solid #d6e0e8;border-radius:8px;background:#fff;overflow:hidden;}',
 '#'+DIALOG_ID+' summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:10px 12px;font-weight:700;color:#173d59;cursor:pointer;list-style:none;}',
 '#'+DIALOG_ID+' summary::-webkit-details-marker{display:none;} #'+DIALOG_ID+' summary::after{content:"+";font-size:21px;font-weight:500;} #'+DIALOG_ID+' details[open]>summary{background:#e4f0fa;} #'+DIALOG_ID+' details[open]>summary::after{content:"−";}',
 '#'+DIALOG_ID+' .wmgV1Content{padding:10px 12px;color:#24394a;} #'+DIALOG_ID+' p{margin:0 0 9px;} #'+DIALOG_ID+' ol,#'+DIALOG_ID+' ul{margin:4px 0 12px;padding-left:20px;} #'+DIALOG_ID+' li{margin:5px 0;}',
 '#'+DIALOG_ID+' h3{font-size:14px;font-weight:800;color:#174a7e;margin:0 0 5px;} #'+DIALOG_ID+' .wmgV1Group{margin:0 0 10px;padding:8px 0;border-bottom:1px solid #e6ebef;}',
 '#'+DIALOG_ID+' .wmgV1Sample{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 12px;padding:8px;border:1px solid #e1e8ee;border-radius:7px;background:#f8fafc;} #'+DIALOG_ID+' .wmgV1SampleLabel{flex-basis:100%;font-size:11px;color:#637482;}',
 '#'+DIALOG_ID+' .wmgV1Chip{flex:1 1 105px;min-width:0;padding:8px 5px;border-radius:6px;border:1px solid #c5d4df;text-align:center;font-weight:700;font-size:12px;line-height:1.35;background:#fff;color:#173d59;}',
 '#'+DIALOG_ID+' .wmgV1Chip.primary{background:#23679d;color:white;border-color:#23679d;} #'+DIALOG_ID+' .wmgV1Chip.soft{background:#e8f3f9;} #'+DIALOG_ID+' .wmgV1Chip.green{background:#35b24c;color:#10391b;border-color:#24973a;} #'+DIALOG_ID+' .wmgV1Chip.amber{background:#fff0ca;color:#795118;border-color:#e5c987;} #'+DIALOG_ID+' .wmgV1Chip.success{background:#eef9ef;color:#216944;} #'+DIALOG_ID+' .wmgV1Chip.danger{background:#fff0ed;color:#9b332d;border-color:#e1bdb8;}',
 '#'+DIALOG_ID+' .wmgV1Note,#'+DIALOG_ID+' .wmgV1Formula{background:#edf5fb;border-left:3px solid #23679d;padding:8px 9px;border-radius:4px;} #'+DIALOG_ID+' .wmgV1Formula{font-weight:700;}',
 '#'+DIALOG_ID+' .wmgV1Flow{margin:8px 0;padding:9px 10px;border-radius:6px;background:#eef4f8;color:#173d59;font-weight:600;font-size:13px;line-height:1.7;overflow-wrap:break-word;}',
 '#'+DIALOG_ID+' .wmgV1Fields{display:grid;gap:5px;margin:8px 0;} #'+DIALOG_ID+' .wmgV1Fields>div{border:1px solid #cad8e4;border-radius:6px;background:#fff;padding:8px;color:#506170;}',
 '#'+DIALOG_ID+' .wmgV1Metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0;} #'+DIALOG_ID+' .wmgV1Metrics>div{background:#e9f2f8;border:1px solid #d7e2ea;border-radius:6px;padding:8px;} #'+DIALOG_ID+' .wmgV1Metrics small{display:block;}',
 '#'+DIALOG_ID+' dl{margin:0;} #'+DIALOG_ID+' dt{font-weight:700;margin:8px 0 2px;color:#174a7e;} #'+DIALOG_ID+' dd{margin:0 0 8px;} #'+DIALOG_ID+' .wmgV1Contact{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;} #'+DIALOG_ID+' .wmgV1Call{display:flex;align-items:center;justify-content:center;min-height:44px;text-align:center;background:#23679d;color:#fff;border-radius:7px;padding:8px 4px;font-size:12px;font-weight:700;line-height:1.35;text-decoration:none;overflow-wrap:anywhere;}',
 '#'+DIALOG_ID+' .wmgV1Foot{flex:none;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));border-top:1px solid #dae4eb;background:#fff;text-align:center;color:#526574;font-size:11px;}'
].join('\n');
let panel=null, panelObserver=null, appObserver=null, discovery=null, returnFocus=null;
function ensureStyle(){if(document.getElementById('waterMobileGuideStyleV1'))return;const s=node('style',css);s.id='waterMobileGuideStyleV1';document.head.append(s);}
function createDialog(){
 const d=node('dialog');d.id=DIALOG_ID;d.setAttribute('aria-labelledby','waterMobileGuideTitleV1');
 const header=node('header',null,'wmgV1Head'),title=node('h2','GIỚI THIỆU & HƯỚNG DẪN SỬ DỤNG');title.id='waterMobileGuideTitleV1';
 const close=node('button','ĐÓNG','wmgV1Close');close.type='button';header.append(title,close);
 const body=node('div',null,'wmgV1Body'),wrap=node('div',null,'wmgV1Wrap');body.append(wrap);
 for(const [i,s] of sections.entries()){
  const detail=node('details');if(i===0)detail.open=true;
  const summary=node('summary',s.title),content=node('div',null,'wmgV1Content');renderContent(content,s);detail.append(summary,content);
  summary.addEventListener('click',()=>{if(!detail.open)for(const other of wrap.children)if(other!==detail)other.open=false;});
  wrap.append(detail);
 }
 const foot=node('footer','Designed by Mr.Hoa · Hotline: 0934568699','wmgV1Foot');d.append(header,body,foot);
 function dismiss(){if(typeof d.close==='function'&&d.open)d.close();else{d.removeAttribute('open');if(returnFocus&&returnFocus.isConnected)returnFocus.focus();}}
 close.addEventListener('click',dismiss);d.addEventListener('close',()=>{if(returnFocus&&returnFocus.isConnected)returnFocus.focus();});d.addEventListener('keydown',e=>{if(e.key==='Escape'&&typeof d.showModal!=='function'){e.preventDefault();dismiss();}});
 document.body.append(d);return d;
}
function openGuide(){returnFocus=document.getElementById(BUTTON_ID);const d=document.getElementById(DIALOG_ID)||createDialog();if(d.open)return;const all=d.querySelectorAll('details');all.forEach((x,i)=>{x.open=i===0;});d.querySelector('.wmgV1Body').scrollTop=0;if(typeof d.showModal==='function'){try{d.showModal();}catch(e){d.setAttribute('open','');}}else d.setAttribute('open','');d.querySelector('.wmgV1Close').focus();}
function mount(){
 const p=document.getElementById('waterProjectPanel');if(!p)return;
 if(panel!==p){if(panelObserver)panelObserver.disconnect();panel=p;panelObserver=new MutationObserver(mount);panelObserver.observe(panel,{childList:true});}
 if(p.querySelector('#'+BUTTON_ID))return;
 ensureStyle();const b=node('button','GIỚI THIỆU & HƯỚNG DẪN SỬ DỤNG');b.type='button';b.id=BUTTON_ID;b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',openGuide);p.append(b);
}
function init(){
 const app=document.getElementById('app');if(!app){if(!discovery){discovery=new MutationObserver(()=>{if(document.getElementById('app')){discovery.disconnect();discovery=null;init();}});discovery.observe(document.documentElement,{childList:true,subtree:true});}return;}
 if(!appObserver){appObserver=new MutationObserver(mount);appObserver.observe(app,{childList:true});}
 mount();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('pageshow',init);
window.WATER_MOBILE_GUIDE_BUILD=BUILD;
})();