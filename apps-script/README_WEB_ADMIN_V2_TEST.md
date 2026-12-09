# WEB QUẢN TRỊ V2 – TEST

- URL: quan-tri-web-v2.html?project=ND (V1 và App điện thoại giữ nguyên).
- Khi chưa cập nhật Apps Script: thông tin tên dự án và danh mục tham khảo lấy từ bqldata kỳ ghi; không phải danh mục gốc. In tem QR bị khóa.
- Để bật danh mục gốc: thêm file 36_Web_Admin_Catalog_Read_V20.gs vào dự án Apps Script đang phục vụ App V20. Chèn đúng nhánh cataloglist từ file 25_BQL_Actions_V20.gs đã cập nhật vào hàm waterBqlActionV20_ (hoặc thay file sau khi đối chiếu bản live). Tạo phiên bản mới trong deployment hiện hành để giữ nguyên URL Web App. Không thay doPost/doGet, không tạo trigger. Backup trước khi sửa.
- API chỉ đọc A2:M2 của THONG_TIN_DU_AN và B3:G4002 của DANH_MUC_DONG_HO. Kiểm tra quyền Quản lý server-side và mã dự án. QR chỉ in từ payload đã lưu; dùng trang in QR V20 hiện có (trang này dùng dịch vụ QR QuickChart hiện hữu). Không tự sinh token.
- Chưa triển khai thêm/sửa/xóa danh mục, in hàng loạt, chốt kỳ, lịch sử. Không sử dụng kỳ ghi để thay thế danh mục chính thức.
- Test: đăng nhập quản lý ND, so khớp danh mục với sheet, kiểm tra QR từng mẫu, test tài khoản nhân viên bị từ chối, kiểm tra V1/App không đổi. Không ghi dữ liệu để test V2.

## V2.5 – Thông tin dự án / Sửa – Lưu – Đóng
Cập nhật cả 25_BQL_Actions_V20.gs và 36_Web_Admin_Catalog_Read_V20.gs (bản GitHub mới nhất). Sao lưu bản đang chạy, đối chiếu các phần khác trước khi thay. Deploy phiên bản mới vào deployment Web App đang dùng, giữ URL. Không chạy hàm tạo dự án hoặc trigger. Lưu qua projectinfosave yêu cầu quyền quản lý, đúng project, đúng Registry và phiên bản dữ liệu chưa thay đổi. Chỉ sửa địa chỉ, đơn vị, người quản lý, ngày ghi, bình quân, ghi chú và ảnh. Không đổi tên đăng ký/mã/trạng thái; bảo toàn công thức I2 và thời điểm K2. Không đổi quyền chia sẻ ảnh. Nếu còn báo 'Thao tác BQL không hợp lệ', deployment vẫn chưa nhận API mới.
