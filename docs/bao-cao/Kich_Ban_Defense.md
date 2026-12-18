# Kịch bản Vấn đáp Bảo vệ Đồ án SWP391 (Hội đồng Defense Script)
**Dự án:** Sports Center Management System (SCMS)  
**Mục đích:** Tài liệu tổng hợp các câu hỏi phản biện tiềm năng từ Hội đồng, kèm câu trả lời ngắn gọn, dễ hiểu và **Action (Đường dẫn file code & dòng code cần mở để chỉ tay cho thầy cô xem)**.

---

## CÂU HỎI 1: Giải thích về Zod và cách nhóm em áp dụng nó trong dự án?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, Zod là thư viện kiểm tra và xác thực dữ liệu đầu vào (Validation & Schema). Nhóm em dùng Zod như một 'anh bảo vệ cổng' cho Backend. Trước khi dữ liệu từ phía React Client đi vào Controller hay Database, Zod sẽ kiểm tra xem đúng định dạng chưa (ví dụ: email có đúng chuẩn không, mật khẩu đủ 6 ký tự không, sức chứa lớp có phải số dương không). Nếu sai, Zod chặn lại ngay và trả về lỗi 400 Bad Request; nếu đúng, Zod cung cấp dữ liệu sạch cho service xử lý ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Middleware kiểm tra chung:**
   - 📂 `core/be/src/common/middlewares/validate.middleware.js`
   - 👉 **Chỉ tay vào dòng 18–32**: Hàm `validate` gọi `.safeParse(req[target])` để kiểm tra body, query, params của mọi request trước khi vào controller.
2. **Mở file định nghĩa luật (Schema):**
   - 📂 `core/be/src/modules/auth/auth.validation.js`
   - 👉 **Chỉ tay vào dòng 10–25**: Định nghĩa schema đăng nhập/đăng ký bằng `z.object({ email: z.string().email(), password: z.string().min(6) })`.

---

## CÂU HỎI 2: Hệ thống dùng cơ chế gì để kết nối Database? Hãy giải thích về Prisma ORM?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, nhóm em sử dụng **Prisma ORM** làm cầu nối giữa code Node.js/Express và cơ sở dữ liệu MySQL. Thay vì phải viết các câu lệnh SQL thủ công rất dễ lỗi, Prisma cung cấp các hàm đối tượng JavaScript trực quan (như `prisma.gymClass.findMany()`). Ngoài ra, Prisma giúp nhóm quản lý cấu trúc bảng tập trung tại một file schema duy nhất, tự động sinh migration và quản lý chặt chẽ các mối quan hệ giữa các bảng (relations) ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file cấu trúc cơ sở dữ liệu:**
   - 📂 `core/be/prisma/schema.prisma`
   - 👉 **Chỉ tay vào dòng đầu (định nghĩa DataSource) và các model** (`model User`, `model GymClass`, `model Invoice`) để thấy toàn bộ quan hệ ERD được khai báo bằng code.
2. **Mở file service truy vấn thực tế:**
   - 📂 `core/be/src/modules/class/class-read.service.js`
   - 👉 **Chỉ tay vào phần gọi `prisma.gymClass.findMany(...)` hoặc `prisma.$transaction(...)`**.

---

## CÂU HỎI 3: Giải thích về Docker, cách hoạt động của nó, tại sao áp dụng vào dự án và nó đang được cấu hình ở đâu?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, **Docker** là nền tảng ảo hóa container giúp đóng gói ứng dụng và môi trường chạy vào trong các container độc lập. 
> - **Cách hoạt động**: Thay vì cài đặt MySQL trực tiếp thủ công nặng nề trên máy host, Docker chạy cơ sở dữ liệu MySQL bên trong một container biệt lập, đảm bảo môi trường chạy trên máy của mọi thành viên trong nhóm luôn đồng nhất 100%.
> - **Lý do áp dụng**: Giúp loại bỏ hoàn toàn lỗi 'máy tôi chạy được nhưng máy bạn lỗi', đồng thời giúp nhóm khởi động và tắt cơ sở dữ liệu cực kỳ nhanh chóng chỉ với một câu lệnh.
> - **Nơi cấu hình**: Được cấu hình trực tiếp tại file `docker-compose.yml` ở thư mục gốc dự án ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file cấu hình Docker:**
   - 📂 `docker-compose.yml` (tại thư mục gốc dự án `D:/SWP391_3W/docker-compose.yml`)
   - 👉 **Chỉ tay vào service `mysql`**: Giải thích image `mysql:8.4`, port `3306`, biến môi trường `MYSQL_DATABASE=scms` và `MYSQL_ROOT_PASSWORD=scms_root`.

