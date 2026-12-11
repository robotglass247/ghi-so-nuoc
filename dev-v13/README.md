# M&E WATER V1.3 — Bàn giao Stage 1 (11/12/2026)

**Chưa deploy. Không merge main. Không PASS–LOCK chức năng mới.**

Đặc tả nghiệp vụ: https://docs.google.com/document/d/1KDNvXROxc73cKGi1Z4s98TwgXU3Op7kmYkCZOiA_QQQ/edit

## Đã thực hiện
- App: module `water-replacement-v13.js`, nút biểu tượng trên hàng thống kê sau Chờ, popup trong camera; hai lựa chọn OLD/NEW. Module mặc định tắt. Giữ cơ chế chụp sẵn có; không thêm trigger.
- Core: `v87-background.html`: ghi THAY_DONG_HO vào đối tượng IndexedDB theo clientId hiện có, không sử dụng biên nhận ghi tháng cho OLD/NEW; không ghi đè ảnh định kỳ, không đổi cơ chế chụp lại bình thường. Reset lựa chọn sau dbPut hoàn tất; thất bại giữ lựa chọn.
- Batch: giữ đúng loại ảnh; không gửi ảnh OLD/NEW nếu backend chưa xác minh; không xóa khỏi hàng đợi nếu ACK thiếu loại hoặc sai loại. Kênh legacy không hỗ trợ typed ACK nên chặn typed upload.
- Guide + recapture: hiển thị trạng thái Cũ/Mới và không chồng chế độ với yêu cầu chụp lại định kỳ.
- Kernel tính từng đoạn tại `dev-v13/replacement-period.js`, độc lập I/O; chỉ nhận bản ghi chuẩn đã được AI đọc và xác nhận hợp lệ. Không tự ghi CSDL, không dùng thay cho luồng bình thường.
- Không chỉnh CSDL, backend đang chạy, mã QR/TOKEN, auth, service worker, BC01–BC06 hoặc nhánh main.

## Kiểm tra đã chạy bằng fixture/mocks
- 21/21 ca kernel: 7 m³ (10–15–8–10), 13 m³ khi hai lần thay, 0 hợp lệ, thứ tự đồng bộ, chống trùng, thiếu ảnh/AI, chỉ số âm, khác dự án, kỳ khóa, ranh giới mơ hồ.
- 20 kiểm tra trạng thái controller: mở/chọn/hủy, lỗi giữ loại, lưu xong reset, token cũ không reset giao dịch mới.
- 9/9 ca frontend thực tế trích từ mã đã sửa, chạy với mock QR/IndexedDB/backend: bình thường giữ luồng cũ; OLD/NEW độc lập; không ghi đè biên nhận tháng; giữ ảnh nếu thiếu hỗ trợ; không báo lưu thành công khi lỗi; popup chặn chụp.
- Cú pháp JS và inline JS trong các file sửa: kiểm tra parse, không phải nghiệm thu trên thiết bị.
- Chạy lại: `node dev-v13/replacement-period.test.js` và `node dev-v13/frontend-contract.test.js`.

## Điều kiện bắt buộc trước Stage 2
1. Lấy toàn bộ mã Apps Script đang thực sự deploy MASTER R1 FIX01, manifest và schema dự án test; xác nhận Script ID và deployment đang phục vụ App. URL /exec không phải Script ID. Sao lưu trước chỉnh sửa.
2. Kiểm tra API POST batch, clientId/idempotency, token/dự án/phân quyền, khóa theo điểm đo/kỳ, hàng đợi AI, quyền ghi ngoài kỳ. Chỉ bổ sung THAY_DONG_HO ở cuối cấu trúc bảng phù hợp; không chèn giữa cột, không tăng trigger. Nếu cần thêm khóa ảnh tối thiểu, tận dụng clientId hiện có. Không để OLD/NEW đi vào bản ghi tháng hoặc tăng progress. Không bật UI khi chưa có nơi lưu độc lập.
3. Backend xác nhận lưu đúng loại trong kết quả batch: {ok:true,clientId:<id>,THAY_DONG_HO:"OLD"|"NEW"} chỉ sau lưu bền vững; gửi lặp phải trả đúng loại gốc, không tạo bản ghi lặp. Backend xác thực quyền/kỳ, không dựa vào kiểm tra phía App.
4. Chuẩn hóa ảnh được chấp nhận: projectId, meter, clientId, capturedAt, index, THAY_DONG_HO, accepted. Định danh lịch sử/chụp lại có tham chiếu bản ghi gốc, không tự ghép hai ảnh mơ hồ; chỉ các bản ghi hiệu lực. Gán theo mốc ghi thực tế, kể cả trường hợp ảnh đến muộn; cặp OLD/NEW qua ranh giới hoặc không đủ dữ liệu chuyển Cần xử lý. Không ghi đè kỳ khóa. Không tự ước tính.
5. Gọi kernel từ nguồn tiêu thụ hiện hành nếu có sự kiện thay. UNCHANGED giữ nguyên cơ chế cũ. Chỉ số kỳ trước/kỳ này vẫn là số thực tế. Lưu đúng một kết quả theo dự án/điểm đo/kỳ; kết quả dùng chung Kiểm tra–đối chiếu, Chốt kỳ, BC01–BC06. Lịch sử hiển thị đủ 4 ảnh (hoặc 2+2n). Tích hợp yêu cầu chụp lại OLD/NEW đúng loại riêng, không ghi đè ảnh định kỳ.
6. Xây adapter xác nhận capability backend theo phiên bản và dự án test. Chỉ khi kiểm chứng thực tế mới gọi `WaterReplacementV13.activateVerifiedBackend({version:13,typedAck:true,typedPersistence:true})`. Không kích hoạt bằng query string/localStorage; feature flag không thay thế xác thực quyền phía backend. Không gọi khi chưa đủ điều kiện.
7. Kiểm tra DOM thật: progressBar và Chờ, popup không làm tăng hàng thống kê, camera/QR, đăng nhập, thoát/đổi dự án, mất mạng, chụp lặp, yêu cầu chụp lại, service worker/cache, cập nhật version. Test độc lập trước ND; giữ PASS–LOCK. Xác nhận thứ tự chụp thực tế và bảo vệ kỳ khóa, báo cáo 7 m³. Không merge/deploy main trước PASS thực tế.

**Lưu ý:** code lõi đang đọc được có nút CHỤP hiện hành; chưa xác nhận bằng thiết bị cơ chế tự chụp ở các lớp bổ sung. Không thay đổi trigger chụp trong Stage 1. Mọi thử nghiệm camera, AI, schema, báo cáo và vận hành thực tế vẫn chưa thực hiện.
