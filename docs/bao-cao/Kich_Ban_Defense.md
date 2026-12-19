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

## CÂU HỎI 13: Nhóm em thiết kế API này thế nào? Lưu nó ở đâu? Hoạt động ra sao? (Mẫu câu trả lời vạn năng cho MỌI API)

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật cho bất kỳ API nào):
> *"Dạ thưa thầy/cô, mô hình thiết kế và vòng đời hoạt động của mọi API trong hệ thống SCMS đều tuân thủ một kiến trúc 4 tầng tiêu chuẩn (Modular Architecture):
> 1. **Định nghĩa tuyến đường (Routes - Lưu ở đâu?):** Các API được lưu tại thư mục `core/be/src/modules/<tên_module>/`. Mỗi module có file `.routes.js` định nghĩa endpoint RESTful (GET, POST, PUT, DELETE) kèm middleware xác thực (`authenticate`) và phân quyền (`authorize`).
> 2. **Kiểm tra dữ liệu đầu vào (Validation):** Ngay khi request đến, middleware `validate` chạy **Zod Schema** để kiểm tra và làm sạch dữ liệu body/query/params trước khi cho phép vào Controller.
> 3. **Xử lý nghiệp vụ (Controller & Service):** Controller nhận request, gọi sang file `.service.js` nơi chứa toàn bộ logic nghiệp vụ (gọi Prisma ORM tương tác database, kiểm tra ràng buộc kinh doanh, giao dịch transaction).
> 4. **Phản hồi chuẩn hóa (Response Envelopes & Audit):** Dữ liệu trả về được bọc qua hàm chuẩn hóa `sendSuccess()`, đồng thời các thay đổi dữ liệu quan trọng đều được ghi nhật ký tự động vào bảng `audit_logs` ạ."*

### 🔍 Action (Mở code chỉ điểm chung cho mọi API khi thầy cô hỏi):
> *"Thưa thầy/cô, bất kỳ API nào trong hệ thống (dù là API Lớp học, Hóa đơn, Đăng ký hay Điểm danh), nhóm em đều cấu trúc theo đúng 4 file chuẩn trong module tương ứng:*
> - 📂 `core/be/src/modules/<module_name>/<module>.routes.js` (Định nghĩa endpoint & bảo mật middleware)
> - 📂 `core/be/src/modules/<module_name>/<module>.validation.js` (Định nghĩa luật validate Zod)
> - 📂 `core/be/src/modules/<module_name>/<module>.service.js` (Xử lý nghiệp vụ cốt lõi & Prisma ORM)
> - 📂 `core/be/src/modules/<module_name>/<module>.controller.js` (Tiếp nhận HTTP request/response)"*

---

## CÂU HỎI 14: Nhóm thiết kế và hiện thực các thao tác CRUD cho Người dùng (User) thế nào? Code nằm ở đâu?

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

---

## CÂU HỎI 15: Giải thích cách nhóm em cấu hình một API và gọi nó từ phía Frontend xuống Backend? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu):
> *"Dạ thưa thầy/cô, quy trình từ lúc định nghĩa, cấu hình cho đến khi gọi một API từ giao diện người dùng (Frontend) xuống máy chủ (Backend) diễn ra theo các bước sau:
> 1. **Bước 1 - Cấu hình và Hiện thực hóa tại Backend:**
>    - Định nghĩa endpoint trong file `.routes.js` (ví dụ: `router.get('/classes', ...)`).
>    - Gắn các middleware bảo mật: `authenticate` (xác thực JWT) và `authorize` (kiểm tra quyền RBAC).
>    - Viết logic xử lý trong Service (`class.service.js`) dùng Prisma ORM truy vấn MySQL.
> 2. **Bước 2 - Đóng gói dịch vụ gọi API tại Frontend (Service Layer):**
>    - Tại thư mục `core/fe/src/services/`, khai báo hàm gọi API sử dụng Axios instance đã được cấu hình sẵn base URL và tự động đính kèm Bearer token (ví dụ: `export const listClasses = (params) => http.get('/classes', { params });`).
> 3. **Bước 3 - Gọi API và hiển thị trên giao diện (TanStack Query / UI Component):**
>    - Sử dụng thư viện **TanStack Query (React Query)** trong các trang React (ví dụ `useQuery({ queryKey: [...], queryFn: () => listClasses() })`). TanStack Query giúp quản lý trạng thái gọi API, caching, loading state và tự động đồng bộ dữ liệu cực kỳ mượt mà ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service gọi API ở Frontend:**
   - 📂 `core/fe/src/services/class.service.js` (hoặc `catalog.service.js`)
   - 👉 **Chỉ tay vào hàm gọi `http.get / http.post`**.
2. **Mở file Component sử dụng React Query (Frontend):**
   - 📂 `core/fe/src/pages/courses/` hoặc `DashboardPage.jsx`
   - 👉 **Chỉ tay vào hook `useQuery` hoặc `useMutation`**.
3. **Mở file định nghĩa tuyến đường ở Backend:**
   - 📂 `core/be/src/modules/class/class.routes.js`
   - 👉 **Chỉ tay vào cấu hình `router.get('/', ...)`**.

---

