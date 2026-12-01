# Tài liệu Swagger API (OpenAPI 3.0)

Thư mục này chứa tài liệu OpenAPI / Swagger API cho hệ thống SWP391.

## 📄 File OpenAPI Spec:
* File cấu hình JSON chính: `docs/tai-lieu-swagger/swagger.json`

## 🚀 Cách mở Swagger UI trên Trình Duyệt:
1. Chạy Backend bằng lệnh:
   ```bash
   cd core/be
   npm run dev
   ```
2. Mở trình duyệt web và truy cập vào một trong các địa chỉ sau:
   * **Swagger UI Trang Chủ:** [http://localhost:3000/docs](http://localhost:3000/docs)
   * **Swagger UI API Prefix:** [http://localhost:3000/api/v1/docs](http://localhost:3000/api/v1/docs)

## 📌 Các Endpoint API đã cập nhật:
* **GET `/api/v1/users`** - Danh sách tài khoản (Màn 8 / Task S1-28)
  * Yêu cầu Header: `Authorization: Bearer <JWT_TOKEN>`
  * Yêu cầu Quyền: `user.read`
  * Query Parameters hỗ trợ: `page`, `pageSize`, `search`, `roleId`, `status`