---

## CÂU HỎI 4: Giải thích về Vitest và Playwright Test, nhóm em áp dụng chúng ở đâu trong dự án?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, nhóm em áp dụng mô hình kiểm thử tự động toàn diện gồm hai công cụ:
> 1. **Vitest (Unit & Integration Tests)**: Chạy kiểm thử tốc độ cao cho các service logic nghiệp vụ phía Backend và Frontend (như logic LoginThrottle chống brute-force, tính toán tài chính, điểm danh). Hiện tại dự án có hơn 350 unit test chạy xanh mướt.
> 2. **Playwright (End-to-End / Browser Tests)**: Kiểm thử tự động toàn bộ luồng người dùng thực tế trên trình duyệt (như luồng đăng ký hội viên, đặt lịch lớp, thanh toán counter và xuất báo cáo).
> - **Nơi áp dụng**: Vitest nằm ở thư mục `core/be/tests/` và `core/fe/src/**/*.test.js`; Playwright nằm ở thư mục `tests/e2e/` ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file test Vitest tiêu biểu (Backend):**
   - 📂 `core/be/tests/auth-login-lock.test.js`
   - 👉 **Chỉ tay vào cấu trúc test**: `test('S3-02: temporary login lockout', ...)` kiểm tra tính năng khóa tài khoản tạm thời.
2. **Mở file test Playwright tiêu biểu (E2E):**
   - 📂 `tests/e2e/counter-payment.spec.mjs` (hoặc `tests/e2e/sprint3-courses.spec.mjs`)
   - 👉 **Chỉ tay vào test case**: Minh họa cách Playwright tự động thao tác trên trang web thực tế.

---

## CÂU HỎI 5: Giải thích về luồng Đăng ký, Đăng nhập và cơ chế xác thực JWT?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, hệ thống xác thực của nhóm em hoạt động theo các bước sau:
> 1. **Luồng Đăng ký (Register)**: Người dùng nhập thông tin. Backend kiểm tra trùng lặp, mã hóa mật khẩu bằng **Bcrypt**, tạo user và tự động gửi email kích hoạt qua **SMTP**.
> 2. **Luồng Đăng nhập (Login)**: Người dùng nhập thông tin. Hệ thống kiểm tra **LoginThrottle** (chống brute-force 5 lần sai), so sánh mật khẩu mã hóa, sau đó cấp một **JWT (JSON Web Token)** chứa thông tin userId, role và permissions về cho Client.
> 3. **Cơ chế JWT (JSON Web Token)**: Client lưu JWT vào localStorage/state, và gửi kèm trong header `Authorization: Bearer <token>` ở mọi request tiếp theo. Server dùng middleware `authenticate` để giải mã và xác thực token mà không cần lưu session trên cơ sở dữ liệu ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file service xử lý đăng ký và đăng nhập:**
   - 📂 `core/be/src/modules/auth/auth.service.js`
   - 👉 **Chỉ tay vào hàm login/register**: Xem cách tạo JWT (`jwt.sign`) và băm mật khẩu (`bcrypt.hash`).
2. **Mở file middleware xác thực JWT:**
   - 📂 `core/be/src/common/middlewares/auth.middleware.js`
   - 👉 **Chỉ tay vào hàm `authenticate`**: Kiểm tra header `Authorization` và giải mã token để gán vào `req.user`.

---

## CÂU HỎI 6: Login Throttle là gì và hoạt động ra sao trong hệ thống?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, **Login Throttle** là cơ chế bảo mật dùng để chống các cuộc tấn công dò mật khẩu tự động (**Brute-force / Dictionary attack**). 
> - **Cách hoạt động**: Khi người dùng nhập sai mật khẩu, hệ thống ghi nhận số lần thất bại của tài khoản đó. Nếu nhập sai liên tiếp **5 lần**, hệ thống sẽ tạm thời **khóa đăng nhập tạm thời** trong một khoảng thời gian cấu hình sẵn, trả về lỗi từ chối yêu cầu, giúp bảo vệ tài khoản khỏi kẻ gian dò password ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file service xử lý Login Throttle:**
   - 📂 `core/be/src/modules/auth/auth.service.js` (hoặc logic kiểm tra khóa đăng nhập)
   - 👉 **Chỉ tay vào hàm kiểm tra số lần đăng nhập sai**.