## CÂU HỎI 16: Nhóm em xử lý các ràng buộc khi tạo lớp như thế nào? Ví dụ lớp trùng lịch hoặc ngày bắt đầu trước ngày đăng ký thì sao?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, hệ thống SCMS áp dụng các tầng ràng buộc nghiệp vụ cực kỳ chặt chẽ tại Backend khi tạo lớp học mới (`Class Creation Validation`) để ngăn chặn hoàn toàn dữ liệu không hợp lệ:
> 1. **Kiểm tra trùng lịch tài nguyên (Room & Coach Overlap):** Backend (`validateResources`) kiểm tra toàn bộ các buổi học dự kiến của lớp. Nếu phòng tập đã bị chiếm chỗ bởi một lớp khác, hoặc Huấn luyện viên đã bận lịch dạy vào khung giờ đó, hệ thống ngay lập tức ném lỗi xung đột và từ chối tạo.
> 2. **Ràng buộc thời gian & Ngày đăng ký (Date & Window Validation):** Zod validation và service kiểm tra tính logic của các mốc thời gian (như ngày bắt đầu khóa `startsOn`, thời gian mở/đóng đăng ký). Nếu chọn ngày bắt đầu trước ngày mở đăng ký hoặc ngày kết thúc không hợp lệ, hệ thống lập tức báo lỗi 400 Bad Request.
> 3. **Ràng buộc số buổi chính xác 100% (Session Count Matching):** Mỗi bộ môn được cấu hình sẵn số buổi cố định. Backend tự động sinh danh sách buổi học từ lịch tuần (`buildSessions`) và bắt buộc tổng số buổi sinh ra phải khớp chính xác tuyệt đối với quy định của bộ môn.
> 4. **Ràng buộc chuyên môn & Sức chứa:** HLV được phân công bắt buộc phải có chuyên môn dạy bộ môn đó, và sức chứa lớp không được vượt quá sức chứa tối đa của phòng tập."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service kiểm tra lịch trình và tài nguyên lớp học:**
   - 📂 `core/be/src/modules/class/class-schedule.service.js`
   - 👉 **Chỉ tay vào hàm `validateResources`, `buildSessions` và kiểm tra `overlaps`**.
2. **Mở file Service xử lý tạo/sửa lớp:**
   - 📂 `core/be/src/modules/class/class.service.js`
   - 👉 **Chỉ tay vào Transaction tạo lớp và gọi kiểm tra ràng buộc**.

---

## CÂU HỎI 17: Giả sử học viên đã đăng ký lớp và lớp đang trong quá trình vận hành, Admin có hủy lớp được không? Nếu hủy, hệ thống xử lý hoàn tiền và thông báo cho học viên thế nào?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, hệ thống hoàn toàn cho phép Quản lý (Admin) hủy lớp học ngay cả khi đang trong quá trình vận hành thông qua quyền `CLASS_DELETE` (`DELETE /classes/:id`). Khi Admin thực hiện hủy lớp, Backend tự động thực hiện một chuỗi giao dịch (`Transaction`) toàn diện:
> 1. **Cập nhật trạng thái:** Chuyển trạng thái lớp học sang `CANCELLED`, đồng thời hủy toàn bộ các buổi học (`ClassSession`) tương lai còn lại.
> 2. **Hủy đăng ký & Hoàn tiền / Bồi hoàn tài chính (`compensateClassCancelled` & Settlement):** Tự động hủy các lượt đăng ký (`Enrollment`), tính toán và thực hiện cơ chế hoàn tiền hoặc bồi hoàn số buổi chưa học cho các hội viên đã thanh toán.
> 3. **Tự động thông báo & Gửi Email (`queueClassEvent` & `deliverCourseEmail`):** Hệ thống tự động tạo sự kiện thông báo `CLASS_CANCELLED`, đẩy notif vào hệ thống và kích hoạt dịch vụ `Nodemailer` **gửi email tự động thông báo hủy lớp** trực tiếp đến hộp thư của từng hội viên đã đăng ký để học viên nắm bắt thông tin kịp thời ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service xử lý hủy lớp và bồi hoàn:**
   - 📂 `core/be/src/modules/class/class.service.js`
   - 👉 **Chỉ tay vào hàm `cancel`**: Thấy việc gọi `compensateClassCancelled` và `queueClassEvent(db, item, Enums.NotificationKind.CLASS_CANCELLED, ...)`.
2. **Mở file Service xử lý sự kiện thông báo và gửi email:**
   - 📂 `core/be/src/modules/class/class-event.service.js`
   - 👉 **Chỉ tay vào phần xử lý `isCancelled` và gọi `deliverCourseEmail`**.

---

