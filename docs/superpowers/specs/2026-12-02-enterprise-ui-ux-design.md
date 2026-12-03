# Đề xuất nâng cấp UI/UX doanh nghiệp cho Sports Center

**Trạng thái:** Người dùng đã duyệt; phần nâng cấp trong phạm vi đã được triển khai.

## Mục tiêu

Chuẩn hóa các màn hình đang được route trong ứng dụng để nhân viên trung tâm và hội viên tìm thông tin, xử lý tác vụ và đọc trạng thái nhanh hơn trên desktop lẫn điện thoại. Phong cách gọn, đáng tin cậy, phù hợp phần mềm vận hành; không dùng hình minh họa hoặc câu chữ quảng bá kiểu mẫu, không thêm hiệu ứng trang trí.

Ưu tiên tối ưu desktop theo yêu cầu mới nhất; mobile giữ các thao tác và trạng thái thiết yếu, chưa mở rộng thêm vòng polish riêng.

## Kết quả rà soát ban đầu

- Dashboard dành chỗ lớn cho lời chào chung nhưng còn ít thông tin vận hành và khoảng trống lớn.
- Danh sách lớp có thẻ cao, tên lớp dài làm trang cuộn nhiều; màn chi tiết lớp dùng lưới thông tin rộng.
- Bảng quản lý lớp và tài nguyên bị khuất cột trên màn hình nhỏ, khó chạm tới trạng thái và thao tác.
- Bộ lọc hóa đơn chồng lấn ở kích thước điện thoại.
- Màn đăng nhập dùng panel quảng bá lớn; liên kết đăng ký và quên mật khẩu đã hiện nhưng route chưa được đăng ký.
- Nhiều file CSS cùng định nghĩa lại bề mặt, màu và khoảng cách, làm các màn hình lệch nhau.

## Phạm vi

Thiết kế và nâng cấp các route đang hoạt động: dashboard; lớp đang mở và chi tiết; danh sách, tạo, sửa, chi tiết lớp quản lý; danh mục bộ môn/phòng; danh sách và chi tiết hóa đơn; đăng nhập. Bổ sung route/màn đăng ký, quên mật khẩu và đặt lại mật khẩu để hoàn chỉnh các liên kết xác thực.

Giữ nguyên quyền, giá, trạng thái nghiệp vụ, quyết định tạo hóa đơn/hàng chờ và quy tắc lớp. Không thiết kế các trang còn là placeholder và chưa được route. Không thêm số liệu mẫu hoặc tuyên bố kinh doanh không lấy từ API.

## Hướng thiết kế

- Giữ React, Ant Design, sidebar/header hiện tại và thương hiệu Sports Center; dùng font hệ thống `Segoe UI, system-ui, Arial, sans-serif`.
- Dùng palette ngữ nghĩa hiện có: hành động teal `#115e59`, nền `#f2f6f3`, bề mặt trắng, chữ xanh đậm `#13302f`; màu thành công, cảnh báo, lỗi chỉ dùng cho đúng trạng thái. Cả sáng và tối dùng cùng ý nghĩa màu.
- Chuẩn hóa token dùng chung, loại bỏ các giá trị xanh/navy cũ khi chúng ghi đè palette. Giảm bo góc thẻ xuống mức tiết chế, đường viền nhẹ; bỏ gradient, bóng trang trí, icon lặp và hero quá lớn.
- Dùng một thang khoảng cách 4/8/12/16/24/32 px, tiêu đề trang rõ, nhãn trường cố định, nút chính nhất quán và vùng bấm tối thiểu 44 px.
- Desktop giữ bảng cho dữ liệu cần so sánh; ưu tiên mật độ vừa phải, tiêu đề cột và thao tác theo hàng. Trên mobile, chuyển dữ liệu lớp/tài nguyên/hóa đơn thành hàng thẻ có thứ tự ưu tiên, giữ trạng thái và hành động chính nhìn thấy; tránh bắt người dùng cuộn ngang để tìm nút.
- Dashboard ưu tiên lối tắt theo quyền và thông tin do API cung cấp. Nếu chưa có dữ liệu, hiện trạng thái trống rõ ràng thay vì dựng KPI.
- Giữ đầy đủ nhãn, trạng thái tải/lỗi/trống/thành công, tương phản, focus bàn phím và thông báo lỗi cạnh trường nhập.

