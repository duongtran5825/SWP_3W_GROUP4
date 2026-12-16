# Tài liệu Swagger API (OpenAPI 3.0)

Swagger UI đọc `swagger.json` khi backend khởi động. Khởi động lại backend sau khi thay file. Tra [danh mục Express](../huong-dan/api-hien-hanh.md) để tìm cả các route chưa có biểu mẫu trong Swagger.

## Kiểm tra bản cập nhật 16/12/2026

1. Chọn server `/api/v1` và đăng nhập bằng tài khoản thử có quyền phù hợp. Dùng **Authorize** cho các API yêu cầu JWT.
2. Gọi `GET /subjects`, xác định ID bộ môn. Với bộ môn thử, đặt số buổi bằng `PUT /subjects/{id}` với body `{"sessionCount":4}`. Ví dụ trong `POST /classes` dùng bốn buổi thứ Hai. Thay ngày, phòng, HLV và bộ môn bằng dữ liệu phù hợp trước khi gửi.
3. Kiểm tra `GET /notifications?readStatus=UNREAD`, `GET /users` và các trường `meta.unreadCount`, `meta.stats`. Dùng tài khoản có quyền phù hợp; đối chiếu phạm vi route trong [danh mục API](../huong-dan/api-hien-hanh.md) và [ma trận RBAC](../huong-dan/rbac-dong.md).

## File OpenAPI Spec
- File cấu hình JSON chính: `docs/tai-lieu-swagger/swagger.json`

## Cách mở Swagger UI trên trình duyệt
1. Chạy Backend:
   ```bash
   cd core/be
   npm run dev
   ```