## CÂU HỎI 18: Chức năng bảo trì phòng tập hoạt động ra sao? Nếu bảo trì phòng tập đang có hội viên tập luyện thì có ảnh hưởng gì đến hội viên không?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, chức năng bảo trì phòng tập (`Room Maintenance`) được thiết kế cực kỳ an toàn nhằm bảo vệ quyền lợi của hội viên:
> 1. **Cơ chế hoạt động & Xem trước xung đột (Preview Conflicts):** Khi Admin lên lịch bảo trì phòng (chọn khoảng thời gian từ ngày A đến ngày B và lý do), hệ thống chạy hàm kiểm tra (`preview`) quét toàn bộ các buổi học (`ClassSession`) đang được xếp lịch trong phòng đó.
> 2. **Chặn tuyệt đối nếu trùng lịch (Zero Disruption Policy):** Hệ thống đặt ra quy định nghiêm ngặt:
>    - Bảo trì bắt buộc phải bắt đầu ở tương lai (không được bảo trì đột xuất khi lớp đang diễn ra).
>    - Nếu trong khoảng thời gian bảo trì có bất kỳ lớp học nào đang được lên lịch, hệ thống sẽ **từ chối lưu lịch bảo trì (ném lỗi Conflict)** và liệt kê danh sách các buổi học bị ảnh hưởng để Admin biết.
> 3. **Ảnh hưởng đến hội viên:** Do cơ chế chặn xung đột tự động này, hội viên **hoàn toàn không bị ảnh hưởng đột xuất** hay mất buổi tập. Admin phải dời lịch hoặc xử lý các lớp học đó trước khi có thể áp dụng kế hoạch bảo trì phòng ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service xử lý bảo trì phòng tập:**
   - 📂 `core/be/src/modules/room/room-maintenance.service.js`
   - 👉 **Chỉ tay vào hàm `findConflicts` và `create`**: Thấy việc kiểm tra `range.startAt <= new Date()` và kiểm tra `sessions.length` để ném lỗi `ApiError.conflict` khi trùng lịch học.
2. **Mở giao diện Bảo trì phòng (Frontend):**
   - 📂 `core/fe/src/pages/courses/RoomMaintenanceModal.jsx`
   - 👉 **Chỉ tay vào nút 'Xem buổi bị ảnh hưởng' và form đặt lịch bảo trì**.

---

## CÂU HỎI 19: Giải thích về luồng thanh toán SePay / Chuyển khoản trực tuyến trong hệ thống? Kèm code xử lý chính nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, luồng thanh toán trực tuyến tích hợp SePay / VietQR trong hệ thống SCMS được thiết kế tự động hóa an toàn qua các bước:
> 1. **Khởi tạo & Sinh QR (Invoice & VietQR):** Khi hội viên đăng ký khóa học có phí, hệ thống tự động sinh hóa đơn (`Invoice`) trạng thái `PENDING` kèm mã QR SePay chứa đúng số tiền, số tài khoản và cú pháp nội dung chuyển khoản chuẩn.
> 2. **Xử lý giao dịch (Webhook / Manual Claim):** Khi có giao dịch chuyển khoản (qua SePay Webhook hoặc hội viên bấm 'Tôi đã chuyển khoản'), backend gọi hàm **`applyTransfer`** trong một transaction có khóa bảo vệ (`FOR UPDATE`).
> 3. **Khớp tiền & Kích hoạt quyền lợi (`settleInvoice`):**
>    - Hàm `sumReceived` tổng hợp số tiền thực nhận.
>    - Nếu nhận **đủ tiền** (`received === invoice.amount`), hệ thống gọi **`settleInvoice`**: cập nhật hóa đơn sang `PAID`, tự động kích hoạt quyền lợi ghi danh lớp học (`confirmCourseInvoice`), đóng các phiếu chờ và ghi nhận `AuditLog`.
>    - Nếu nhận **thiếu**, hệ thống duy trì trạng thái `PENDING` và gia hạn thời gian giữ chỗ (`extendHolds`)."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service xử lý khớp tiền và áp dụng chuyển khoản:**
   - 📂 `core/be/src/modules/payment/payment-apply.service.js`
   - 👉 **Chỉ tay vào hàm `applyTransfer` và `settleInvoice`**: Thấy việc dùng khóa `FOR UPDATE` (`lockInvoice`), tính tổng tiền thực nhận (`sumReceived`), và gọi `settleInvoice` khi đủ tiền.
2. **Mở file Service chốt hóa đơn và cấp quyền lợi khóa học:**
   - 📂 `core/be/src/modules/course-order/course-hold.service.js` (hoặc `payment.service.js`)
   - 👉 **Chỉ tay vào hàm `confirmCourseInvoice`**.

---

## CÂU HỎI 20: Giải thích về luồng gửi email tự động (Email Sending Flow) trong hệ thống? Kèm code xử lý chính nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, luồng gửi email tự động trong hệ thống SCMS được thiết kế thông minh và an toàn qua các điểm cốt lõi:
> 1. **Thư viện & Cấu hình:** Sử dụng thư viện **Nodemailer** kết hợp giao thức **SMTP**, cấu hình tập trung qua các biến môi trường (`MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`) tại file `.env`.
> 2. **Cơ chế Fallback thông minh (Dev-friendly):** Hàm `sendMail()` kiểm tra nếu môi trường chưa cấu hình `MAIL_HOST` (thường gặp khi chạy local dev), hệ thống **không gây lỗi**, mà tự động **ghi log nội dung email ra console** (`logger.warn`) để lập trình viên dễ dàng lấy link xác thực/reset pass. Ngược lại, nếu đã có cấu hình SMTP, Nodemailer sẽ kết nối và gửi email thật tới hộp thư người dùng.
> 3. **Mẫu email đa dạng (Templates & Triggers):** Các mẫu HTML/Text được chuẩn hóa tại `mail-templates.js` (dùng cho xác thực tài khoản, quên mật khẩu, thông báo kết quả khóa học, thông báo hủy lớp), được kích hoạt tự động từ các service nghiệp vụ tương ứng."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service cấu hình và gửi email (Mailer):**
   - 📂 `core/be/src/common/mail/mailer.js`
   - 👉 **Chỉ tay vào hàm `sendMail` và `getTransporter`**: Thấy cách dùng Nodemailer cấu hình `createTransport` và cơ chế fallback ghi log khi chưa có `MAIL_HOST`.
