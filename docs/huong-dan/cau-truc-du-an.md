# Cấu trúc và kiến trúc

| Thư mục | Trách nhiệm |
| --- | --- |
| `core/shared/src` | Permission registry, khóa cấu hình và hằng số dùng chung |
| `core/be/src` | Express API, middleware, module nghiệp vụ và tác vụ nền |
| `core/be/prisma` | Schema, migration và seed |
| `core/be/tests` | Kiểm thử backend bằng Vitest |
| `core/fe/src` | Trang React, component, service gọi API, hook và store |
| `tests/e2e` | Kiểm thử luồng trình duyệt bằng Playwright |
| `docs` | Tài liệu yêu cầu, kế hoạch, sơ đồ, báo cáo, Swagger và hướng dẫn hiện có |
| `scripts/reporting` | Nguồn sinh bộ tài liệu hiện hành |

Luồng API: router → xác thực → kiểm tra quyền → validation → controller → service → Prisma/MySQL. Mã cụ thể có thể thêm kiểm tra phạm vi trong service; router dùng `authorize` với ít nhất một quyền trong danh sách.

Backend tách tài khoản, hội viên, danh mục, lớp và lịch, đăng ký khóa, gói tập, thanh toán, đối soát, hoàn tiền, điểm danh, tập luyện, hỗ trợ, hồ sơ, thông báo, tổng kết và báo cáo. [Router chính](../../core/be/src/routes.js) xác định các module được mở qua HTTP. Frontend hiển thị dữ liệu từ API. Backend quyết định giá, trạng thái thanh toán và quyền học.

Khi tra cứu chức năng, bắt đầu từ [route giao diện](../../core/fe/src/router/routeRegistry.jsx), tìm service trong `core/fe/src/services`, rồi đối chiếu [danh mục API](api-hien-hanh.md), [quy ước API](api-convention.md) và [ma trận RBAC](rbac-dong.md). Kiểm tra validation và schema tại module backend tương ứng để xác nhận các trường hiện hành.

Worker khởi tạo trong vòng đời server để hết hạn hóa đơn, xử lý hàng chờ, kết thúc/tổng kết khóa và thông báo/email. Tài liệu không giả định có broker hoặc microservice độc lập. Nguồn: `core/be/src/server.js`, `routes.js`, từng module và `core/fe/package.json`.
