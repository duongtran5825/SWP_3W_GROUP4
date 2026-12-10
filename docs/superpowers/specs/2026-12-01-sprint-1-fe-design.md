# Sprint 1 frontend của Khôi

Triển khai S1-56 đến S1-68 trên `sprint-1/fe-khoi` từ `dev`. Hội viên xem lớp đang mở, lịch buổi, học phí và tạo đơn hoặc tham gia hàng chờ. Người có quyền quản lý xem lớp và học viên, tạo, sửa hoặc hủy lớp, cập nhật bộ môn và phòng. Hóa đơn hiển thị hạn và đăng ký liên quan, cung cấp PDF để tải hoặc in theo quyền.

## Cách tích hợp

Chọn triển khai frontend trên khung hiện tại và đối chiếu API với dự án lịch sử tại `645c979`. Prisma schema và bộ quyền trùng giữa hai bản. Chạy frontend mới với backend lịch sử trong môi trường kiểm thử riêng khi dịch vụ dữ liệu sẵn sàng. Đưa backend lịch sử vào nhánh sẽ làm thay đổi phạm vi của nhóm BE và kéo theo những module ngoài các task được giao. Chạy với mock chỉ dùng để kiểm tra frontend và tình huống lỗi.

## Giao diện và nghiệp vụ

- Giữ Ant Design, Inter và theme sáng/tối của dự án. Dùng màu nền `#f6f8fc`, bề mặt `#ffffff`, chữ `#17243b`, thao tác `#2563eb`, đường phân cách `#dce3ee` và cảnh báo `#925400` qua token hiện có. Màn lớp ưu tiên lịch, chỗ và học phí. Màn quản lý dùng bảng và thao tác theo quyền. Màn hóa đơn đặt hạn và tổng tiền cạnh chi tiết thanh toán.
- Màn lớp hội viên hiển thị giá từ server. Khi hội viên xác nhận, server quyết định tạo hóa đơn hoặc đưa vào hàng chờ. Hóa đơn giữ nguyên hạn server trả và trạng thái đăng ký lấy từ API theo phạm vi quyền.
- Màn quản lý lớp dùng khoảng ngày và mẫu lịch tuần để server sinh lịch buổi. Khi sửa, hiển thị ảnh hưởng trước khi lưu. Hủy lớp và ngừng hoạt động phòng có xác nhận. Chỉnh riêng một buổi, thay HLV, bảo trì phòng và vận hành hàng chờ nằm trong các task sprint sau.
- Đăng ký route trong registry. Kiểm tra quyền với `PERMISSIONS`, gọi API qua `http` và dùng TanStack Query. Hiển thị lỗi API để người dùng biết cách thử lại. Dùng [quy tắc code](../../huong-dan/quy-tac-code.md) và [kiến trúc dự án](../../huong-dan/cau-truc-du-an.md).