2. **Mở file định nghĩa các mẫu giao diện email (Templates):**
   - 📂 `core/be/src/common/mail/mail-templates.js`
   - 👉 **Chỉ tay vào các hàm tạo nội dung email HTML**.

---

## CÂU HỎI 21: Giải thích chi tiết về luồng cấu hình và xác thực JWT Authentication trong hệ thống? Kèm code xử lý chính nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, hệ thống xác thực JWT (JSON Web Token) trong SCMS được thiết kế bảo mật đa tầng qua các bước:
> 1. **Cấp phát Token (Issuance):** Khi đăng nhập thành công, Backend ký một Access Token chứa `sub` (userId) và `version` (tokenVersion) bằng `jsonwebtoken` sử dụng khóa bí mật `JWT_SECRET`.
> 2. **Truyền Token (Client Header):** Phía Frontend tự động đính kèm token vào header của mọi request dưới dạng `Authorization: Bearer <token>`.
> 3. **Xác thực tại Middleware (`authenticate`):**
>    - **Trích xuất & Giải mã:** Lấy token từ header, gọi `verifyAccessToken()` để kiểm tra chữ ký và hạn sử dụng (nếu hết hạn trả về mã lỗi `TOKEN_EXPIRED`).
>    - **Kiểm tra phiên bản token (Token Version Check - Chống đổi mật khẩu lộ session):** So sánh `payload.version` với `user.tokenVersion` trong database. Nếu user đổi mật khẩu, `tokenVersion` tăng lên, token cũ lập tức bị vô hiệu hóa.
>    - **Kiểm tra trạng thái tài khoản:** Đảm bảo `user.status` phải là `ACTIVE` (chặn user bị khóa).
>    - Gán dữ liệu vào `req.user` cho các tầng sau sử dụng."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Middleware xác thực JWT (`authenticate`):**
   - 📂 `core/be/src/common/middlewares/auth.middleware.js`
   - 👉 **Chỉ tay vào hàm `authenticate`**: Giải thích việc trích xuất token, `verifyAccessToken`, kiểm tra `tokenVersion` và `user.status`.
2. **Mở file tiện ích ký và giải mã JWT:**
   - 📂 `core/be/src/common/utils/jwt.js`
   - 👉 **Chỉ tay vào hàm `signAccessToken` và `verifyAccessToken`**.

---

## CÂU HỎI 23: Giải thích chi tiết về luồng đăng ký tài khoản mới cho người dùng trong hệ thống? Kèm code xử lý chính nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, luồng đăng ký tài khoản mới (`New User Registration Flow`) trong hệ thống SCMS được bảo mật và thực hiện qua các bước chuẩn hóa:
> 1. **Rate Limiting & Validation:** Request gửi lên `POST /auth/register` trước tiên được bảo vệ bởi `authLimiter` (chống spam đăng ký), sau đó được kiểm tra định dạng qua Zod schema (`registerSchema`) kiểm tra email hợp lệ, mật khẩu mạnh và họ tên.
> 2. **Kiểm tra trùng lặp & Băm mật khẩu (Hashing):** Backend kiểm tra xem email đã tồn tại trong CSDL chưa. Nếu chưa, mật khẩu thô được băm an toàn bằng **Bcrypt** (`hashPassword`).
> 3. **Gán vai trò mặc định (Default Role Assignment):** Hệ thống tự động gán vai trò mặc định cho tài khoản mới đăng ký (thường là vai trò `MEMBER` / Hội viên) dựa trên cấu hình vai trò hệ thống (`defaultRole.id`).
> 4. **Ghi nhận CSDL & Gửi email xác thực:** Tạo bản ghi user trong cơ sở dữ liệu qua Prisma, ghi nhận nhật ký `AuditLog` với action `REGISTER`, đồng thời tạo token xác thực email và gửi email kích hoạt qua **Nodemailer**."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service xử lý đăng ký:**
   - 📂 `core/be/src/modules/auth/auth.service.js`
   - 👉 **Chỉ tay vào hàm `register`**: Thấy việc băm mật khẩu (`hashPassword`), lấy role mặc định (`defaultRole.id`) và tạo user trong CSDL.
2. **Mở file định nghĩa luật validate đăng ký (Zod):**
   - 📂 `core/be/src/modules/auth/auth.validation.js`
   - 👉 **Chỉ tay vào `registerSchema`**.

---

