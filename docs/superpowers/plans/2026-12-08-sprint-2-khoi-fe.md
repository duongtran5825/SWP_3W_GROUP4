# Sprint 2 FE của Khôi: kế hoạch triển khai

**Mục tiêu:** Hoàn thiện 19 task Sprint 2 của Khôi theo thiết kế đã duyệt và hợp đồng BE đang có.

**Kiến trúc:** Mở rộng trang hiện tại theo nhóm nghiệp vụ, dùng service qua `http`, TanStack Query và route registry. Dữ liệu về học phí, thanh toán, hủy và quyền lấy từ server.

**Công nghệ:** React, Ant Design, React Router, TanStack Query, Express API.

**Thiết kế:** `docs/superpowers/specs/2026-12-08-sprint-2-khoi-fe-design.md`.

## Ràng buộc

- Sử dụng quyền từ `@scms/shared`, không suy luận theo tên vai trò.
- Không giả lập kết quả hoặc tự tính quyết định nghiệp vụ và trạng thái thanh toán.
- Kiểm tra route BE thực sự được mount và payload validation trước khi kết nối; ghi rõ các phụ thuộc chưa có.
- Ưu tiên desktop, giữ các trạng thái tải, lỗi, trống và xác nhận.

## Công việc

### 1. Lớp và lịch: S2-13, S2-14, S2-27, S2-28, S2-41, S2-59

**Files:** `core/fe/src/pages/courses/`, `core/fe/src/pages/schedule/`, `core/fe/src/services/class.service.js`, `core/fe/src/services/dashboard.service.js`, `core/fe/src/router/routeRegistry.jsx`.

- [ ] Đối chiếu đăng ký hộ với `POST /classes/:id/orders` và lớp đã đăng ký; hiển thị phản hồi server và lỗi xung đột.
- [ ] Kết nối xem trước và xác nhận hủy với `/enrollments/:id/cancel-preview` và `/enrollments/:id/cancel` khi route BE đã được mount; giữ kết quả phí và hoàn do server quyết định.
- [ ] Tạo lịch cá nhân và lịch dạy theo tuần qua `/schedule/me` và `/schedule/teaching`, hiển thị theo quyền và trạng thái buổi.

### 2. Email: S2-55, S2-56, S2-57

**Files:** `core/fe/src/pages/members/`, `core/fe/src/pages/system/users/`, `core/fe/src/pages/auth/`, `core/fe/src/services/`.

- [ ] Đối chiếu contract đổi email và xác minh thủ công với route BE hiện hành; thực hiện khi endpoint sẵn sàng, ghi lại endpoint thiếu nếu không có.
- [ ] Hiển thị kênh hỗ trợ từ `GET /auth/support-contacts` trong luồng xác minh email.

### 3. Điểm danh: S2-60, S2-61, S2-62

**Files:** `core/fe/src/pages/attendance/`, `core/fe/src/services/attendance.service.js`, `core/fe/src/router/routeRegistry.jsx`.

- [ ] Nối check-in `POST /check-ins`, hiển thị cảnh báo và phản hồi server.
- [ ] Nối danh sách và ghi điểm danh buổi qua `GET` và `PUT /classes/sessions/:id/attendance`, kiểm soát quyền và kết quả lưu.
- [ ] Đối chiếu route lịch sử điểm danh được mount, hiển thị từng buổi và nhận xét theo khóa khi API sẵn sàng.

### 4. Thanh toán và đối soát: S2-58, S2-63 đến S2-68

**Files:** `core/fe/src/pages/payments/`, `core/fe/src/pages/reconciliation/`, `core/fe/src/services/payment.service.js`, `core/fe/src/services/reconciliation.service.js`, `core/fe/src/router/routeRegistry.jsx`.

- [ ] Hoàn thiện hiển thị kênh, hạn, tiền đã nhận và còn thiếu theo dữ liệu hóa đơn; ngừng hướng dẫn chuyển sau hạn dựa trên trạng thái server.
- [ ] Nối hội viên báo đã chuyển qua `POST /invoices/:id/claims` theo validation BE.
- [ ] Dùng các endpoint `/reconciliations` cho danh sách, chi tiết, gán tiền, xác nhận thừa, xử lý lặp và nhật ký liên hệ; dùng `/refunds` theo quyền để theo dõi hoàn.
- [ ] Với thao tác có hậu quả tài chính, hiển thị xác nhận và kết quả thật, xử lý lỗi, không lặp mutation khi đang gửi.

### 5. Rà soát và kiểm tra

- [ ] Đối chiếu từng task với giao diện, quyền, endpoint, trạng thái lỗi và các dữ liệu dài hoặc thiếu.
- [ ] Chạy `npm run lint -w @scms/fe`, `npm test -w @scms/fe`, `npm run build -w @scms/fe` và `git diff --check`.
- [ ] Kiểm tra các luồng có thể chạy bằng dữ liệu và quyền thực; ghi rõ kết quả và các phụ thuộc chưa được BE cung cấp.