2. **Mở file Unit Test kiểm tra Login Throttle:**
   - 📂 `core/be/tests/auth-login-lock.test.js`
   - 👉 **Chỉ tay vào test case**: `test('S3-02: temporary login lockout')` để chứng minh nhóm có viết test tự động kiểm chứng tính năng này.

---

## CÂU HỎI 7: Giải thích luồng gửi email, SMTP send email, cấu hình ở đâu và áp dụng cho những role nào?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, hệ thống sử dụng thư viện **Nodemailer** kết hợp giao thức **SMTP** để gửi email tự động:
> - **Cấu hình ở đâu**: Được cấu hình tại file môi trường `core/be/.env` với các biến `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`.
> - **Luồng hoạt động**: Khi có sự kiện (như đăng ký tài khoản, quên mật khẩu, hoặc công bố tổng kết khóa học), service gọi hàm `sendMail()`. Nodemailer kết nối tới SMTP server (như Gmail SMTP hoặc Mailtrap) để đẩy email HTML chứa link xác minh đi. Nếu chưa cấu hình `MAIL_HOST`, hệ thống có cơ chế fallback in nội dung ra log console.
> - **Áp dụng cho những role nào**: Áp dụng cho **TẤT CẢ CÁC ROLE** trong hệ thống (`Member`, `Coach`, `Receptionist`, `Center Manager`) khi cần xác thực email, khôi phục tài khoản hoặc nhận thông báo kết quả khóa học."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file cấu hình Nodemailer Mailer:**
   - 📂 `core/be/src/common/mail/mailer.js`
   - 👉 **Chỉ tay vào hàm `sendMail`**: Dùng `nodemailer.createTransport` và `smtp.sendMail`.
2. **Mở file mẫu giao diện email (Templates):**
   - 📂 `core/be/src/common/mail/mail-templates.js`
   - 👉 **Chỉ tay vào các hàm**: `buildVerificationEmail`, `buildPasswordResetEmail`.

---

## CÂU HỎI 8: Giải thích luồng upload ảnh đại diện (avatar) / ảnh bìa (cover) và cơ chế lưu trữ dữ liệu hình ảnh trong cơ sở dữ liệu?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, luồng upload ảnh cá nhân hoạt động như sau:
> - **Luồng upload**: Người dùng chọn ảnh (JPG, PNG, WebP tối đa 2MB) từ máy tính thông qua component Upload. Frontend gửi dữ liệu binary lên API `PUT /me/avatar` (or `/me/coach-profile/cover`).
> - **Cơ chế lưu trữ**: Ảnh **không** lưu thành file tĩnh trên ổ cứng server mà được **lưu trực tiếp trong MySQL** dưới dạng nhị phân (`BYTES / BLOB`) trong bảng **`CoachProfile`** (các trường `avatarData`, `avatarMime`).
> - **Tối ưu hóa**: Trước khi lưu vào DB, backend sử dụng thư viện **Sharp** để xử lý nén, crop và **chuyển đổi định dạng sang WebP** (chất lượng 86%, max 512px cho avatar) giúp tối ưu dung lượng lưu trữ và tăng tốc độ tải trang ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file xử lý ảnh profile / Sharp:**
   - 📂 `core/be/src/modules/profile/profile-avatar.service.js`
   - 👉 **Chỉ tay vào hàm `updatePhoto` & `preparePhoto`**: Thấy cách dùng `sharp(body).resize(...).webp().toBuffer()` để tối ưu ảnh trước khi ghi vào database.
2. **Mở file định nghĩa bảng trong Database:**
   - 📂 `core/be/prisma/schema.prisma`
   - 👉 **Chỉ tay vào model `CoachProfile`**: Thấy các trường lưu nhị phân `avatarData` (`Bytes?`) và `avatarMime` (`String?`).

---