## CÂU HỎI 24: Nhóm em xử lý các ràng buộc về số buổi khi tạo lớp (khớp chính xác 100% với số buổi quy định của bộ môn) như thế nào? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, ràng buộc số buổi của khóa học (`Session Count Constraint`) được hệ thống xử lý cực kỳ chặt chẽ tại Backend khi tạo lớp mới qua hàm **`assertSessionCount`**:
> 1. **Lấy số buổi quy định của bộ môn:** Mỗi bộ môn (`Subject`) trong cơ sở dữ liệu được cấu hình sẵn một số buổi cố định (trường `sessionCount`, ví dụ: bộ môn Fitness là 40 buổi, Yoga là 8 buổi).
> 2. **Tự động sinh danh sách buổi học (`buildSessions`):** Dựa trên khoảng thời gian `startsOn`, `endsOn` và lịch tuần (`weeklySchedule`), Backend tự động tính toán và sinh ra toàn bộ các mốc thời gian diễn ra buổi học (`ClassSession`).
> 3. **Kiểm tra khớp tuyệt đối 100% (`assertSessionCount`):** Hàm kiểm tra đối chiếu: `if (sessions.length !== required) throw ApiError.businessRule(...)`. Nếu số buổi sinh ra nhiều hơn hoặc ít hơn số buổi quy định của bộ môn, hệ thống ngay lập tức từ chối tạo và trả về thông báo lỗi chi tiết cho người dùng ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service xử lý sinh lịch và kiểm tra số buổi:**
   - 📂 `core/be/src/modules/class/class-schedule.service.js`
   - 👉 **Chỉ tay vào hàm `assertSessionCount` và `validateResources`**: Thấy cách lấy `subject.sessionCount`, sinh `sessions` từ `buildSessions` và đối chiếu điều kiện `sessions.length !== required`.

---

## CÂU HỎI 25: Nhóm em xử lý ràng buộc Kiểm tra trùng lịch tài nguyên (Room & Coach Overlap) như thế nào? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, ràng buộc kiểm tra trùng lịch phòng tập và huấn luyện viên (`Room & Coach Overlap Validation`) được thực hiện vô cùng tối ưu và chính xác qua hàm **`assertSessionResources`**:
> 1. **Truy vấn phạm vi thời gian (Bounding Window Query):** Khi tạo hoặc sửa lớp, hệ thống quét mốc thời gian sớm nhất và muộn nhất của tất cả các buổi học dự kiến để lọc nhanh các buổi học đã có trong CSDL (giúp tối ưu hiệu năng truy vấn).
> 2. **Lọc theo tài nguyên (`OR` condition):** Hệ thống kiểm tra các buổi học đang ở trạng thái `SCHEDULED` thuộc các lớp không bị hủy (`CANCELLED`), có chung `roomId` hoặc `coachId` với lịch sắp xếp.
> 3. **Kiểm tra giao nhau thời gian chính xác (`overlaps`):** Sử dụng thuật toán toán học kiểm tra khoảng thời gian giao nhau (`a.startAt < b.endAt && b.startAt < a.endAt`). Nếu có bất kỳ sự trùng lặp nào về phòng hoặc HLV (hoặc phòng đang trong thời gian bảo trì), hệ thống lập tức **ném lỗi xung đột `ApiError.conflict('Phòng hoặc HLV bị trùng lịch')`** và chặn giao dịch lại ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service kiểm tra tài nguyên buổi học & Trùng lịch:**
   - 📂 `core/be/src/modules/class/session-resource.service.js`
   - 👉 **Chỉ tay vào hàm `assertSessionResources`**: Giải thích cách dùng bounding window (`min/max`), điều kiện `OR` cho `coachId`/`roomId`, và hàm `overlaps`.

---

## CÂU HỎI 26: Nhóm em xử lý ràng buộc Chuyên môn & Sức chứa (Sức chứa không quá phòng, Phòng đúng loại bộ môn, HLV đúng chuyên môn) như thế nào? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, các ràng buộc về sức chứa và chuyên môn tài nguyên (`Capacity & Specialty Validation`) được hệ thống kiểm tra nghiêm ngặt ngay tại hàm `validateResources` khi tạo hoặc sửa lớp:
> 1. **Kiểm tra Sức chứa (`Capacity Check`):** Hệ thống so sánh `data.capacity > room.capacity`. Nếu sĩ số lớp đặt ra vượt quá sức chứa tối đa của phòng tập được chọn, Backend lập tức ném lỗi nghiệp vụ từ chối tạo.
> 2. **Kiểm tra Phòng phục vụ Bộ môn (`assertRoomServesSubject`):** Kiểm tra xem loại phòng (`RoomType`) của phòng đó có nằm trong danh sách các bộ môn được phép giảng dạy hay không (`room.roomType?.subjects`). Nếu phòng không phù hợp chức năng (ví dụ phòng Yoga đem đi dạy Boxing), hệ thống chặn lại.
> 3. **Kiểm tra Chuyên môn HLV (`assertCoachTeachesSubject`):** Kiểm tra xem Huấn luyện viên được phân công có sở hữu chứng chỉ/chuyên môn dạy bộ môn đó hay không (`coach.coachSubjects`). Nếu HLV chưa được cấp phép dạy bộ môn tương ứng, hệ thống sẽ từ chối phân công."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service kiểm tra tài nguyên và ràng buộc chuyên môn/sức chứa:**
   - 📂 `core/be/src/modules/class/class-schedule.service.js`
   - 👉 **Chỉ tay vào các hàm `assertRoomServesSubject`, `assertCoachTeachesSubject` và `validateResources`**: Thấy cách kiểm tra sĩ số, loại phòng và chuyên môn HLV trước khi cho phép tạo lớp.