2. Truy cập Swagger UI:
   - [http://localhost:3000/docs](http://localhost:3000/docs)
   - [http://localhost:3000/api/v1/docs](http://localhost:3000/api/v1/docs)

## Danh sách Endpoint hiện có (Prefix `/api/v1`)

### 1. Health
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Công khai | Kiểm tra trạng thái server và kết nối database |

### 2. Auth (Xác thực & Đăng ký)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Công khai (rate limit & khóa tạm) | Đăng nhập bằng email hoặc SĐT (Màn 1 – Task S1-01 / UC-UM-11) |
| `POST` | `/api/v1/auth/register` | Công khai (rate limit) | Đăng ký tài khoản hội viên online (Màn 1 – Task S1-30) |
| `POST` | `/api/v1/auth/password-resets` | Công khai (rate limit; không tiết lộ email có tài khoản hay không) | Gửi link đặt lại mật khẩu tới email (Màn S19 – Task S2-17) |

### 3. Members (Hội viên & Hồ sơ cá nhân)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/members/me` | `Bearer JWT` (chính chủ) | Xem hồ sơ cá nhân và số khóa có đăng ký trạng thái `BOOKED` (Màn S20 – Task S1-17) |
| `PATCH` | `/api/v1/members/me` | `Bearer JWT` (chính chủ) | Cập nhật họ tên và SĐT. Email mới chỉ có hiệu lực sau khi bấm xác nhận từ hộp thư mới (Màn S20 – S2-08) |
| `GET` | `/api/v1/members/:id` | `Bearer JWT` · `member.read` | Xem chi tiết hội viên và các đăng ký khóa học (Màn S22 – Task S1-32) |
| `GET` | `/api/v1/members` | `Bearer JWT` · `member.read` | Tìm theo tên/email/SĐT; lọc hội viên đã đăng ký, chưa đăng ký, đang chờ hoặc chưa xác minh email (Task S1-18) |
| `POST` | `/api/v1/members` | `Bearer JWT` · `member.create` | Đăng ký hội viên mới tại quầy |
| `PUT` | `/api/v1/members/:id` | `Bearer JWT` · `member.update` | Nhân viên cập nhật thông tin hội viên tại quầy |

### 4. Users (Quản lý tài khoản)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/users` | `Bearer JWT` · `user.read` | Danh sách tài khoản có phân trang, tìm kiếm `search`, lọc `roleId`, `status` (Màn 8 – Task S1-28) |

### 5. Roles & Permissions (Vai trò & Ma trận quyền)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/roles` | `Bearer JWT` · `role.read` | Danh sách vai trò kèm `userCount` và `permissionCodes` (Màn 8 – Task S1-29) |
| `POST` | `/api/v1/roles` | `Bearer JWT` · `role.create` | Tạo vai trò mới và gán danh sách quyền |
| `GET` | `/api/v1/roles/:id` | `Bearer JWT` · `role.read` | Xem chi tiết vai trò theo ID |
| `PUT` | `/api/v1/roles/:id` | `Bearer JWT` · `role.update` | Cập nhật tên/mô tả và danh sách quyền của vai trò |
| `DELETE` | `/api/v1/roles/:id` | `Bearer JWT` · `role.delete` | Xóa vai trò (không xóa role hệ thống hoặc role đang có tài khoản) |
| `PATCH` | `/api/v1/roles/:id/default` | `Bearer JWT` · `role.update` | Đặt làm vai trò mặc định khi tự đăng ký |
| `GET` | `/api/v1/permissions` | `Bearer JWT` · `role.read` | Lấy danh sách quyền nhóm theo module cho ma trận phân quyền (Màn 8 – Task S1-29) |

### 6. Settings (Cấu hình hệ thống)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/settings` | `Bearer JWT` · `setting.read` | Đọc các tham số vận hành hiện dùng, phân nhóm kèm metadata (Màn S27 – Task S1-19) |
| `PUT` | `/api/v1/settings` | `Bearer JWT` · `setting.update` | Sửa cấu hình hệ thống (tự động validate type/miền giá trị & ghi Audit log) (Màn S27 – Task S1-33) |
| `GET` | `/api/v1/audit-logs` | `Bearer JWT` · `audit.read` | Tra cứu nhật ký có phân trang, lọc theo người thực hiện, thao tác, đối tượng và thời gian (Màn S28 – Task S2-04) |

### 7. Notifications (Thông báo)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/notifications` | `Bearer JWT` (chính chủ) | Danh sách thông báo của tài khoản, lọc theo loại/trạng thái (Màn S21 – Task S1-07) |
| `PATCH` | `/api/v1/notifications/:id/read` | `Bearer JWT` (chính chủ) | Đánh dấu một thông báo thuộc tài khoản hiện tại là đã đọc (Màn S21 – Task S1-20) |
| `PATCH` | `/api/v1/notifications/read` | `Bearer JWT` (chính chủ) | Đánh dấu nhiều thông báo thuộc tài khoản hiện tại là đã đọc (Màn S21 – Task S1-20) |

### 8. Payments & Invoices (Thanh toán & Hóa đơn)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/invoices/:id` | `Bearer JWT` · `invoice.read_own` hoặc `invoice.read_all` | Xem chi tiết, trạng thái, hạn và QR SePay nếu còn đủ điều kiện. Hội viên chỉ xem hóa đơn của mình (S1-21, S2-05) |
| `GET` | `/api/v1/invoices/:id/receipt.pdf` | `Bearer JWT` · `invoice.read_own`, `invoice.export_own` hoặc `invoice.export` | Tải PDF A5 gồm ngày lập, thông tin hội viên, kênh hóa đơn và từng lần thu theo mẫu chuẩn (UC-PAY-07 – S3-15) |
| `GET` | `/api/v1/payments/me` | `Bearer JWT` · `payment.read_own` hoặc `payment.read_all` | Lịch sử các lần nhận tiền của tài khoản đang đăng nhập, lọc theo hóa đơn/kênh/thời gian (Màn 18 – Task S2-20) |
| `GET` | `/api/v1/payments` | `Bearer JWT` · `payment.read_all` | Lịch sử nhận tiền toàn trung tâm, có thể lọc theo hội viên và thời gian (Màn 18 – Task S2-20) |
| `POST` | `/api/v1/payments/sepay/webhook` | `Authorization: Apikey <SEPAY_WEBHOOK_API_KEY>` | Nhận, xác thực và xử lý giao dịch SePay; giao dịch chưa khớp được chuyển đối soát (Task S2-19) |

### 9. Rooms (Phòng tập)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/rooms` | `Bearer JWT` · `room.read` | Danh sách phòng, lọc theo tên và trạng thái hoạt động |
| `POST` | `/api/v1/rooms` | `Bearer JWT` · `room.create` | Tạo phòng tập thuộc loại phòng đang hoạt động (Task S1-22) |
| `PUT` | `/api/v1/rooms/:id` | `Bearer JWT` · `room.update` | Sửa thông tin phòng; kiểm tra sức chứa và lớp đang sử dụng (Task S1-22) |
| `DELETE` | `/api/v1/rooms/:id` | `Bearer JWT` · `room.delete` | Ngừng hoạt động phòng, không xóa dữ liệu; bị chặn nếu còn lớp sắp học (Task S1-22) |

### 10. Classes (Lớp học)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/classes/:id` | `Bearer JWT` · `class.read` hoặc `class.read_all` | Chi tiết lớp, bộ môn/phòng/HLV, lịch buổi, đăng ký, chỗ còn lại và điều kiện của người xem (Màn S24 – Task S1-24) |
| `DELETE` | `/api/v1/classes/:id` | `Bearer JWT` · `class.delete` | Hủy lớp, các buổi/lượt đăng ký liên quan, xử lý bồi hoàn và thông báo hội viên (Màn S25 – Task S1-23) |

### 11. Course Enrollment Cancellation (Hủy đăng ký khóa học)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/enrollments/:id/cancel-preview` | `Bearer JWT` · `class.cancel_self` hoặc `class.enroll_for_member` | Xem số đã trả, giá trị khóa còn lại, phí hủy và số tiền dự kiến hoàn (Task S2-15) |
| `POST` | `/api/v1/enrollments/:id/cancel` | `Bearer JWT` · `class.cancel_self` hoặc `class.enroll_for_member` | Hủy đăng ký, ghi nhận giá trị/phí và tạo yêu cầu hoàn để nhân viên xử lý (Task S2-15) |

### 12. Personal Schedule (Lịch cá nhân)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/v1/schedule/me` | `Bearer JWT` · `schedule.view_own` | Lịch tập tuần của hội viên đang đăng nhập, kèm trạng thái điểm danh và điều kiện báo nghỉ (Màn 10 – Task S2-16) |

### 13. Session Rescheduling (Đổi giờ buổi học)
| Method | Path | Xác thực / Quyền | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/v1/classes/sessions/:id/reschedule-preview` | `Bearer JWT` · `class.update` | Kiểm tra khung giờ, tài nguyên và lịch trùng trước khi đổi (Task S2-18) |
| `PATCH` | `/api/v1/classes/sessions/:id` | `Bearer JWT` · `class.update` | Đổi giờ buổi học tương lai, ghi lịch sử và gửi thông báo hội viên (Màn S26 – Task S2-18) |