## CÂU HỎI 9: Các hình ảnh hiển thị trên Frontend (như ảnh bìa trang Welcome) được lưu trữ ở đâu và quản lý URL như thế nào?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, hệ thống phân loại nguồn hình ảnh hiển thị trên giao diện thành 2 loại:
> 1. **Ảnh tĩnh hệ thống & Stock (như ảnh trang Welcome, ảnh mặc định bộ môn/phòng)**: 
>    - Được lưu trữ sẵn dưới dạng file WebP trong thư mục source code frontend (`core/fe/src/assets/rooms/` và `core/fe/src/assets/subjects/`), hoặc lấy qua URL chất lượng cao từ **Unsplash** được quản lý tập trung qua file hằng số (`constants/landing.js`).
> 2. **Ảnh động do người dùng tự tải lên (Avatar, Cover)**: 
>    - Được fetch động dưới dạng dữ liệu nhị phân Blob từ Database thông qua API (`GET /me/avatar`), sau đó frontend dùng hook `usePhoto` để chuyển đổi thành object URL hiển thị trực tiếp trên trình duyệt ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file hằng số quản lý ảnh Landing/Welcome:**
   - 📂 `core/fe/src/constants/landing.js`
   - 👉 **Chỉ tay vào đối tượng `LANDING_IMAGES`**: Thấy cấu hình nguồn Unsplash và srcSet.
2. **Mở file hook xử lý blob ảnh động:**
   - 📂 `core/fe/src/pages/members/Portrait.jsx`
   - 👉 **Chỉ tay vào hook `usePhoto`**: Thấy cách fetch Blob từ API và chuyển thành Data URL qua `FileReader`.

---

## CÂU HỎI 10: Nhóm em thiết kế và xây dựng Ma trận phân quyền (RBAC) như thế nào? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, hệ thống phân quyền của nhóm em được xây dựng theo mô hình **RBAC (Role-Based Access Control)** với **76 quyền chi tiết (granular permissions)**:
> - **Cơ sở dữ liệu**: Dùng 3 bảng liên kết quan hệ nhiều-nhiều trong Prisma: `Role`, `Permission`, và `RolePermission`.
> - **Giao diện quản lý (Permission Matrix)**: Quản lý trung tâm có trang phân quyền (`PermissionMatrix.jsx`), hiển thị ma trận bảng gồm 5 cột để tích chọn/bỏ chọn quyền cho từng vai trò trực quan.
> - **Kiểm soát API**: Khi có request lên, middleware `authenticate` xác thực user, tiếp đến middleware `authorize` kiểm tra xem user role hiện tại có chứa quyền (permission code) yêu cầu hay không."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file định nghĩa danh sách 76 quyền:**
   - 📂 `core/shared/src/permissions.js`
   - 👉 **Chỉ tay vào danh sách permissions**: Định nghĩa toàn bộ mã quyền chi tiết (`class.read`, `payment.record_cash`, `support.resolve`,...).
2. **Mở file middleware ủy quyền:**
   - 📂 `core/be/src/common/middlewares/authorize.middleware.js`
   - 👉 **Chỉ tay vào hàm `authorize`**: Kiểm tra quyền `context.permissions.has(...)`.
3. **Mở file giao diện Ma trận phân quyền (Frontend):**
   - 📂 `core/fe/src/pages/system/roles/PermissionMatrixTable.jsx`
   - 👉 **Chỉ tay vào bảng giao diện phân quyền**.

---

## CÂU HỎI 11: Nhóm thiết kế và hiện thực các thao tác CRUD cho Bộ môn (Subject) thế nào? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, chức năng quản lý danh mục Bộ môn (Subject CRUD) được nhóm thiết kế và hiện thực chi tiết qua các thao tác:
> - **Create (Tạo mới)**: Người dùng nhập tên và mô tả qua modal `ResourceCatalogForm`. Backend dùng Zod validate dữ liệu, kiểm tra quyền RBAC (`subject.create`) và gọi `prisma.subject.create()` trong transaction, đồng thời ghi nhận lịch sử qua audit log.
> - **Read (Đọc dữ liệu)**: Hỗ trợ phân trang (`toPrismaPage`), tìm kiếm theo tên (`contains`) và lọc trạng thái hoạt động qua hàm `list()`.
> - **Update (Cập nhật)**: Kiểm tra sự tồn tại của subject, validate qua Zod và gọi `prisma.subject.update()`.
> - **Soft Delete / Ngừng hoạt động (Xóa mềm)**: Thay vì xóa cứng (DELETE) làm hỏng khóa ngoại của các lớp học cũ, hệ thống sử dụng cơ chế **Ngừng hoạt động (`isActive = false`)**. Hàm `ensureResourceAvailable` kiểm tra xem có lớp học nào đang hoạt động sử dụng bộ môn đó hay không trước khi cho phép ngưng hoạt động."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service CRUD danh mục chung:**
   - 📂 `core/be/src/modules/catalog/catalog.service.js`
   - 👉 **Chỉ tay vào hàm `createCatalogService`, `create`, `update`, và `ensureResourceAvailable`** để giải thích chi tiết cơ chế Create, Update và Soft Delete kiểm tra lớp đang chạy.