---

## CÂU HỎI 27: Nhóm em phân biệt các mốc thời gian: Ngày mở/đóng đăng ký, Ngày bắt đầu/kết thúc khóa học (`startsOn`/`endsOn`), và Buổi học thực tế (`ClassSession`) như thế nào? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, trong hệ thống SCMS, nhóm em phân định rõ ràng 3 nhóm mốc thời gian với các mục đích nghiệp vụ khác nhau:
> 1. **Thời gian mở / đóng đăng ký (`registrationOpensAt` & `registrationClosesAt`):** Khoảng thời gian cho phép hội viên thực hiện thao tác đăng ký giữ chỗ khóa học. Quá thời gian đóng đăng ký, hệ thống sẽ khóa cổng ghi danh.
> 2. **Ngày bắt đầu & kết thúc khóa học (`startsOn` & `endsOn`):** Khoảng thời gian tổng thể định hình khung hiệu lực của toàn bộ khóa học (ví dụ khóa học diễn ra từ 20/12/2026 đến 22/03/2027).
> 3. **Buổi học thực tế (`ClassSession` - `startAt` & `endAt`):** Dựa trên `startsOn`, `endsOn` và lịch tuần (`weeklySchedule`), Backend tự động tính toán và sinh ra chi tiết từng buổi học cụ thể (ví dụ Buổi 1, Buổi 2 vào thứ 2, thứ 4 lúc 09:00). Đây là các mốc thời gian thực tế để điểm danh, dạy học và quản lý tài nguyên (phòng, HLV)."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Schema định nghĩa các mốc thời gian của lớp học:**
   - 📂 `core/be/prisma/schema.prisma`
   - 👉 **Chỉ tay vào model `GymClass`** (các trường `registrationOpensAt`, `registrationClosesAt`, `startsOn`, `endsOn`) và **model `ClassSession`** (các trường `startAt`, `endAt`).
2. **Mở file Service tính toán sinh buổi học từ lịch tuần:**
   - 📂 `core/be/src/modules/class/class-schedule.service.js`
   - 👉 **Chỉ tay vào hàm `buildSessions`**: Thấy cách dùng `startsOn`, `endsOn` và `weeklySchedule` để sinh ra các `ClassSession` cụ thể.

---

## CÂU HỎI 28: Các API thêm, sửa, ngừng hoạt động của Bộ môn (`Subject`) được lưu ở đâu và hoạt động ra sao?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, các API quản lý danh mục Bộ môn (`/subjects`) được thiết kế theo mô hình **Service Factory (Mô hình nhà máy dịch vụ)** nhằm tối ưu hóa code chung cho các danh mục hạ tầng. Dưới đây là vị trí lưu trữ và các thành phần cấu thành chi tiết:
> 1. **Đường dẫn API & Phân quyền (Routes):** 
>    - 📂 `core/be/src/modules/subject/subject.routes.js` (Định nghĩa endpoint và gán middleware phân quyền `SUBJECT_READ`, `SUBJECT_CREATE`, `SUBJECT_UPDATE`, `SUBJECT_DELETE`).
> 2. **Khai báo Service kết nối:** 
>    - 📂 `core/be/src/modules/subject/subject.service.js` (Khởi tạo qua factory `createCatalogService('subject')`).
> 3. **Logic nghiệp vụ CRUD & Xóa mềm (Catalog Service Factory):** 
>    - 📂 `core/be/src/modules/catalog/catalog.service.js` (Chứa toàn bộ logic `list`, `create`, `update` và hàm `ensureResourceAvailable` kiểm tra xem có lớp đang chạy trước khi cho phép ngưng hoạt động `isActive = false`).
> 4. **Kiểm tra dữ liệu đầu vào (Zod Validation):** 
>    - 📂 `core/be/src/modules/catalog/catalog.validation.js` (Định nghĩa `subjectBody` kiểm tra `name`, `description`, `sessionCount`, `isActive`).
> 5. **Cấu trúc bảng Cơ sở dữ liệu (Prisma Schema):** 
>    - 📂 `core/be/prisma/schema.prisma` (Khai báo `model Subject`)."*

### 🔍 Action (Mở code chỉ điểm chi tiết):
1. **Mở file Route của Subject:**
   - 📂 `core/be/src/modules/subject/subject.routes.js` (Dòng 1–15)
   - 👉 **Chỉ tay vào `createCatalogRouter`**.
2. **Mở file Service CRUD & Kiểm tra xóa mềm (Catalog Service):**
   - 📂 `core/be/src/modules/catalog/catalog.service.js` (Dòng 40–60)
   - 👉 **Chỉ tay vào hàm `ensureResourceAvailable`** (Kiểm tra `isActive === false` và chặn nếu còn lớp đang hoạt động).
3. **Mở file Validation Zod:**
   - 📂 `core/be/src/modules/catalog/catalog.validation.js` (Dòng 15–20)
   - 👉 **Chỉ tay vào `subjectBody`**.

---

