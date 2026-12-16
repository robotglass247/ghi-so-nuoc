(function(){
'use strict';
const BUILD='20261216-mobile-guide-r10a2-v6-fix2-login-title1';
const GUIDE_URL='./water-mobile-guide-content-v6.html?v=20261216-docs-v6-title1';
let guideDocHtml=null,guideDocRequest=null;
const BUTTON_ID='waterMobileGuideOpenV1', DIALOG_ID='waterMobileGuideDialogV1';
const sections=[
  {
    "title": "I. Giới thiệu ứng dụng",
    "intro": "GHI CHỈ SỐ NƯỚC số hóa công tác ghi chỉ số nước tại tòa nhà, chung cư và khu đô thị. Nhân viên chụp ảnh đồng hồ có mã QR; hệ thống lưu ảnh, đồng bộ, AI đọc chỉ số và hỗ trợ quản lý kiểm tra, đối chiếu.",
    "flow": [
      "Nhận diện QR",
      "Chụp ảnh",
      "Đồng bộ",
      "AI đọc chỉ số",
      "Kiểm tra số liệu",
      "Tính tiêu thụ khi đủ điều kiện"
    ],
    "note": "Đã đồng bộ ảnh không đồng nghĩa với đã có chỉ số chính thức hoặc đã chốt sản lượng."
  },
  {
    "title": "II. Cài đặt và mở App",
    "groups": [
      {
        "title": "Android",
        "steps": [
          "Mở link cài đặt đúng dự án bằng Chrome.",
          "Bấm CÀI ICON; chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính nếu được hỏi.",
          "Mở App từ biểu tượng trên màn hình điện thoại."
        ]
      },
      {
        "title": "iPhone / iPad",
        "steps": [
          "Mở link đúng dự án bằng Safari.",
          "Bấm Chia sẻ → Thêm vào màn hình chính → Thêm.",
          "Mở App từ biểu tượng vừa tạo."
        ]
      }
    ],
    "note": "Nếu mở link từ Zalo, chuyển sang Chrome hoặc Safari. Không gỡ App hoặc xóa dữ liệu trình duyệt khi còn ảnh chờ."
  },
  {
    "title": "III. Đăng nhập và đổi mật khẩu",
    "groups": [
      {
        "title": "Đăng nhập",
        "steps": [
          "Kiểm tra đúng dự án.",
          "Chọn họ và tên của mình, nhập mật khẩu được cấp.",
          "Bấm ĐĂNG NHẬP. Kiểm tra tên tài khoản và kỳ ghi trên đầu màn hình."
        ],
        "sample": [
          [
            "ĐĂNG NHẬP",
            "primary"
          ],
          [
            "ĐỔI MẬT KHẨU",
            "outline"
          ]
        ]
      },
      {
        "title": "Đổi mật khẩu",
        "steps": [
          "Tại màn hình đăng nhập, chọn ĐỔI MẬT KHẨU.",
          "Chọn họ và tên, nhập mật khẩu hiện tại, mật khẩu mới (4–64 ký tự) và nhập lại mật khẩu mới.",
          "Bấm LƯU MẬT KHẨU MỚI; đăng nhập bằng mật khẩu mới."
        ]
      }
    ],
    "note": "Không dùng tài khoản của người khác. Nếu quên mật khẩu, liên hệ quản trị dự án. Nút ĐĂNG XUẤT nằm ở màn hình CHỤP SỐ."
  },
  {
    "title": "IV. Ba tab chức năng",
    "groups": [
      {
        "title": "DỰ ÁN",
        "text": "Xem thông tin dự án và mở GIỚI THIỆU & HƯỚNG DẪN SỬ DỤNG."
      },
      {
        "title": "CHỤP SỐ",
        "text": "Nhận diện QR, chụp ảnh, theo dõi tiến độ, ảnh chờ đồng bộ, yêu cầu chụp lại và chức năng thay đồng hồ khi được kích hoạt."
      },
      {
        "title": "QUẢN LÝ",
        "text": "Theo dõi tổng quan kỳ ghi, xem danh sách đồng hồ, ảnh và chỉ số, kiểm tra/đối chiếu theo quyền được cấp. Các nghiệp vụ phức tạp xử lý trên Web quản trị."
      }
    ],
    "sample": [
      [
        "DỰ ÁN",
        "outline"
      ],
      [
        "CHỤP SỐ",
        "primary"
      ],
      [
        "QUẢN LÝ",
        "outline"
      ]
    ]
  },
  {
    "title": "V. Ghi chỉ số nước",
    "steps": [
      "Chọn CHỤP SỐ và cấp quyền camera nếu được yêu cầu.",
      "Đưa toàn bộ mặt đồng hồ và tem QR vào khung. Giữ ổn định, đủ ánh sáng, tránh lóa; không để tem QR che mặt số.",
      "Khi nhận đúng mã QR và nút BẤM ĐỂ CHỤP chuyển xanh, kiểm tra mã đồng hồ rồi bấm chụp.",
      "Khi App ghi nhận ảnh, chuyển sang đồng hồ tiếp theo. Không cần đợi đồng bộ hoặc AI đọc xong từng ảnh."
    ],
    "sample": [
      [
        "SẴN SÀNG CHỤP ĐỒNG HỒ",
        "soft"
      ],
      [
        "BẤM ĐỂ CHỤP",
        "green"
      ]
    ],
    "metrics": [
      [
        "Tổng",
        "Số đồng hồ danh mục"
      ],
      [
        "Đã chụp",
        "Theo thống kê kỳ hiện tại"
      ],
      [
        "Chưa chụp",
        "Đồng hồ chưa ghi nhận"
      ],
      [
        "Chờ",
        "Ảnh chưa được máy chủ xác nhận trên thiết bị"
      ]
    ],
    "note": "Ảnh phải đúng đồng hồ, rõ mặt số, kim chỉ thị và mã QR. Không dùng ảnh của đồng hồ khác."
  },
  {
    "title": "VI. Đồng hồ đã chụp / chụp thay thế ảnh",
    "intro": "Khi App cảnh báo ĐỒNG HỒ ĐÃ CHỤP, kiểm tra trước khi lựa chọn.",
    "groups": [
      {
        "title": "GIỮ ẢNH CŨ",
        "text": "Giữ ảnh đã ghi nhận; chuyển sang đồng hồ khác."
      },
      {
        "title": "CHỤP THAY THẾ",
        "text": "Chụp ảnh mới khi ảnh cũ chưa đạt yêu cầu. Hệ thống kiểm tra ảnh mới, liên kết và bảo vệ lịch sử; không tự động ghi đè ảnh đã chốt hoặc ảnh mốc thay đồng hồ."
      }
    ],
    "sample": [
      [
        "GIỮ ẢNH CŨ",
        "outline"
      ],
      [
        "CHỤP THAY THẾ",
        "primary"
      ]
    ],
    "note": "Chụp thay thế ảnh không phải thay đồng hồ vật lý."
  },
  {
    "title": "VII. Đồng bộ và quản lý ẢNH CHỜ",
    "groups": [
      {
        "title": "Đồng bộ tự động",
        "text": "Ảnh được lưu trên thiết bị và gửi khi có kết nối. Có thể tiếp tục chụp trong khi đồng bộ. Khi máy chủ xác nhận tiếp nhận, ảnh được loại khỏi hàng chờ trên máy; AI và kiểm tra nghiệp vụ có thể tiếp tục sau đó."
      },
      {
        "title": "ĐỒNG BỘ NGAY",
        "text": "Khi còn ảnh chờ, kiểm tra mạng và bấm để gửi lại. Không bấm liên tục khi đang đồng bộ."
      },
      {
        "title": "ẢNH CHỜ",
        "steps": [
          "Bấm ẢNH CHỜ để xem ảnh còn trên thiết bị, mã đồng hồ và lý do lỗi nếu có.",
          "Bấm KIỂM TRA ẢNH CHỜ khi cần xác minh và gửi lại ảnh có thể xử lý.",
          "Chỉ chọn xóa ảnh lỗi mà App cho phép xóa sau khi kiểm tra. Giữ nguyên ảnh hợp lệ, ảnh chưa xác minh và ảnh có thể khắc phục.",
          "Nếu ảnh bị từ chối nhiều lần, gửi ảnh màn hình cho quản lý/hỗ trợ. Không tự gắn liên kết ảnh nếu chưa được hướng dẫn."
        ],
        "sample": [
          [
            "ẢNH CHỜ",
            "outline"
          ],
          [
            "ĐỒNG BỘ NGAY",
            "outline"
          ],
          [
            "KIỂM TRA ẢNH CHỜ",
            "primary"
          ]
        ]
      }
    ],
    "note": "Chờ = 0 nghĩa là không còn ảnh trong hàng chờ của thiết bị này, không phải tất cả ảnh đã được AI đọc hoặc đã được duyệt. Không xóa dữ liệu App khi còn ảnh chờ."
  },
  {
    "title": "VIII. Yêu cầu chụp lại",
    "steps": [
      "Bấm YÊU CẦU CHỤP LẠI trên App.",
      "Kiểm tra kỳ, mã đồng hồ, vị trí và lý do; bấm Xem ảnh lỗi nếu có.",
      "Bấm Chụp lại, đến đúng đồng hồ, đưa đúng QR vào khung và chụp ảnh mới.",
      "Theo dõi trạng thái ảnh mới. Nếu App báo chờ AI hoặc chờ quản lý đối chiếu thì không cần chụp lại lần nữa.",
      "Yêu cầu được cập nhật khi hệ thống hoặc quản lý giải quyết; có thể cần một khoảng thời gian để App nhận dữ liệu mới."
    ],
    "sample": [
      [
        "YÊU CẦU CHỤP LẠI",
        "danger"
      ],
      [
        "Xem ảnh lỗi",
        "outline"
      ],
      [
        "Chụp lại",
        "primary"
      ],
      [
        "Đóng",
        "outline"
      ]
    ],
    "note": "Nếu yêu cầu liên quan ảnh đồng hồ cũ/mới khi thay đồng hồ, báo quản lý xử lý ảnh gốc; không chụp đồng hồ khác để thay mốc lịch sử."
  },
  {
    "title": "IX. Chụp ảnh khi thay đồng hồ",
    "intro": "Khi thực tế thay đồng hồ nước, cần ghi nhận đủ 4 mốc ảnh (cũ trước – cũ tại thay – mới tại thay – mới sau) để quản lý có căn cứ đối chiếu. Vào CHỤP SỐ; nút có biểu tượng hai mũi tên ở bên phải dòng thống kê mở bảng THAY ĐỒNG HỒ, gồm Đồng hồ cũ và Đồng hồ mới.",
    "groups": [
      {
        "title": "Ảnh 1 – Đồng hồ cũ trước khi thay (ảnh kỳ trước)",
        "text": "Sử dụng ảnh/chỉ số đã ghi nhận hợp lệ của đồng hồ cũ tại kỳ trước. Nếu cần ghi nhận bổ sung trước khi thay, chụp ở chế độ CHỤP SỐ bình thường, đúng thời điểm thực tế; không chọn loại Đồng hồ cũ hoặc Đồng hồ mới cho ảnh ghi số thông thường và không dùng ảnh mới để giả lập kỳ trước.",
        "sample": [
          [
            "CHỤP SỐ",
            "outline"
          ]
        ]
      },
      {
        "title": "Ảnh 2 – Đồng hồ cũ tại thời điểm thay (OLD)",
        "steps": [
          "Trước khi tháo đồng hồ cũ, bấm biểu tượng hai mũi tên trên dòng thống kê.",
          "Trong bảng THAY ĐỒNG HỒ, chọn Đồng hồ cũ.",
          "Đưa toàn bộ mặt số đồng hồ cũ và tem QR đúng mã vào khung; khi nhận diện QR hợp lệ, bấm nút chụp.",
          "Kiểm tra App báo đã lưu ảnh trước khi tháo đồng hồ. Đây là mốc kết thúc của đồng hồ cũ."
        ],
        "sample": [
          [
            "THAY ĐỒNG HỒ",
            "primary"
          ],
          [
            "Đồng hồ cũ",
            "outline"
          ],
          [
            "BẤM ĐỂ CHỤP",
            "green"
          ]
        ]
      },
      {
        "title": "Ảnh 3 – Đồng hồ mới tại thời điểm thay (NEW)",
        "steps": [
          "Sau khi lắp đồng hồ mới, kiểm tra tem QR đúng vị trí/mã đồng hồ được quản lý.",
          "Bấm biểu tượng hai mũi tên lần nữa, chọn Đồng hồ mới.",
          "Chụp rõ mặt số ban đầu của đồng hồ mới và QR. Chỉ số ban đầu có thể khác 0; ghi theo thực tế.",
          "Kiểm tra App báo đã lưu ảnh. Đây là mốc bắt đầu của đồng hồ mới."
        ],
        "sample": [
          [
            "THAY ĐỒNG HỒ",
            "primary"
          ],
          [
            "Đồng hồ mới",
            "outline"
          ],
          [
            "BẤM ĐỂ CHỤP",
            "green"
          ]
        ]
      },
      {
        "title": "Ảnh 4 – Đồng hồ mới sau khi thay (kiểm tra/ghi số kỳ)",
        "steps": [
          "Sau khi thay, thực hiện chụp kiểm tra vận hành và ghi số khi đến kỳ theo chế độ CHỤP SỐ bình thường, không chọn lại Đồng hồ mới.",
          "Chụp đúng đồng hồ mới, đúng QR; chỉ số của ảnh tại kỳ ghi là căn cứ tính phần tiêu thụ sau thay.",
          "Theo dõi ảnh chờ và trạng thái xử lý. Hệ thống liên kết ảnh ghi số với dữ liệu thay đồng hồ khi đủ điều kiện."
        ],
        "sample": [
          [
            "CHỤP SỐ",
            "outline"
          ],
          [
            "ẢNH CHỜ",
            "outline"
          ],
          [
            "ĐỒNG BỘ NGAY",
            "outline"
          ]
        ]
      },
      {
        "title": "Kiểm tra sau khi chụp",
        "items": [
          "Sau mỗi ảnh đã lưu, chế độ Cũ/Mới tự trở về chụp bình thường; phải chọn lại đúng loại cho ảnh mốc tiếp theo.",
          "Có thể tiếp tục chụp khi ảnh đang đồng bộ. Không xóa ảnh chờ khi chưa có xác nhận đồng bộ.",
          "Nếu chọn nhầm loại, thiếu ảnh hoặc thiếu mốc chỉ số, báo quản lý; không tự chụp đồng hồ khác để thay ảnh mốc.",
          "Quản lý đối chiếu 4 mốc trên Web QUẢN LÝ THAY ĐỒNG HỒ; chỉ xác nhận sản lượng khi các mốc đúng và hợp lệ."
        ]
      }
    ],
    "formula": "Tiêu thụ (m³) = (CS cũ tại thay − CS kỳ trước của đồng hồ cũ) + (CS kỳ này của đồng hồ mới − CS mới tại thay).",
    "note": "Nút thay đồng hồ chỉ hoạt động khi Backend xác nhận quyền và khả năng xử lý OLD/NEW của phiên đăng nhập (hiện giới hạn TEST). Nếu chưa được xác nhận, kiểm tra kết nối/đăng nhập hoặc báo quản lý; không thay ảnh lịch sử bằng ảnh chụp ở thời điểm khác."
  },
  {
    "title": "X. QUẢN LÝ – Tổng quan và tra cứu",
    "groups": [
      {
        "title": "1. Kỳ ghi số và thống kê",
        "text": "Khi mở App, QUẢN LÝ mặc định theo kỳ CHỤP SỐ. Có thể chọn kỳ khác để tra cứu; mở lại App về kỳ hiện tại. Bấm các ô thống kê để xem danh sách tương ứng.",
        "metrics": [
          [
            "Tổng đồng hồ",
            "Danh mục dự án"
          ],
          [
            "Đã chụp",
            "Đồng hồ có ảnh đã ghi nhận"
          ],
          [
            "Chưa chụp",
            "Đồng hồ chưa ghi nhận ảnh"
          ],
          [
            "Đang chờ",
            "Ảnh chờ trên thiết bị"
          ],
          [
            "Cần xử lý",
            "Dữ liệu cần kiểm tra"
          ],
          [
            "Cần chụp lại",
            "Yêu cầu chưa hoàn thành"
          ],
          [
            "Kỳ ghi số",
            "Kỳ đang tra cứu"
          ],
          [
            "Tổng nước (m³)",
            "Tổng tiêu thụ hợp lệ theo dữ liệu hiện có"
          ]
        ]
      },
      {
        "title": "2. Kiểm tra – đối chiếu chỉ số nước",
        "steps": [
          "Chọn Kỳ, Tòa, Tầng, Căn hộ, nhập mã đồng hồ hoặc chọn Trạng thái để lọc.",
          "Cuộn bảng ngang để xem chỉ số kỳ trước, kỳ này, tiêu thụ, tình trạng và thao tác.",
          "Bấm Xem ảnh khi có ảnh để kiểm tra mặt số.",
          "Nếu được phép, chọn thao tác Chụp lại ảnh, Chỉnh sửa chỉ số hoặc Chỉ số đúng; làm theo thông báo của App. Khi cần chỉnh sửa, kiểm tra kỹ ảnh và chỉ số trước khi xác nhận."
        ],
        "fields": [
          "Kỳ • Tòa",
          "Tầng • Căn hộ",
          "Mã đồng hồ • Trạng thái"
        ]
      }
    ],
    "formula": "Đồng hồ không thay: Tiêu thụ = CS kỳ này − CS kỳ trước",
    "note": "R10A2 sử dụng thống kê CHỤP SỐ đã có để hiển thị ban đầu, sau đó cập nhật dữ liệu chi tiết ở nền. Có thể còn chênh lệch trong lúc tải. Không coi số liệu tạm là kết quả chốt. Đối chiếu nhiều ảnh, nhập chỉ số đầu kỳ, xử lý OLD/NEW và chốt/khóa thực hiện trên Web theo quyền."
  },
  {
    "title": "XI. Lỗi thường gặp",
    "faq": [
      [
        "Camera không hoạt động",
        "Kiểm tra quyền camera; mở lại màn hình CHỤP SỐ."
      ],
      [
        "Không nhận QR hoặc nút chưa xanh",
        "Giữ ổn định, điều chỉnh ánh sáng, khoảng cách; kiểm tra đúng tem QR."
      ],
      [
        "Mã QR không hợp lệ",
        "Báo quản lý kiểm tra tem và danh mục."
      ],
      [
        "Ảnh chưa đồng bộ",
        "Kiểm tra kết nối, xem ẢNH CHỜ, bấm ĐỒNG BỘ NGAY khi cần."
      ],
      [
        "Đã đồng bộ nhưng chưa có chỉ số",
        "AI và kiểm tra nghiệp vụ xử lý sau tiếp nhận; theo dõi trạng thái, không chụp thêm khi đang chờ AI/đối chiếu."
      ],
      [
        "Thiếu chỉ số đầu kỳ hoặc mốc thay đồng hồ",
        "Báo quản lý xử lý trên Web. Không chụp lại chỉ vì thiếu dữ liệu lịch sử."
      ],
      [
        "Thống kê chưa đồng nhất",
        "Kiểm tra cùng dự án và kỳ ghi. Chờ dữ liệu chi tiết cập nhật; nếu vẫn lệch, gửi ảnh cả hai tab và Web cho hỗ trợ."
      ],
      [
        "Không đăng nhập được",
        "Kiểm tra đúng dự án, họ tên, mật khẩu; liên hệ quản trị."
      ]
    ]
  },
  {
    "title": "XII. Hỗ trợ kỹ thuật",
    "intro": "GHI CHỈ SỐ NƯỚC — Designed by Mr.Hoa.",
    "contact": "0934568699",
    "note": "Khi cần hỗ trợ, cung cấp tên dự án, kỳ ghi, mã đồng hồ, ảnh màn hình và trạng thái ảnh chờ (nếu có). Không gửi mật khẩu."
  }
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
 '#'+DIALOG_ID+' .wmgV6Status{background:#edf5fb;color:#174a7e;border:1px solid #d6e0e8;border-radius:7px;padding:9px;margin:0 0 8px;font-size:13px;} #'+DIALOG_ID+' .wmgV1Body.wmgV6Ready{display:flex;padding:0;overflow:hidden;} #'+DIALOG_ID+' .wmgV6Frame{display:block!important;flex:1 1 auto;min-width:0;min-height:0;width:100%;height:100%;border:0;background:#f4f7fb;} #'+DIALOG_ID+' .wmgV6Frame[hidden]{display:none!important;} ',
 '#'+DIALOG_ID+' .wmgV1Foot{flex:none;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));border-top:1px solid #dae4eb;background:#fff;text-align:center;color:#526574;font-size:11px;}'
].join('\n');
let panel=null, panelObserver=null, appObserver=null, discovery=null, returnFocus=null;
const LOGIN_BUTTON_ID='waterMobileGuideLoginV1', LOGIN_FOOTER_ID='waterMobileLoginFooterV1';
const loginCss=`
html.waterAuthPending body>#waterMobileGuideDialogV1[open]{visibility:visible!important;z-index:2147483647!important;}
#waterAuthGate.wmgLoginEnhanced{flex-direction:column!important;justify-content:flex-start!important;align-items:center!important;gap:8px!important;padding:max(10px,env(safe-area-inset-top,0px)) 10px 0!important;overflow-y:auto!important;}
#waterAuthGate.wmgLoginEnhanced>.wa-card{flex:0 0 auto!important;margin:auto 0 0!important;}
#waterAuthGate>#waterMobileGuideLoginV1{display:block!important;flex:0 0 auto;box-sizing:border-box;width:min(520px,100%);min-height:44px;margin:0 0 auto!important;padding:10px 7px;border:1px solid #23679d;border-radius:9px;background:#fff;color:#23679d;font:700 13px/1.3 "Segoe UI",Tahoma,Arial,sans-serif;text-align:center;white-space:normal;cursor:pointer;}
#waterAuthGate>#waterMobileLoginFooterV1{display:flex!important;flex:0 0 auto;box-sizing:border-box;align-items:center;justify-content:space-between;gap:7px;width:calc(100% + 20px);margin:0;padding:3px 18px calc(3px + env(safe-area-inset-bottom,0px)) 8px;border-top:1px solid #e0e7ed;background:#fff;color:#62717c;font:11px/1.2 "Segoe UI",Tahoma,Arial,sans-serif;}
#waterMobileLoginFooterV1 .wsfCredit{flex:1 1 auto;min-width:0;text-align:center;font-size:clamp(10px,3.4vw,15px);line-height:1.25;letter-spacing:-.2px;overflow-wrap:anywhere;}
#waterMobileLoginFooterV1 .wsfCredit strong{color:#173d59;font-weight:700;}
#waterMobileLoginFooterV1 .wsfLinks{display:flex;flex:0 0 auto;align-items:center;gap:8px;}
#waterMobileLoginFooterV1 .wsfLinks>a{box-sizing:border-box;display:flex;flex:0 0 32px;width:32px;height:32px;align-items:center;justify-content:center;padding:0;border:1px solid #23679d;border-radius:6px;background:#fff;color:#23679d;font:700 10px/1 "Segoe UI",Tahoma,Arial,sans-serif;text-decoration:none;text-align:center;}
#waterMobileLoginFooterV1 .wsfLinks>a.wsfZalo{border-color:#0068ff;color:#0068ff;}
#waterMobileLoginFooterV1 .wsfLinks svg{display:block;width:17px;height:17px;pointer-events:none;}
#waterMobileLoginFooterV1 .wsfLinks>a:focus-visible,#waterMobileGuideLoginV1:focus-visible{outline:2px solid #174a7e;outline-offset:1px;}
@media(max-width:600px){#waterAuthGate>#waterMobileGuideLoginV1{width:min(360px,100%);}}
@media(max-width:340px){#waterAuthGate>#waterMobileLoginFooterV1{gap:5px;padding-left:5px;padding-right:14px;}}
`;
let loginGate=null,loginGateObserver=null,loginBodyObserver=null;
function makeLoginFooter(){
 const f=node('div');f.id=LOGIN_FOOTER_ID;f.setAttribute('role','contentinfo');
 const credit=node('div',null,'wsfCredit'),label=node('span','Designed by Mr.Hoa – ');label.append(node('strong','Hỗ trợ: 0934568699'));credit.append(label);
 const links=node('div',null,'wsfLinks'),call=node('a'),zalo=node('a','Zalo','wsfZalo');
 call.href='tel:0934568699';call.setAttribute('aria-label','Gọi hỗ trợ: 0934568699');call.title='Gọi hỗ trợ: 0934568699';
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 path.setAttribute('d','M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.68 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.56 2.81.68A2 2 0 0 1 22 16.92z');svg.append(path);call.append(svg);
 zalo.href='https://zalo.me/0934568699';zalo.target='_blank';zalo.rel='noopener noreferrer';zalo.title='Zalo hỗ trợ: 0934568699';zalo.setAttribute('aria-label',zalo.title);
 links.append(call,zalo);f.append(credit,links);return f;
}
function mountLogin(){
 const gate=document.getElementById('waterAuthGate');
 if(loginGate!==gate){if(loginGateObserver)loginGateObserver.disconnect();loginGate=gate;if(gate){loginGateObserver=new MutationObserver(mountLogin);loginGateObserver.observe(gate,{childList:true});}}
 if(!gate||!gate.querySelector('.wa-card'))return;
 ensureStyle();gate.classList.add('wmgLoginEnhanced');
 let b=gate.querySelector('#'+LOGIN_BUTTON_ID);if(!b){b=node('button','GIỚI THIỆU & HƯỚNG DẪN SỬ DỤNG');b.id=LOGIN_BUTTON_ID;b.type='button';b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',openGuide);gate.append(b);}
 let f=gate.querySelector('#'+LOGIN_FOOTER_ID);if(!f){f=makeLoginFooter();gate.append(f);}
 if(f!==gate.lastElementChild)gate.append(f);
 if(b.nextElementSibling!==f)gate.insertBefore(b,f);
}
function initLogin(){if(document.body&&!loginBodyObserver){loginBodyObserver=new MutationObserver(mountLogin);loginBodyObserver.observe(document.body,{childList:true});}mountLogin();}
function ensureStyle(){if(document.getElementById('waterMobileGuideStyleV1'))return;const s=node('style',css+'\n'+loginCss);s.id='waterMobileGuideStyleV1';document.head.append(s);}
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
function readGuideDoc(d){
 const body=d.querySelector('.wmgV1Body');if(!body||body.classList.contains('wmgV6Ready'))return;
 function mountDoc(html){
  if(body.classList.contains('wmgV6Ready')||body.querySelector('.wmgV6Frame'))return;
  const frame=node('iframe',null,'wmgV6Frame');frame.title='Hướng dẫn sử dụng App – tài liệu đầy đủ';frame.setAttribute('sandbox','allow-same-origin allow-popups allow-popups-to-escape-sandbox');frame.hidden=true;
  let finished=false,timer=0;
  function fail(){if(finished)return;finished=true;clearTimeout(timer);frame.remove();guideDocHtml=null;const st=body.querySelector('.wmgV6Status');if(st)st.textContent='Chưa hiển thị được tài liệu đầy đủ. Đang sử dụng hướng dẫn có sẵn; mở lại để thử lại.';}
  frame.addEventListener('load',()=>{if(finished)return;try{const doc=frame.contentDocument;if(!doc||!doc.querySelector('main')||doc.querySelectorAll('details').length!==21||doc.querySelectorAll('img').length!==10)return;if(!frame.isConnected){fail();return;}frame.hidden=false;body.classList.add('wmgV6Ready');if(getComputedStyle(frame).display==='none'||frame.getBoundingClientRect().height<10){body.classList.remove('wmgV6Ready');fail();return;}finished=true;clearTimeout(timer);for(const child of [...body.children])if(child!==frame)child.remove();}catch(e){body.classList.remove('wmgV6Ready');fail();}});
  frame.addEventListener('error',fail);timer=setTimeout(fail,12000);frame.srcdoc=html;body.append(frame);
 }
 if(guideDocHtml){mountDoc(guideDocHtml);return;}
 let status=body.querySelector('.wmgV6Status');if(!status){status=node('div','Đang tải tài liệu hướng dẫn đầy đủ…','wmgV6Status');status.setAttribute('role','status');body.prepend(status);}else status.textContent='Đang tải tài liệu hướng dẫn đầy đủ…';
 if(!guideDocRequest){
  const ctl=typeof AbortController==='function'?new AbortController():null;
  const timeout=ctl?setTimeout(()=>ctl.abort(),12000):null;
  const opts={credentials:'same-origin'};if(ctl)opts.signal=ctl.signal;
  guideDocRequest=fetch(GUIDE_URL,opts).then(r=>{if(!r.ok)throw Error('Không tải được tài liệu');return r.text();}).then(h=>{if(!h.startsWith('<!doctype html>\n<!-- WATER_MOBILE_GUIDE_DOCS_V6 -->'))throw Error('Sai phiên bản tài liệu');guideDocHtml=h;return h;}).finally(()=>{if(timeout)clearTimeout(timeout);guideDocRequest=null;});
 }
 guideDocRequest.then(mountDoc).catch(()=>{if(body.classList.contains('wmgV6Ready'))return;status.textContent='Chưa tải được bản đầy đủ. Đang hiển thị hướng dẫn tóm tắt có sẵn; mở lại khi có mạng để xem tài liệu và hình ảnh.';});
}
function openGuide(event){returnFocus=(event&&event.currentTarget)||document.getElementById(BUTTON_ID);const d=document.getElementById(DIALOG_ID)||createDialog();if(d.open)return;const all=d.querySelectorAll('details');all.forEach((x,i)=>{x.open=i===0;});d.querySelector('.wmgV1Body').scrollTop=0;if(typeof d.showModal==='function'){try{d.showModal();}catch(e){d.setAttribute('open','');}}else d.setAttribute('open','');d.querySelector('.wmgV1Close').focus();readGuideDoc(d);}
function mount(){
 const p=document.getElementById('waterProjectPanel');if(!p)return;
 if(panel!==p){if(panelObserver)panelObserver.disconnect();panel=p;panelObserver=new MutationObserver(mount);panelObserver.observe(panel,{childList:true});}
 if(p.querySelector('#'+BUTTON_ID))return;
 ensureStyle();const b=node('button','GIỚI THIỆU & HƯỚNG DẪN SỬ DỤNG');b.type='button';b.id=BUTTON_ID;b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',openGuide);p.append(b);
}
function init(){
 initLogin();
 const app=document.getElementById('app');if(!app){if(!discovery){discovery=new MutationObserver(()=>{if(document.getElementById('app')){discovery.disconnect();discovery=null;init();}});discovery.observe(document.documentElement,{childList:true,subtree:true});}return;}
 if(!appObserver){appObserver=new MutationObserver(mount);appObserver.observe(app,{childList:true});}
 mount();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('pageshow',init);
window.WATER_MOBILE_GUIDE_BUILD=BUILD;
})();
