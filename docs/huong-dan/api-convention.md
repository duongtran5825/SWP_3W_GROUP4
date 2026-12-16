# Quy ước API

## Prefix, xác thực và quyền

Router API được mount dưới `API_PREFIX` (mặc định `/api/v1`). Các route cần đăng nhập nhận JWT qua `Authorization: Bearer <token>`; middleware hiện tại không đọc token từ cookie. Route công khai và route cần quyền được ghi trong [danh mục endpoint](api-hien-hanh.md).

`authorize(PERMISSIONS.A, PERMISSIONS.B)` cho phép người dùng có **ít nhất một** quyền được liệt kê. Đây chỉ là kiểm tra quyền ở router; service còn có thể giới hạn theo chủ sở hữu, lớp phụ trách hoặc trạng thái nghiệp vụ.

## Response JSON

Các response JSON thành công chuẩn dùng `sendSuccess`, `sendCreated` hoặc `sendNoContent` trong [api-response.js](../../core/be/src/common/utils/api-response.js).

`sendSuccess` mặc định trả HTTP 200 và:

```json
{"success": true, "message": "OK", "data": null}
```

`data` là `null` nếu không truyền; `meta` chỉ có khi endpoint truyền metadata. Với danh sách phân trang, `data` thường là mảng và `meta` có `page`, `pageSize`, `total`, `totalPages`. Một số endpoint bổ sung metadata riêng như `stats` hoặc `unreadCount`.

- `sendCreated` trả HTTP 201.
- `sendNoContent` trả HTTP 204, không có body.
- `sendSuccess` có thể nhận status khác; ví dụ yêu cầu gửi email xác minh trả HTTP 202. Không suy ra status chỉ từ HTTP method.

API tải PDF/Excel, ảnh hoặc nội dung nhị phân không dùng JSON envelope thành công; xem `Content-Type` và response của endpoint tương ứng.

## Request, validation và lỗi

Đầu vào được kiểm tra bằng Zod qua [validate.middleware.js](../../core/be/src/common/middlewares/validate.middleware.js). Controller đọc dữ liệu đã parse tại `req.validated.body`, `req.validated.query` và `req.validated.params`, không đọc trực tiếp dữ liệu chưa validate. Giá, trạng thái thanh toán, quyền sở hữu và quyền học do backend xác định; không coi các giá trị client gửi là đáng tin.

Lỗi JSON chuẩn có dạng:

```json
{"success": false, "code": "ERROR_CODE", "message": "Mô tả lỗi"}
```

`details` có thể được thêm khi có thông tin cụ thể; lỗi validation thường chứa các mục `{ "field": "...", "message": "..." }`. `stack` chỉ được trả cho lỗi server khi chạy development. Việc chuẩn hóa lỗi được thực hiện trong [error.middleware.js](../../core/be/src/common/middlewares/error.middleware.js).

Các route dùng phân trang chung nhận `page` (mặc định 1) và `pageSize` (mặc định 10, tối đa 100); schema và metadata ở [pagination.js](../../core/be/src/common/utils/pagination.js). Metadata bổ sung có thể tính theo toàn bộ tập dữ liệu đã lọc, không nhất thiết chỉ trang hiện tại.

## Quy tắc nghiệp vụ cần lưu ý

- Lớp có học phí dùng `POST /classes/:id/orders`; API đăng ký trực tiếp `POST /classes/:id/enrollments` và `/classes/:id/enrollments/me` chỉ nhận lớp miễn phí.
- Xem trước hủy bằng `GET /enrollments/:id/cancel-preview`, sau đó hủy bằng `POST /enrollments/:id/cancel`. Hiện router không đăng ký API đổi khóa cho đăng ký lớp.
- Khai báo đã chuyển tiền chỉ mở yêu cầu kiểm tra; webhook và đối soát có điều kiện xử lý riêng.
- Danh mục gói ở `/membership-plans`; tạo đơn tại quầy và tự mua lần lượt ở `/memberships/orders` và `/memberships/me/orders`.
- `sessionCount` của bộ môn là số nguyên dương hoặc `null`; tạo lớp cần bộ môn đã cấu hình số buổi và lịch có đúng số buổi đó. Xem [mô hình khóa học và demo](s3-10-mo-hinh-khoa-hoc-va-demo.md).
- `GET /users` trả `meta.stats` theo bộ lọc. `GET /notifications` trả `meta.unreadCount` cho toàn bộ thông báo chưa đọc của tài khoản, không chỉ trang hoặc bộ lọc đang xem.

Khi cập nhật API, đối chiếu [router chính](../../core/be/src/routes.js), [middleware xác thực](../../core/be/src/common/middlewares/auth.middleware.js), [danh mục route hiện hành](api-hien-hanh.md) và [ma trận RBAC](rbac-dong.md).