## CÂU HỎI 29: Các API quản lý Phòng tập (`Room`) được xử lý thế nào và lưu ở đâu? Nếu phòng tập đang bảo trì thì có tính là ngừng hoạt động (`isActive = false`) không?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, về phân hệ Phòng tập (`Room`), nhóm em xin giải đáp hai ý:
> 1. **Vị trí lưu trữ API (Where is it stored?):**
>    - Tuyến đường API lưu tại: `core/be/src/modules/room/room.routes.js`.
>    - Các thao tác CRUD (thêm, sửa, ngừng hoạt động) được kế thừa từ Catalog Service Factory: `core/be/src/modules/catalog/catalog.service.js`.
>    - Riêng chức năng quản lý lịch bảo trì lưu tại: `core/be/src/modules/room/room-maintenance.service.js`.
> 2. **Bảo trì có tính là ngừng hoạt động không?**
>    - **Không hề.** Bảo trì (`RoomMaintenance`) và Ngừng hoạt động (`isActive = false`) là hai trạng thái hoàn toàn khác nhau:
>      - **Ngừng hoạt động (`isActive = false`):** Vô hiệu hóa dài hạn/vĩnh viễn phòng, không cho phép xếp lịch mới.
>      - **Bảo trì (`RoomMaintenance`):** Tạm khóa phòng trong **một khoảng thời gian xác định có thời điểm bắt đầu và kết thúc** do sự cố kỹ thuật. Phòng vẫn giữ trạng thái `isActive = true`, nhưng hệ thống tự động kiểm tra xung đột thời gian (`preview`) để chặn không cho xếp lớp vào khoảng thời gian bảo trì đó. Sau khi hết thời gian, phòng tự động hoạt động trở lại ạ."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Route của Room:**
   - 📂 `core/be/src/modules/room/room.routes.js`
   - 👉 **Chỉ tay vào các endpoint phòng tập**.
2. **Mở file Service bảo trì phòng:**
   - 📂 `core/be/src/modules/room/room-maintenance.service.js`
   - 👉 **Chỉ tay vào hàm `findConflicts` và `create`**.

---

## CÂU HỎI 30: Nhóm em thực hiện Soft Delete (Ngừng hoạt động) thay vì xóa cứng (Hard Delete) thế nào? Có dùng API DELETE không hay dùng API khác và xử lý ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, trong hệ thống SCMS, nhóm em **tuyệt đối không sử dụng HTTP DELETE** đối với các danh mục hạ tầng (như Phòng tập, Bộ môn, Loại phòng) vì sẽ gây vi phạm khóa ngoại (Foreign Key Violation) và làm mất lịch sử các lớp học cũ đã từng sử dụng tài nguyên đó.
> - **Dùng API nào?** Nhóm em sử dụng **API Update (HTTP PUT / PATCH)** gửi lên trường `isActive: false` (gọi là cơ chế Ngừng hoạt động / Soft Delete).
> - **Xử lý ở đâu?** Được xử lý trực tiếp bên trong hàm `update` thông qua service factory chung tại `core/be/src/modules/catalog/catalog.service.js`.
> - **Kiểm tra an toàn (`ensureResourceAvailable`):** Trước khi cho phép chuyển `isActive = false`, hệ thống tự động kiểm tra xem phòng tập hoặc bộ môn đó có đang được sử dụng bởi bất kỳ lớp học nào sắp diễn ra hay không. Nếu còn lớp đang chạy, hệ thống sẽ chặn lại và báo lỗi, buộc người dùng phải chuyển lớp trước khi ngưng hoạt động."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service xử lý Catalog chung (Soft Delete & Ensure Available):**
   - 📂 `core/be/src/modules/catalog/catalog.service.js`
   - 👉 **Chỉ tay vào hàm `ensureResourceAvailable`**: Giải thích cách kiểm tra xem có lớp đang sử dụng trước khi cập nhật `isActive = false`.

---

## CÂU HỎI 31: Nhóm em cấu hình Loại phòng (`RoomType`) như thế nào? Thiết kế và lưu trữ các API loại phòng ra sao? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, phân hệ Loại phòng (`RoomType`) được nhóm thiết kế và hiện thực nhằm phân loại chức năng và ràng buộc chuyên môn cho cơ sở vật chất:
> 1. **Cấu hình & Thiết kế (Configuration & Design):**
>    - Mỗi loại phòng có tên, mô tả trang bị, cờ định danh **Khu tự tập** (`isSelfTrainingArea`), trạng thái hoạt động (`isActive`), và đặc biệt là **quan hệ nhiều-nhiều với Bộ môn (`subjects`)** — xác định rõ loại phòng này được phép dạy những môn thể thao nào.
> 2. **Thiết kế & Lưu trữ API (API Design & Storage):**
>    - **Routes (Đường dẫn):** Lưu tại `core/be/src/modules/room-type/room-type.routes.js` (cung cấp API `GET /room-types`, `POST /room-types`, `PUT /room-types/:id` được bảo vệ bởi middleware phân quyền).
>    - **Service (Nghiệp vụ):** Lưu tại `core/be/src/modules/room-type/room-type.service.js` (chứa logic quản lý quan hệ bảng trung gian `RoomTypeSubject` và các hàm kiểm tra kinh doanh như `assertNotInUse` - không cho ngừng hoạt động loại phòng khi vẫn còn phòng hoạt động bên trong).
>    - **Validation (Zod):** Lưu tại `core/be/src/modules/room-type/room-type.validation.js`."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Route của RoomType:**
   - 📂 `core/be/src/modules/room-type/room-type.routes.js`
   - 👉 **Chỉ tay vào các endpoint `/room-types`**.