2. **Mở file Schema định nghĩa bảng Subject:**
   - 📂 `core/be/prisma/schema.prisma`
   - 👉 **Chỉ tay vào model `Subject`**.
3. **Mở file giao diện Quản lý danh mục (Frontend):**
   - 📂 `core/fe/src/pages/courses/ResourceCatalogPanel.jsx`
   - 👉 **Chỉ tay vào trang quản lý danh mục và form chỉnh sửa**.

---

## CÂU HỎI 12: Nhóm thiết kế và hiện thực các thao tác CRUD cho Phòng tập (Room) thế nào? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, chức năng quản lý danh mục Phòng tập (Room CRUD) được thiết kế chi tiết tương tự mô hình Service Factory của Subject, kèm theo các logic kiểm tra chuyên sâu:
> - **Create & Update (Tạo & Sửa)**: Validate dữ liệu qua Zod, kiểm tra xem loại phòng (`RoomType`) có hỗ trợ bộ môn tương ứng hay không (`ensureRoomType`).
> - **Soft Delete / Ngừng hoạt động (Xóa mềm)**: Sử dụng cơ chế `isActive = false`, kết hợp kiểm tra `ensureResourceAvailable` để ngăn chặn ngừng hoạt động khi phòng vẫn đang có lớp học sắp diễn ra.
> - **Quản lý lịch bảo trì (Maintenance)**: Phòng hỗ trợ thêm chức năng đặt lịch bảo trì qua `RoomMaintenanceModal`, backend chạy hàm `previewRoomMaintenance` để kiểm tra xung đột thời gian với lịch học của lớp trước khi lưu."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Schema định nghĩa bảng Room & RoomType:**
   - 📂 `core/be/prisma/schema.prisma`
   - 👉 **Chỉ tay vào model `Room`, `RoomType`, `RoomMaintenance`**.
2. **Mở file Service kiểm tra loại phòng và bảo trì:**
   - 📂 `core/be/src/modules/catalog/catalog.service.js`
   - 👉 **Chỉ tay vào hàm `ensureRoomType` và `ensureResourceAvailable`**.
3. **Mở file giao diện Quản lý phòng & Bảo trì (Frontend):**
   - 📂 `core/fe/src/pages/courses/ResourceCatalogPanel.jsx` và `RoomMaintenanceModal.jsx`
   - 👉 **Chỉ tay vào giao diện quản lý phòng tập**.

---

## CÂU HỎI 13: Nhóm thiết kế và hiện thực các thao tác CRUD cho Người dùng (User) thế nào? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, chức năng quản lý người dùng (User CRUD) được thiết kế và hiện thực hoàn chỉnh qua các thao tác:
> - **Create & Update (Tạo & Sửa)**: Quản lý tạo/sửa thông tin user (`UserFormModal.jsx`), validate bằng Zod (`user.validation.js`), mã hóa mật khẩu bằng `Bcrypt` khi tạo mới và gắn vai trò (`roleId`).
> - **Read (Đọc danh sách)**: Phân trang, tìm kiếm theo tên/email/SĐT, lọc theo trạng thái tài khoản.
> - **Soft Delete / Khóa tài khoản & Xem trước tác động (Lock Impact Preview)**: Thay vì xóa cứng user, hệ thống dùng trạng thái `status: INACTIVE` (Khóa tài khoản). Trước khi khóa (đặc biệt với HLV đang phụ trách lớp hoặc hội viên có đăng ký tương lai), hệ thống gọi API `getLockPreview` để hiển thị cảnh báo qua modal `UserLockImpact`, giúp quản lý nắm rõ ảnh hưởng trước khi xác nhận khóa."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Schema định nghĩa bảng User:**
   - 📂 `core/be/prisma/schema.prisma`
   - 👉 **Chỉ tay vào model `User`**.
2. **Mở file Service quản lý User:**
   - 📂 `core/be/src/modules/user/user.service.js`
   - 👉 **Chỉ tay vào các hàm CRUD user**.
3. **Mở file giao diện Quản lý User & Xem trước tác động khóa (Frontend):**
   - 📂 `core/fe/src/pages/system/users/` (`UsersPage.jsx`, `UserLockImpact.jsx`, `useUserLock.js`)
   - 👉 **Chỉ tay vào trang quản lý người dùng và modal cảnh báo khóa tài khoản**.
