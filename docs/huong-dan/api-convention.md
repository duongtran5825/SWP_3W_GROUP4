# Quy ước API

Prefix lấy từ `API_PREFIX`; router tổng ở `core/be/src/routes.js`. Controller dùng `sendSuccess`, `sendCreated` hoặc `sendNoContent`.

Thành công thông thường:

```json
{"success": true, "message": "OK", "data": {}, "meta": {}}
```

`meta` chỉ xuất hiện khi có dữ liệu phân trang/metadata. HTTP 201 dùng khi tạo mới, 204 không có body. Lỗi được xử lý qua middleware lỗi, có mã và thông báo; validation không cho client tự quyết định các trường số tiền/quyền học do server tính.

Các nhóm API được liệt kê trong [danh mục trích từ router](api-hien-hanh.md). Danh mục ghi điều kiện quyền nhìn thấy tại từng route; một số quyền nằm ở middleware chung và phạm vi nằm trong service, nên phải đọc cả nguồn trước khi sửa quyền.

Phân biệt các luồng:

- Mua khóa có học phí dùng `POST /classes/:id/orders`, tạo hóa đơn và PENDING_PAYMENT.
- API enrollment trực tiếp chỉ phục vụ lớp giá 0; không dùng để bỏ qua thanh toán khóa có học phí.
- Xem trước bằng `GET /enrollments/:id/cancel-preview`, sau đó hủy bằng `POST /enrollments/:id/cancel`. Router hiện tại không đăng ký `change-preview` và `change` cho đăng ký lớp.
- Khai báo đã chuyển chỉ tạo phiếu cần kiểm tra. Webhook nhận tiền và đối soát có điều kiện riêng.
- Backend đăng ký danh mục gói tại `/membership-plans`, đơn gói tại `/memberships/orders` và `/memberships/me/orders`. Xem quyền cụ thể trong [danh mục route](api-hien-hanh.md).
- API bộ môn cho phép `sessionCount` là số nguyên dương hoặc `null`. Khi tạo lớp, backend yêu cầu số buổi đã cấu hình và lịch đúng số buổi đó. Xem [ví dụ và giới hạn](cap-nhat-2026-12-16.md).
- `GET /users` trả `meta.stats` theo bộ lọc. `GET /notifications` trả `meta.unreadCount` trên toàn bộ hộp thư của người dùng. Hai giá trị này không tính riêng trang đang xem.

Đối chiếu [router chính](../../core/be/src/routes.js), [router thanh toán](../../core/be/src/modules/payment/payment.routes.js) và [hàm trả phản hồi](../../core/be/src/common/utils/api-response.js).