2. **Mở file Service xử lý nghiệp vụ RoomType:**
   - 📂 `core/be/src/modules/room-type/room-type.service.js`
   - 👉 **Chỉ tay vào các hàm `list`, `write`, `assertNotInUse`**.
3. **Mở file Schema định nghĩa model RoomType:**
   - 📂 `core/be/prisma/schema.prisma`
   - 👉 **Chỉ tay vào model `RoomType` và `RoomTypeSubject`**.

---

## CÂU HỎI 32: Nhóm em thiết kế Khung giờ hoạt động (`OperatingFrame`) như thế nào? Thiết kế và lưu trữ các API khung giờ ra sao? Code nằm ở đâu?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, phân hệ Khung giờ hoạt động (`OperatingFrame`) được thiết kế để chuẩn hóa các mốc thời gian diễn ra lớp học trong trung tâm:
> 1. **Cấu hình & Thiết kế (Configuration & Design):**
>    - Mỗi khung giờ gồm: Tên khung (`name`), Giờ bắt đầu (`startTime` định dạng `"HH:mm"`), Giờ kết thúc (`endTime`), và trạng thái kích hoạt (`isActive`).
>    - **Ràng buộc nghiệp vụ (`assertWithinFrames`):** Mọi buổi học (`ClassSession`) được tạo trong hệ thống **bắt buộc phải nằm trọn trong một khung giờ hoạt động đang bật**, và các khung giờ không được phép chồng lấn lên nhau (`assertNoOverlap`).
> 2. **Thiết kế & Lưu trữ API (API Design & Storage):**
>    - **Routes (Đường dẫn):** Lưu tại `core/be/src/modules/operating-frame/operating-frame.routes.js` (`GET /operating-frames`, `POST /operating-frames`, `PUT /operating-frames/:id`).
>    - **Service (Nghiệp vụ):** Lưu tại `core/be/src/modules/operating-frame/operating-frame.service.js` (chứa logic load active frames, kiểm tra thời gian Việt Nam `vietnamClock`, và ràng buộc `assertWithinFrames`).
>    - **Validation (Zod):** Lưu tại `core/be/src/modules/operating-frame/operating-frame.validation.js`."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Route của OperatingFrame:**
   - 📂 `core/be/src/modules/operating-frame/operating-frame.routes.js`
   - 👉 **Chỉ tay vào các endpoint `/operating-frames`**.
2. **Mở file Service xử lý nghiệp vụ khung giờ:**
   - 📂 `core/be/src/modules/operating-frame/operating-frame.service.js`
   - 👉 **Chỉ tay vào các hàm `loadActiveFrames` và `assertWithinFrames`**.
3. **Mở file Schema định nghĩa model OperatingFrame:**
   - 📂 `core/be/prisma/schema.prisma`
   - 👉 **Chỉ tay vào model `OperatingFrame`**.

---

## CÂU HỎI 33: Khi giải thích code Service, nhóm em hay nhắc đến "Prisma ORM" và "Transaction". Hai khái niệm này là gì và hoạt động ra sao trong dự án?

### 💬 Câu trả lời (Dễ hiểu & Chuẩn kỹ thuật):
> *"Dạ thưa thầy/cô, đây là hai khái niệm nền tảng trong tầng xử lý nghiệp vụ (`Service Layer`) của nhóm em:
> 1. **Prisma ORM (Object-Relational Mapping):** Thay vì phải viết câu lệnh SQL thủ công dễ lỗi, Prisma cung cấp các hàm đối tượng JavaScript trực quan (ví dụ `prisma.gymClass.findMany()`). Prisma tự động dịch các lời gọi này thành câu lệnh SQL chạy trên MySQL, giúp code sạch, an toàn và dễ bảo trì.
> 2. **Transaction (`prisma.$transaction`):** Là cơ chế giao dịch **'Tất cả hoặc không có gì' (All-or-Nothing)**. Khi một nghiệp vụ cần thực hiện nhiều thao tác ghi dữ liệu liên tiếp (như tạo lớp học đồng thời sinh ra hàng loạt buổi học `ClassSession` và ghi `AuditLog`), transaction đảm bảo nếu tất cả thành công thì commit vào CSDL, còn nếu có bất kỳ lỗi nào xảy ra ở giữa (ví dụ lỗi trùng lịch buổi cuối), toàn bộ quá trình sẽ tự động **Rollback (hoàn tác)**, giữ cho cơ sở dữ liệu không bao giờ bị lệch lạc hay dở dang."*

### 🔍 Action (Mở code chỉ điểm):
1. **Mở file Service sử dụng Transaction & Prisma ORM:**
   - 📂 `core/be/src/modules/class/class.service.js` (hoặc `catalog.service.js`)
   - 👉 **Chỉ tay vào hàm gọi `prisma.$transaction(...)` và các câu lệnh Prisma ORM**.