## Bố cục tham khảo

```text
Desktop
┌──────────── sidebar ────────────┬──────── header / tài khoản ────────┐
│ Điều hướng theo quyền           │ Breadcrumb · tiêu đề · thao tác   │
│                                 ├────────────────────────────────────┤
│                                 │ Bộ lọc / nội dung / bảng           │
└─────────────────────────────────┴────────────────────────────────────┘

Mobile
┌──────── header / nút menu ──────┐
│ Tiêu đề và thao tác chính       │
│ Bộ lọc xếp dọc                  │
│ Thẻ dữ liệu: định danh, trạng   │
│ thái, thông tin phụ, hành động  │
└────────────────────────────────┘
```

## Luồng xác thực

- Đăng ký dùng `POST /auth/register` đang có, với họ tên, email, số điện thoại tùy chọn, mật khẩu và xác nhận mật khẩu. Lỗi trùng thông tin hiển thị ở trường liên quan; thành công có hướng dẫn bước tiếp theo.
- Quên mật khẩu nhận email và hiển thị thông báo trung tính như nhau để không tiết lộ email có tài khoản hay không.
- Đặt lại mật khẩu kiểm tra token trước khi hiện form, yêu cầu nhập và xác nhận mật khẩu mới, rồi hướng dẫn quay lại đăng nhập.
- Trong source hiện tại, các hàm FE gọi reset đã khai báo nhưng BE chưa có route tương ứng. Phạm vi đề xuất bổ sung các endpoint reset cần thiết bằng bảng `password_reset_tokens`, mailer và cấu hình/rate limit hiện có; dùng token dùng một lần đã băm, kiểm tra hạn dùng và phản hồi không tiết lộ tài khoản. Không cần tạo bảng token mới.
- Source BE trong checkout này cũng chưa khai báo `POST /auth/login`; đợt này giữ nguyên giao diện login và service contract hiện tại, không mở rộng sang triển khai xác thực đăng nhập.
- Nếu SMTP chưa cấu hình, giữ hành vi hỗ trợ môi trường phát triển hiện có; giao diện không được khẳng định email đã được gửi tới một địa chỉ đã đăng ký.

## Thứ tự triển khai đề xuất

1. Chuẩn hóa token và vỏ trang; giảm nội dung quảng bá ở khu vực xác thực.
2. Sửa responsive cho bộ lọc và bảng; chuẩn hóa tiêu đề trang, nhãn trạng thái, vùng thao tác.
3. Tinh gọn dashboard, danh sách lớp, chi tiết lớp và biểu mẫu quản lý.
4. Thêm màn/route xác thực và nối đăng ký, yêu cầu reset, kiểm tra token, đặt mật khẩu mới.
5. Rà soát các trạng thái responsive, focus bàn phím, màu sáng/tối và nội dung tiếng Việt trên các route trong phạm vi.

## Điều kiện chấp nhận

- Không có bộ lọc, cột hay nút thao tác bị chồng hoặc mất khỏi vùng dùng được ở màn hình nhỏ.
- Mỗi trang có tiêu đề, mục đích, thao tác chính và trạng thái tải/lỗi/trống dễ nhận ra.
- Sáng và tối giữ tương phản, màu trạng thái có nghĩa thống nhất; điều khiển dùng được bằng bàn phím.
- Đăng ký/reset gửi đúng payload qua service; lỗi API được trình bày thật, không giả lập thành công.
- Không thay đổi rule, quyền, giá hoặc dữ liệu nghiệp vụ hiện có.
