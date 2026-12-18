# KỊCH BẢN LIVE DEMO DỰ ÁN SCMS (SPORTS CENTER MANAGEMENT SYSTEM)

---

## 👤 Người 1 - Admin & Management Flow (Thái Bảo)

### 1. Demo đăng nhập Role Admin (Center Manager)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/auth` (hoặc chuyển hướng `/dashboard`)
* **Thao tác trên màn hình:**
  1. Truy cập đường dẫn Đăng nhập: `http://localhost:5173/auth` (hoặc bấm chọn nút "Đăng nhập" ở góc phải trang).
  2. Nhập thông tin tài khoản Quản lý Trung tâm (`admin@sportscenter.com` / `Password123!`).
  3. Bấm nút **"Đăng nhập"**.
  4. Giao diện chuyển hướng thành công vào **Trang chủ / Tổng quan (Dashboard)** tại `http://localhost:5173/dashboard`.
  5. Chỉ chuột lên thanh điều hướng chính (MainHeader) để minh họa các mục menu quản trị được hiển thị động theo ma trận 76 quyền RBAC dành cho vai trò `CENTER_MANAGER`.

* **Lời thoại (Nói):**
  > "Em xin kính chào quý thầy cô trong hội đồng. Sau đây em xin phép được trình bày phần Demo thực tế cho vai trò **Quản lý Trung tâm (Center Manager)** — vai trò có quyền hạn quản trị cao nhất trên hệ thống SCMS.
  >
  > Đầu tiên, em tiến hành đăng nhập bằng tài khoản Quản lý. Ngay khi bấm đăng nhập, máy chủ Backend xác thực thông tin, cấp mã phiên làm việc JWT Bearer token và nạp ma trận phân quyền động (RBAC). Như thầy cô có thể thấy trên giao diện, các menu quản trị cao cấp như Quản lý tài khoản, Phân quyền Role, Cấu hình hệ thống, Nhật ký Audit và Báo cáo tài chính đều được hiển thị đầy đủ dành riêng cho vai trò Quản lý."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/auth/LoginPage.jsx` (Dòng 1 – 60)
  * **Backend (BE):** `core/be/src/modules/auth/auth.controller.js` (Dòng 1 – 45)

---

### 2. Demo Admin Dashboard (Tổng quan hệ thống)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/dashboard`
* **Thao tác trên màn hình:**
  1. Sau khi đăng nhập thành công, giao diện tự động chuyển hướng vào trang **Tổng quan (Dashboard)** tại đường dẫn `http://localhost:5173/dashboard`.
  2. **Chỉ khu vực Banner chào mừng ở trên cùng**: Hiển thị ngày giờ Việt Nam hiện tại, lời chào *"Chào mừng trở lại, Center Manager"* kèm 2 nút lối tắt nhanh (*Lớp học và lịch tập*, *Xem hồ sơ*).
  3. **Chỉ hàng Thẻ chỉ số tổng quan (Top Stat Cards):**
     * Tổng số lớp quản lý (23), Hóa đơn chờ thu tại quầy (0), Hội viên hoạt động (24), Hội viên đã đăng ký khóa (3), Thực thu tháng này (6.960.000 đ), Phiếu đối soát đang mở (0).
  4. **Chỉ khu vực Lịch trung tâm & Thông báo**: Xem tổng quan lịch tuần và các cảnh báo hệ thống (VD: *Tổng kết khóa quá hạn*).
  5. **Chỉ khu vực "Việc cần theo dõi"**: Các công việc cần xử lý (VD: *Bài đã giao còn người chưa hoàn thành*, *Yêu cầu chuyển quản lý*).
  6. **Chỉ lưới "Truy cập nhanh" (Quick Shortcuts)** ở bên dưới: Gồm toàn bộ các thẻ điều hướng nhanh đến các phân hệ quản trị (Lớp học, Nhật ký, Quản lý hội viên, Hóa đơn, Cấu hình, Báo cáo, Đánh giá, Tổng kết...).

* **Lời thoại (Nói):**
  > "Sau khi đăng nhập thành công, hệ thống chuyển hướng Quản lý trung tâm vào trang **Tổng quan (Dashboard)** tại đường dẫn `/dashboard`.
  >
  > Dashboard được thiết kế trực quan nhằm cung cấp cho Quản lý cái nhìn tổng thể real-time về tình hình hoạt động của trung tâm:
  > - **Banner chào mừng & Thẻ chỉ số tổng quan (Stat Cards):** Hiển thị ngay các số liệu cốt lõi như tổng số lớp quản lý (23 lớp), số hội viên đang hoạt động (24 hội viên), tổng thực thu trong tháng (6.960.000 đ), số hóa đơn chờ thu tại quầy và các phiếu đối soát đang mở.
  > - **Lịch trung tâm & Thông báo:** Tóm tắt lịch học trong tuần và các cảnh báo quan trọng như tổng kết khóa quá hạn để quản lý kịp thời xử lý.
  > - **Việc cần theo dõi:** Tổng hợp các công việc tồn đọng (như bài tập chưa hoàn thành, yêu cầu hỗ trợ chuyển quản lý).
  > - **Lưới truy cập nhanh (Quick Shortcuts):** Cung cấp các thẻ lối tắt một chạm đến toàn bộ các phân hệ quản trị trong hệ thống (từ Quản lý lớp học, Hóa đơn, Cấu hình, Báo cáo cho đến Hướng dẫn huấn luyện viên và điểm danh), giúp Quản lý thao tác điều hướng cực kỳ nhanh chóng mà không cần qua nhiều bước menu."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/dashboard/DashboardPage.jsx` (Dòng 1 – 65)
  * **Backend (BE):** `core/be/src/modules/report/report.routes.js` (Dòng 1 – 17)

---

### 3. Vào mục Hệ thống -> Nhật ký hoạt động (Audit Log)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/system/audit`
* **Thao tác trên màn hình:**
  1. Tại thanh điều hướng chính (MainHeader), di chuột vào mục **"Hệ thống"** và chọn **"Nhật ký hoạt động"** (hoặc truy cập trực tiếp đường dẫn `http://localhost:5173/system/audit`).
  2. Màn hình **Nhật ký thao tác hệ thống (Audit Log)** hiển thị với bảng danh sách dữ liệu có phân trang.
  3. Thao tác chỉ chuột giải thích các cột dữ liệu chính trên bảng:
     * **Mã nhật ký (ID)** & **Thời gian (Timestamp)**
     * **Người thực hiện (User/Actor)**: Hiển thị tên và ID người thao tác.
     * **Hành động (Action)**: Các nhãn màu chuẩn hóa (`CREATE`, `UPDATE`, `DELETE`, `LOCK`...).
     * **Thực thể tác động (Entity & Entity ID)**: Tên đối tượng bị thay đổi (VD: `User`, `GymClass`, `Invoice`, `SupportRequest`...).
     * **Chi tiết thay đổi (Metadata/Payload)**: Xem dữ liệu chi tiết dạng JSON ghi lại thông số trước/sau khi thay đổi.
     * **Địa chỉ IP**: IP thiết bị thực hiện thao tác.
  4. Thao tác thử dùng ô tìm kiếm hoặc bộ lọc theo loại Thực thể/Hành động để chứng minh khả năng tra cứu vết lịch sử nhanh chóng.

* **Lời thoại (Nói):**
  > "Tiếp theo, em xin phép truy cập vào mục **Hệ thống -> Nhật ký hoạt động (Audit Log)** tại đường dẫn `/system/audit`.
  >
  > Đây là phân hệ giúp Quản lý trung tâm giám sát và truy vết toàn bộ các hoạt động quan trọng diễn ra trên hệ thống. Tất cả các thao tác nhạy cảm — từ việc tạo tài khoản nhân viên, khóa/mở khóa tài khoản hội viên, duyệt thu tiền mặt tại quầy, đến việc mở lại bảng tổng kết khóa học — đều được tự động lưu trữ bền vững vào bảng `audit_logs` trong CSDL MySQL.
  >
  > Mỗi bản ghi lưu trữ chính xác ai là người thực hiện, vào thời điểm nào, từ địa chỉ IP nào, cùng dữ liệu chi tiết dạng JSON. Điều này đảm bảo tính minh bạch, chống chối bỏ trách nhiệm và đáp ứng hoàn hảo các yêu cầu kiểm toán vận hành của trung tâm."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/operations/AuditPage.jsx` (Dòng 1 – 145)
  * **Backend (BE):** `core/be/src/modules/audit/audit.routes.js` (Dòng 1 – 13)

---

### 4. Demo Admin Quản lý tài khoản (User Management)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/system/users`
* **Thao tác trên màn hình:**
  1. Tại thanh điều hướng chính (MainHeader), chọn mục **"Hệ thống"** -> Bấm chọn **"Tài khoản"** (truy cập đường dẫn `http://localhost:5173/system/users`).
  2. Màn hình **Quản lý tài khoản** hiển thị:
     * **Các thẻ chỉ số thống kê nhanh (Stat Cards)** ở trên cùng: Tổng tài khoản (34), Đang hoạt động (33), Hội viên (25), Đã khóa (1).
     * **Thanh công cụ lọc**: Tab chuyển nhanh vai trò (`Tất cả`, `Quản lý trung tâm`, `Lễ tân`, `Huấn luyện viên`, `Hội viên`), ô tìm kiếm theo tên/email/SĐT, dropdown lọc theo trạng thái và nút **"+ Tạo tài khoản"**.
  3. **Thao tác trên bảng danh sách tài khoản:**
     * Chỉ cột **Tài khoản**: Xem Họ tên, Email và Số điện thoại.
     * Chỉ cột **Vai trò**: Thao tác chọn Dropdown thay đổi vai trò trực tiếp (VD: đổi role từ *Lễ tân* sang *Huấn luyện viên*).
     * Chỉ cột **Trạng thái & Thao tác**: Bấm nút **"Khóa"** hoặc **"Mở khóa"** một tài khoản bất kỳ.
  4. **Thao tác Tạo tài khoản nhân viên mới:**
     * Bấm nút xanh **"+ Tạo tài khoản"** ở góc trên bên phải.
     * Hộp thoại (Modal) **"Tạo tài khoản"** xuất hiện.
     * Nhập thông tin: *Họ tên*, *Email*, *Số điện thoại*, *Mật khẩu* và chọn *Vai trò* (VD: Lễ tân / Huấn luyện viên).
     * Bấm nút **"Tạo"** -> Hệ thống tạo tài khoản mới thành công và đóng Modal.

* **Lời thoại (Nói):**
  > "Tiếp theo là mục 4 — **Quản lý Tài khoản (User Management)** tại đường dẫn `/system/users`.
  >
  > Như thầy cô thấy, phía trên màn hình là 4 thẻ chỉ số thống kê nhanh giúp Quản lý nắm tức thì tổng số lượng tài khoản, số tài khoản đang hoạt động, số hội viên và số tài khoản đang bị khóa. Hệ thống hỗ trợ lọc linh hoạt theo từng tab vai trò, tìm kiếm theo tên, email, số điện thoại hoặc trạng thái tài khoản.
  >
  > Bên dưới là bảng quản lý người dùng với 3 thao tác nghiệp vụ quan trọng:
  > - **Thứ nhất - Đổi vai trò động:** Quản lý có thể thay đổi vai trò của bất kỳ tài khoản nào trực tiếp trên bảng thông qua menu thả xuống (Dropdown). Ngay khi đổi vai trò, Backend sẽ thực thi API `PATCH /users/:id/role` và tự động cập nhật ngay ma trận quyền RBAC mới cho người dùng.
  > - **Thứ hai - Khóa / Mở khóa tài khoản:** Quản lý bấm nút 'Khóa' hoặc 'Mở khóa'. Khi khóa tài khoản, hệ thống tự động tăng `tokenVersion` để vô hiệu hóa ngay lập tức phiên đăng nhập JWT cũ, đồng thời thực thi luật nghiệp vụ BR-1.15 tự động hủy toàn bộ các lượt đặt lớp tương lai của tài khoản bị khóa để giải phóng chỗ cho học viên khác.
  > - **Thứ ba - Tạo tài khoản nhân viên mới:** Khi bấm nút '+ Tạo tài khoản', một Hộp thoại (Modal) xuất hiện cho phép nhập Họ tên, Email, Số điện thoại, Mật khẩu và phân vai trò nhân viên. Ngay khi bấm 'Tạo', tài khoản nhân viên mới được khởi tạo với email xác minh tự động, sẵn sàng phục vụ vận hành trung tâm."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/system/users/UsersPage.jsx` (Dòng 1 – 123)
  * **Backend (BE):** `core/be/src/modules/user/user.service.js` (Dòng 20 – 120)

---

### 5. Demo Admin Quản lý vai trò & ma trận phân quyền (Role & Permission Management)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/system/roles`
* **Thao tác trên màn hình:**
  1. Tại thanh điều hướng chính (MainHeader), chọn mục **"Hệ thống"** -> Bấm chọn **"Vai trò & quyền"** (truy cập đường dẫn `http://localhost:5173/system/roles`).
  2. Màn hình **Vai trò & phân quyền** hiển thị bảng 4 vai trò hệ thống (`Quản lý trung tâm`, `Lễ tân`, `Huấn luyện viên`, `Hội viên`).
  3. **Chỉ cột "Đăng ký mới":** Giải thích nút **"Đặt mặc định"** và badge vàng *★ Mặc định khi đăng ký* (đang gán cho vai trò *Hội viên* - khi người dùng tự đăng ký tài khoản online thì hệ thống sẽ tự động gán role này).
  4. **Thao tác Chỉnh sửa ma trận quyền của Vai trò:**
     * Bấm nút **"Sửa"** tại dòng vai trò *Lễ tân* (`RECEPTIONIST`).
     * Hộp thoại (Modal) **"Sửa vai trò: Lễ tân"** xuất hiện với ma trận 76 quyền được chia theo các nhóm chức năng (VD: *Lịch tập & Đào tạo*, *Bộ môn*, *Phòng tập*, *Tổng kết khóa*...).
     * Chỉ chuột vào các cột phân loại quyền: **Chức năng**, **Xem**, **Tạo mới**, **Cập nhật**, **Xóa & Khác**.
     * Tích chọn hoặc bỏ chọn một số quyền thử nghiệm (VD: tích chọn quyền Xem/Sửa bộ môn hoặc phòng tập).
     * Bấm nút **"Lưu"** -> Hệ thống cập nhật bảng `role_permissions` qua API `PUT /roles/:id` và báo thành công.
  5. **Thao tác Tạo vai trò mới:**
     * Bấm nút xanh **"+ Thêm vai trò"** ở góc trên bên phải.
     * Hộp thoại (Modal) **"Tạo vai trò mới"** xuất hiện.
     * Nhập *Mã vai trò* (`SALES_STAFF`), *Tên hiển thị* (`Nhân viên kinh doanh`), *Mô tả*.
     * Tích chọn một số quyền cho phép trên ma trận 76 quyền.
     * Bấm nút **"Lưu"** -> Hệ thống gọi API `POST /roles` khởi tạo vai trò mới thành công.

* **Lời thoại (Nói):**
  > "Tiếp theo là mục 5 — **Quản lý Vai trò và Ma trận Phân quyền (Role & Permission Management)** tại đường dẫn `/system/roles`.
  >
  > Hệ thống SCMS của nhóm em áp dụng mô hình phân quyền **RBAC động hoàn toàn (Dynamic RBAC)** với tổng cộng **76 quyền chi tiết (granular permissions)** được phân bổ theo từng nhóm nghiệp vụ.
  >
  > Như thầy cô thấy trên bảng danh sách vai trò:
  > - **Cấu hình Vai trò mặc định:** Nút 'Đặt mặc định' cho phép Quản lý linh hoạt lựa chọn vai trò tự động gán khi người dùng tự đăng ký tài khoản trực tuyến (hiện mặc định là vai trò *Hội viên* với nhãn sao vàng).
  > - **Chỉnh sửa ma trận quyền trực quan:** Khi bấm 'Sửa' tại vai trò Lễ tân, một Modal hiện ra với ma trận 76 quyền được sắp xếp khoa học theo bảng 4 cột: *Xem*, *Tạo mới*, *Cập nhật* và *Xóa/Khác*. Quản lý có thể tích chọn hoặc tước bỏ từng quyền cụ thể theo nhu cầu nhân sự. Ngay khi bấm 'Lưu', Backend thực thi API `PUT /roles/:id`, tự động cập nhật ngay bảng trung gian `role_permissions` trong MySQL và áp dụng lập tức cho tất cả người dùng đang giữ vai trò đó mà không cần khởi động lại máy chủ.
  > - **Khởi tạo Vai trò mới linh hoạt:** Khi bấm '+ Thêm vai trò', Quản lý có thể dễ dàng định nghĩa một vai trò hoàn toàn mới trong trung tâm (như *Nhân viên kinh doanh* - `SALES_STAFF`), tự tay tích chọn danh sách các quyền được phép thao tác và lưu lại qua API `POST /roles`. Cơ chế RBAC động này giúp trung tâm thể thao dễ dàng mở rộng và tùy biến phân quyền theo quy mô vận hành mà không bao giờ phải can thiệp hay sửa đổi mã nguồn ứng dụng."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/system/roles/RolesPage.jsx` (Dòng 1 – 92)
  * **Backend (BE):** `core/be/src/modules/role/role.service.js` (Dòng 1 – 80)

---

### 6. Demo Admin Cấu hình hệ thống (System Settings)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/system/settings`
* **Thao tác trên màn hình:**
  1. Tại thanh điều hướng chính (MainHeader), chọn mục **"Hệ thống"** -> Bấm chọn **"Cấu hình"** (truy cập đường dẫn `http://localhost:5173/system/settings`).
  2. Màn hình **Cấu hình hệ thống** hiển thị với 5 tab phân loại tham số vận hành: `Tài khoản`, `Thông tin trung tâm`, `Lớp học`, `Hội viên`, `Thanh toán`.
  3. **Chuyển qua từng Tab và giải thích các tham số vận hành:**
     * **Tab 1 - Tài khoản:** Cấu hình bảo mật như *Giãn cách gửi lại email* (20 giây), *Hạn link xác minh email* (60 phút), *Thời gian khóa đăng nhập* (15 phút - nạp vào `LoginThrottle`), *Số lần đăng nhập sai tối đa* (5 lần), *Hạn link đặt lại mật khẩu* (15 phút).
     * **Tab 2 - Thông tin trung tâm:** Các thông tin thương hiệu gồm *Địa chỉ trung tâm* (*Khu đô thị ĐHQG TP.HCM*), *Tên trung tâm* (*Trung tâm Thể thao Olympic Mới*), *Số điện thoại hotline* (*028 7300 5588*), *Liên kết Zalo/Facebook* — các thông tin này tự động in lên hóa đơn, biên lai PDF và tiêu đề email.
     * **Tab 3 - Lớp học:** Quy định nghiệp vụ đào tạo như *Thời lượng mở lại điểm danh thủ công* (24 giờ), *Phí hủy khóa học* (10%), *Hủy đăng ký lớp trước tối thiểu* (12 giờ), *Số buổi vắng để chặn đăng ký* (3 buổi trong 30 ngày - BR-1.15).
     * **Tab 4 - Hội viên:** Công tắc *Cho check-in gói hết hạn kèm cảnh báo*, *Nhắc gia hạn trước* (7 ngày), cùng các thông số bảo lưu tối đa/tối thiểu.
     * **Tab 5 - Thanh toán (VietQR SePay động):** Cấu hình *Đơn vị tiền tệ* (VND), *Tiền tố mã hóa đơn* (INV), *Tên chủ tài khoản nhận tiền* (SPORTS CENTER), *Số tài khoản nhận tiền* (0909111123), *Ngân hàng nhận tiền* (MBBank) — dùng để tự động dựng mã QR chuyển khoản VietQR chuẩn SePay cho hội viên khi đặt mua khóa học.
  4. **Thao tác Chỉnh sửa & Lưu cấu hình:**
     * Thử thay đổi 1 tham số (VD: chỉnh thời gian khóa đăng nhập hoặc phí hủy lớp).
     * Nút **"Lưu thay đổi"** ở góc trên bên phải sáng lên.
     * Bấm nút **"Lưu thay đổi"** -> Backend thực thi API `PUT /settings`, cập nhật bảng `system_settings` trong MySQL và thông báo lưu thành công.

* **Lời thoại (Nói):**
  > "Tiếp theo là mục 6 — **Cấu hình Hệ thống (System Settings)** tại đường dẫn `/system/settings`.
  >
  > Một trong những nguyên tắc kiến trúc hàng đầu của hệ thống SCMS là **tuyệt đối không hardcode các số nghiệp vụ vào mã nguồn (No Magic Numbers)**. Tất cả các tham số vận hành của trung tâm đều được lưu trữ tập trung tại bảng `system_settings` trong CSDL MySQL và cho phép Quản lý điều chỉnh trực tiếp trên giao diện qua 5 tab phân loại:
  > - **Tab Tài khoản:** Cấu hình số lần đăng nhập sai tối đa (5 lần trước khi kích hoạt `LoginThrottle` khóa 15 phút), thời gian chờ gửi lại email và hạn dùng của token reset mật khẩu.
  > - **Tab Thông tin trung tâm:** Tên trung tâm, địa chỉ, hotline và link hỗ trợ — tự động đồng bộ lên tiêu đề hóa đơn, biên lai PDF và email xác thực.
  > - **Tab Lớp học:** Định nghĩa các quy tắc như hạn hủy lớp trước tối thiểu (12 giờ), phí hủy (10%), hay quy tắc tự động chặn đăng ký do vắng mặt quá 3 buổi trong 30 ngày (BR-1.15).
  > - **Tab Hội viên:** Cấu hình công tắc check-in cảnh báo và hạn định bảo lưu.
  > - **Tab Thanh toán (VietQR SePay động):** Cấu hình tiền tố hóa đơn (INV), tên chủ tài khoản, số tài khoản và ngân hàng nhận tiền (MBBank). Khi hội viên đặt mua khóa học, Backend đọc các tham số này để sinh mã VietQR chuyển khoản chuẩn ngân hàng tức thì.
  >
  > Ngay khi bấm 'Lưu thay đổi', API `PUT /settings` được gọi, ghi nhận ngay vào CSDL và áp dụng lập tức cho toàn bộ ứng dụng mà không cần build lại code hay khởi động lại máy chủ."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/settings/SettingsPage.jsx` (Dòng 1 – 174)
  * **Backend (BE):** `core/be/src/modules/setting/setting.service.js` (Dòng 1 – 60)

---

### 7. Demo Admin Báo cáo tài chính & thống kê (Financial & Business Reports)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/reports`
* **Thao tác trên màn hình:**
  1. Trên thanh sidebar bên trái, mở rộng nhóm menu **"Tài chính"** -> Bấm chọn **"Báo cáo"** (truy cập đường dẫn `http://localhost:5173/reports`).
  2. Màn hình **Báo cáo** hiển thị với hệ thống thẻ chỉ số tổng quan (Stat Cards) ở phía trên:
     * **Thực thu trong kỳ** (VD: `6.960.000 đ`, so sánh tăng trưởng `93,3%` so với kỳ trước).
     * **Tổng tiền đã thu** (Trước khi trừ hoàn tiền).
     * **Tổng tiền đã hoàn** (`0 đ` / 0 lượt hoàn tiền).
     * **Hóa đơn đã thanh toán** (`8` hóa đơn, trung bình 870.000 đ/HĐ).
  3. **Chỉ hệ thống Sub-tabs phân loại báo cáo:** `Doanh thu`, `Hội viên`, `Hiệu suất lớp`, `Đối soát thanh toán`, `Nhật ký hệ thống`.
  4. **Thao tác Bộ lọc báo cáo (Filter Panel):**
     * Chọn nhanh mốc thời gian (VD: bấm nút **"30 ngày"** hoặc **"Tháng này"**).
     * Tùy chỉnh `Từ ngày` – `Đến ngày`, chọn cách nhóm dữ liệu `Theo ngày`, `Theo tuần` hoặc `Theo tháng`.
     * Lọc theo `Gói tập`, `Tìm lớp học` hoặc `Tìm hội viên` cụ thể.
     * B bật/tắt checkbox **"So với kỳ trước"** để hệ thống tự động so sánh tỷ lệ tăng trưởng so với khoảng thời gian liền trước.
  5. **Quan sát Biểu đồ & Phân bổ nguồn thu:**
     * Chỉ vào **Biểu đồ thực thu** (Bar/Line chart) thể hiện dòng tiền theo thời gian thực.
     * Chỉ vào biểu đồ **Phân bổ nguồn thu** (Donut chart) theo kênh thanh toán.

* **Lời thoại (Nói):**
  > "Tiếp theo là mục 7 — **Báo cáo Tài chính và Thống kê (Financial & Business Reports)** tại phân hệ Tài chính (`/reports`).
  >
  > Phân hệ báo cáo cung cấp cho Quản lý trung tâm góc nhìn tổng quan và trực quan về toàn bộ tình hình kinh doanh:
  > - **Thẻ chỉ số tổng quan (Stat Cards):** Hiển thị nhanh các chỉ số cốt lõi gồm *Thực thu trong kỳ* (kèm tỷ lệ so với kỳ trước), *Tổng tiền đã thu*, *Tổng tiền đã hoàn* và *Tổng số hóa đơn đã thanh toán*.
  > - **Hệ thống Sub-tabs chuyên sâu:** Gồm 5 tab quản lý chuyên biệt: **Doanh thu** (phân tích dòng tiền), **Hội viên** (thống kê hội viên mới & lấp đầy), **Hiệu suất lớp** (hiệu quả hoạt động các khóa), **Đối soát thanh toán** và **Nhật ký hệ thống**.
  > - **Bộ lọc thông minh & So sánh kỳ trước:** Quản lý có thể linh hoạt chọn các khoảng thời gian nhanh (*7 ngày*, *30 ngày*, *Tháng này*...), lọc theo lớp, hội viên hoặc gói tập. Đặc biệt, khi bật tính năng **'So với kỳ trước'**, hệ thống tự động tính toán và hiển thị tỷ lệ tăng trưởng doanh thu so với cùng kỳ liền trước.
  > - **Biểu đồ trực quan:** Dữ liệu được trực quan hóa qua biểu đồ cột thực thu theo thời gian và biểu đồ tròn phân bổ nguồn thu, hỗ trợ xuất báo cáo ra file Excel hoặc PDF phục vụ các cuộc họp hội đồng quản trị."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/reports/ReportsPage.jsx` (Dòng 1 – 170)
  * **Backend (BE):** `core/be/src/modules/report/report-finance.service.js` (Dòng 1 – 120)

---

### 8. Demo Quản lý / Lễ tân xem danh sách Hóa đơn và Chi tiết Hóa đơn (Invoice Management & Receipts)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/payments/invoices`
* **Thao tác trên màn hình:**
  1. Trên thanh sidebar bên trái, mở rộng nhóm menu **"Tài chính"** -> Bấm chọn **"Hóa đơn"** (truy cập đường dẫn tra cứu hóa đơn).
  2. Màn hình danh sách **Hóa đơn** hiển thị với bảng quản lý toàn bộ các giao dịch tài chính trong trung tâm:
     * **Thanh công cụ**: Nút **"Làm mới"**, ô tìm kiếm `Tìm theo mã hoặc hội viên`, dropdown lọc theo trạng thái (`Tất cả trạng thái`, *Đã thanh toán*, *Đã hủy/quá hạn*, *Chờ thanh toán*...).
     * **Bảng danh sách hóa đơn**: Hiển thị đầy đủ các cột: *Hội viên*, *Mã hóa đơn* (VD: `INV000085`), *Khóa học / Giao dịch*, *Tổng tiền*, *Trạng thái* (badge màu trực quan), *Ngày tạo*, và nút **"Chi tiết"**.
  3. **Thao tác xem Chi tiết Hóa đơn:**
     * Bấm vào nút **"Chi tiết"** trên một hóa đơn đã thanh toán bất kỳ (VD: `INV000085`).
     * Giao diện chuyển sang màn hình **Chi tiết hóa đơn INV000085**:
       * Thông tin tổng quan: Tổng tiền hóa đơn (VD: `1.200.000 đ`), trạng thái *Đã thanh toán*, tên hội viên, nội dung khóa học, kênh thanh toán (*Tại quầy* hoặc *Online*), thời gian tạo và hạn thanh toán.
       * Khối **Đăng ký liên quan**: Thông tin khóa học và trạng thái đăng ký (`Đã xác nhận đăng ký`).
       * Khối **Lịch sử thanh toán**: Ghi nhận chi tiết lịch sử giao dịch thực tế gồm thời điểm, phương thức (*Tiền mặt tại quầy* hoặc *SePay*), mã tham chiếu, nhân viên thu (`Center Manager`) và số tiền thực nhận.
       * Nút **"Tải PDF"** và **"In biên lai"**: Cho phép xuất biên lai thanh toán chính thức dưới dạng file PDF chuẩn.
     * Bấm vào nút `← Danh sách hóa đơn` ở góc trên bên phải để quay lại bảng danh sách.

* **Lời thoại (Nói):**
  > "Tiếp theo là mục 8 — **Quản lý Danh sách và Chi tiết Hóa đơn (Invoice Management & Receipts)** tại phân hệ Tài chính (`/payments/invoices`).
  >
  > Màn hình này cho phép Quản lý trung tâm và nhân viên lễ tân tra cứu toàn bộ các hóa đơn phát sinh trong hệ thống:
  > - **Danh sách hóa đơn trực quan:** Cung cấp công cụ tìm kiếm nhanh theo mã hóa đơn hoặc tên hội viên, kết hợp bộ lọc trạng thái (*Đã thanh toán*, *Chờ thanh toán*, *Đã hủy/quá hạn*). Mỗi hóa đơn hiển thị rõ thông tin hội viên, mã hóa đơn (VD: `INV000085`), khóa học liên quan, tổng tiền và trạng thái thời gian.
  > - **Chi tiết hóa đơn & Lịch sử thanh toán:** Khi bấm vào nút 'Chi tiết' của một hóa đơn, hệ thống mở ra trang chi tiết tài chính toàn diện. Ở đây, nhân viên và quản lý có thể kiểm tra thông tin người nộp, kênh thanh toán (*Tại quầy* hay *Online*), thông tin đăng ký lớp liên quan, và đặc biệt là **Lịch sử thanh toán** ghi nhận chính xác thời gian thực, phương thức, mã tham chiếu ngân hàng, nhân viên thu tiền (`Center Manager`) và số tiền thực nhận.
  > - **In & Tải biên lai PDF:** Hệ thống hỗ trợ tính năng xuất và in biên lai thanh toán chuẩn PDF ngay trên giao diện, phục vụ việc đối soát và cung cấp chứng từ cho hội viên."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/payments/InvoiceListPage.jsx` & `InvoiceDetailPage.jsx`
  * **Backend (BE):** `core/be/src/modules/payment/invoice.service.js` (Dòng 1 – 90)

---

### 9. Demo Quản lý / Hội viên xem danh bạ & chi tiết Huấn luyện viên (Coach Directory & Profile)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/coaches`
* **Thao tác trên màn hình:**
  1. Trên thanh điều hướng sidebar bên trái, mở rộng nhóm menu **"Lịch tập"** -> Bấm chọn **"Huấn luyện viên"** (truy cập danh bạ HLV).
  2. Màn hình danh bạ **Huấn luyện viên** hiển thị danh sách các HLV đang hoạt động dưới dạng các thẻ (Card) trực quan gồm: ảnh đại diện, ảnh bìa (cover), tên HLV, các thẻ tag bộ môn phụ trách (Yoga, Boxing, Cầu lông, Fitness, Gym...), số năm kinh nghiệm và số chứng chỉ đào tạo.
  3. **Thao tác Tìm kiếm & Lọc danh bạ:**
     * Sử dụng ô `Tìm theo tên HLV` để gõ tìm nhanh huấn luyện viên.
     * Sử dụng dropdown lọc `Tất cả bộ môn` để lọc danh sách theo chuyên môn giảng dạy.
     * Thống kê hiển thị tổng số lượng (VD: `5 huấn luyện viên`).
  4. **Thao tác Xem hồ sơ chi tiết Huấn luyện viên:**
     * Bấm vào nút **"Xem hồ sơ chi tiết"** trên thẻ của một HLV bất kỳ (VD: *Center Manager* hoặc *Dương Trần Coach*).
     * Hộp thoại Modal **"Hồ sơ huấn luyện viên"** xuất hiện với giao diện chi tiết:
       * Ảnh bìa banner và Avatar nổi bật kèm danh sách bộ môn chuyên trách.
       * Các thẻ thống kê nhanh: Số bộ môn phụ trách (VD: 5 bộ môn) và Số buổi đã dạy (VD: 0 buổi).
       * Hệ thống 3 tab thông tin: **Giới thiệu** (tiểu sử, số năm kinh nghiệm, chứng chỉ và phong cách giảng dạy), **Lớp đang mở** và **Đánh giá**.
     * Bấm nút đóng `X` ở góc trên bên phải để tắt Modal hồ sơ chi tiết.

* **Lời thoại (Nói):**
  > "Tiếp theo là mục 9 — **Danh bạ và Chi tiết Huấn luyện viên (Coach Directory & Profile)** tại phân hệ Lịch tập.
  >
  > Màn hình này cung cấp danh bạ toàn bộ các huấn luyện viên đang giảng dạy tại trung tâm dưới dạng các thẻ Card trực quan, giúp hội viên dễ dàng tìm kiếm theo tên hoặc lọc theo từng bộ môn chuyên môn như Yoga, Boxing, Fitness hay Gym.
  >
  > Khi bấm vào nút **'Xem hồ sơ chi tiết'** trên thẻ của một huấn luyện viên, một Hộp thoại Modal xuất hiện hiển thị trọn vẹn hồ sơ chuyên nghiệp của HLV:
  > - Cung cấp ảnh bìa, avatar, số năm kinh nghiệm và số chứng chỉ đào tạo chuẩn quốc tế.
  > - Thống kê trực quan tổng số bộ môn phụ trách và số buổi đã giảng dạy.
  > - Cấu trúc 3 tab chi tiết gồm **Giới thiệu** (tiểu sử và phong cách giảng dạy), **Lớp đang mở** (các lớp học đang nhận đăng ký do HLV này phụ trách) và **Đánh giá** (điểm sao và nhận xét từ học viên).
  >
  > Tính năng này giúp hội viên thuận lợi chọn lựa HLV phù hợp với mục tiêu tập luyện, đồng thời giúp Quản lý trung tâm quản lý minh bạch hồ sơ năng lực của đội ngũ huấn luyện viên."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/courses/CoachesPage.jsx` (Dòng 1 – 184)
  * **Backend (BE):** `core/be/src/modules/profile/coach-directory.service.js` (Dòng 1 – 60)

---

### 10. Demo Xem điểm danh & nhận xét theo khóa học (Course Attendance & Feedback)
* **Người nói:** Thái Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/attendance`
* **Thao tác trên màn hình:**
  1. Trên thanh sidebar bên trái, chọn nhóm **"Lịch tập"** -> Bấm chọn **"Điểm danh & nhận xét"** (truy cập đường dẫn `http://localhost:5173/attendance`).
  2. Màn hình **Điểm danh & nhận xét theo khóa học** hiển thị danh sách **"Khóa học của tôi"** (VD: *Fitness nâng cao*, *Yoga thư giãn...*), hiển thị rõ tên HLV, thời gian bắt đầu/kết thúc, số buổi học và nhãn trạng thái *Đã đăng ký*.
  3. Bấm vào nút **"Xem các buổi học"** trên thẻ của một khóa học bất kỳ (VD: *Fitness nâng cao*).
  4. Màn hình chi tiết lịch sử từng buổi học (Buổi 1 đến Buổi N) hiện ra:
     * Hiển thị trạng thái chuyên cần của từng buổi (*Có mặt*, *Vắng mặt*, *Đã xin nghỉ*).
     * Hiển thị phần nhận xét, đánh giá chi tiết từ huấn luyện viên cho từng buổi.
  5. Có thể bấm vào nút **"Lịch sử điểm danh"** ở góc trên bên phải để xem tổng hợp tất cả các bản ghi điểm danh xuyên suốt.

* **Lời thoại (Nói) khi đang ở tài khoản Admin/Manager:**
  > "Tiếp theo là mục 10 — **Điểm danh và Nhận xét theo khóa học (Course Attendance & Feedback)** tại đường dẫn `/attendance`.
  >
  > Ngay cả khi đang đăng nhập với tài khoản Quản lý, hệ thống cho phép chúng ta kiểm tra toàn bộ lịch sử điểm danh, chuyên cần và nhận xét của học viên qua từng buổi học trong các khóa đã đăng ký.
  >
  > Như thầy cô thấy trên màn hình, danh sách các khóa học của hội viên được hiển thị trực quan với thông tin huấn luyện viên phụ trách, khoảng thời gian học và tổng số buổi. Khi bấm vào **'Xem các buổi học'**, hệ thống liệt kê chi tiết từng buổi từ Buổi 1 đến buổi cuối cùng:
  > - Mỗi buổi học đều ghi nhận rõ ràng trạng thái chuyên cần: *Có mặt* (màu xanh), *Vắng mặt* (màu đỏ) hoặc *Đã xin nghỉ* có phép (màu xanh dương).
  > - Kèm theo đó là các nhận xét, đánh giá tiến độ mà huấn luyện viên đã ghi nhận trực tiếp sau mỗi buổi tập.
  >
  > Phân hệ này giúp hội viên nắm bắt hoàn toàn tiến độ tập luyện và mức độ chuyên cần của bản thân, đồng thời đảm bảo sự minh bạch tối đa trong quá trình đào tạo tại trung tâm."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/course-history/CourseAttendancePage.jsx` (Dòng 1 – 34)
  * **Backend (BE):** `core/be/src/modules/attendance/attendance.service.js` (Dòng 1 – 80)

---

## 👤 Người 2 - Course & Schedule Flow (Dương)

### 11. Demo Quản lý lớp học & Lịch tập (Class & Schedule Management)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/courses`
* **Thao tác trên màn hình:**
  1. Trên thanh sidebar bên trái, mở rộng nhóm menu **"Lịch tập"** -> Bấm chọn **"Lớp học và lịch tập"** (truy cập quản lý lớp).
  2. Màn hình **Lớp học và lịch tập** (tab **Quản lý lớp**) hiển thị với các thẻ thống kê tổng quan ở trên cùng: *Tổng số lớp* (23), *Đang mở* (9), *Học viên* (6), *Đã đầy* (1).
  3. **Thao tác tìm kiếm & chuyển đổi giao diện:**
     * Dùng ô tìm kiếm `Tìm tên lớp` hoặc bộ lọc trạng thái để tìm kiếm lớp.
     * Thao tác chuyển đổi hiển thị giữa chế độ **Thẻ (Card)** và **Bảng (Table)**.
  4. **Thao tác xem Chi tiết Lớp học & Lịch từng buổi:**
     * Bấm vào thẻ của một lớp học bất kỳ (VD: **"Lớp học Yoga cho người mới bắt đầu"**).
     * Hộp thoại Modal chi tiết lớp học hiện ra:
       * Hiển thị đầy đủ thông tin: Bộ môn (*Yoga*), HLV phụ trách (*Nguyễn Văn Yoga*), Phòng tập (*Studio Yoga*), Thời gian học, Học phí cả khóa, Chỗ còn lại (*14/15*), Trạng thái (*Đang mở*).
       * Phần **Mô tả khóa học** và đặc biệt là bảng **Lịch từng buổi (8 buổi)**: Liệt kê chi tiết từ Buổi 01 đến Buổi 08 với ngày tháng (VD: 21/12/2026), khung giờ (*07:00 – 09:00*), thời lượng (*120 phút*) và trạng thái *Đã lên lịch*.
     * Bấm nút đóng `X` để tắt Modal chi tiết.
  5. **Giới thiệu các tab phụ trợ quản lý tài nguyên:**
     * Chỉ lướt qua các tab ngang bên trên: `Quản lý lớp`, `Đăng ký / hủy hộ`, `Lớp đang mở`, `Lịch trung tâm`, `Bộ môn`, `Phòng tập`, `Loại phòng`, `Khung giờ`.

* **Lời thoại (Nói) - Dương trình bày:**
  > "Dạ tiếp theo, em là Dương, xin phép được tiếp nối phần demo với phân hệ số 11 — **Quản lý Lớp học và Lịch tập (Class & Schedule Management)** tại đường dẫn `/courses`.
  >
  > Trên màn hình quản lý lớp (tab Quản lý lớp), Quản lý trung tâm có cái nhìn toàn diện với các chỉ số thống kê nhanh: tổng số lớp, số lớp đang mở, số học viên và số lớp đã đầy.
  >
  > Khi Quản lý bấm chọn vào một lớp học bất kỳ — ví dụ **'Lớp học Yoga cho người mới bắt đầu'** — một Hộp thoại Modal chi tiết xuất hiện:
  > - **Thông tin tổng quan:** Hiển thị rõ ràng bộ môn Yoga, HLV phụ trách, phòng tập (Studio Yoga), thời gian học, giá tiền, sĩ số (14/15 chỗ) và trạng thái đang mở đăng ký.
  > - **Lịch từng buổi học (Session Generation):** Đây là điểm rất ưu việt của hệ thống. Dựa trên cấu hình số buổi của bộ môn và khung giờ tuần, Backend tự động sinh ra chi tiết từng buổi học (từ Buổi 01 đến Buổi 08) kèm theo ngày tháng cụ thể, thời gian (120 phút) và trạng thái 'Đã lên lịch'. Điều này giúp cả HLV và học viên nắm chính xác tiến độ từng buổi.
  >
  > Ngoài ra, hệ thống còn hỗ trợ đầy đủ các tab quản lý chuyên sâu bên cạnh như *Đăng ký/hủy hộ*, *Lịch trung tâm*, quản lý *Bộ môn*, *Phòng tập* và *Khung giờ hoạt động*, đảm bảo tài nguyên trung tâm không bao giờ bị trùng lặp hay xung đột."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/courses/` (hoặc `schedule/SchedulePage.jsx`)
  * **Backend (BE):** `core/be/src/modules/class/class-read.service.js` (Dòng 1 – 100)

---

### 12. Demo Admin Tạo lớp học mới (Create New Class)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/courses/new`
* **Thao tác trên màn hình:**
  1. Trên màn hình Quản lý lớp (`/courses`), bấm nút xanh **"+ Tạo lớp"** ở góc trên bên phải để mở giao diện **Tạo lớp học** (`/courses/new`).
  2. **Điền thông tin lớp học (Cột trái):**
     * Tải ảnh bìa lớp học (tùy chọn).
     * Nhập *Tên lớp* (VD: *Lớp Fitness nâng cao*).
     * Chọn *Bộ môn* (VD: *Fitness* - tự động xác định số buổi).
     * Chọn *Phòng tập* (VD: *Phòng Gym*) và *Huấn luyện viên* (VD: *HLV Nguyễn Minh An*).
     * Nhập *Sức chứa* (VD: 20) và *Học phí trọn khóa* (VD: 1.500.000 đ).
     * Chọn *Trạng thái đăng ký* (`Đang mở`) và nhập mô tả.
  3. **Điền ngày và giờ học (Cột phải):**
     * Chọn *Ngày bắt đầu khóa* và *Ngày kết thúc khóa* (hoặc để hệ thống tự tính theo buổi cuối).
     * Thiết lập *Mở đăng ký lúc* và *Đóng đăng ký lúc*.
     * Cấu hình **Buổi 1 trong tuần**: Chọn *Ngày học trong tuần* (VD: Thứ 2, Thứ 4, Thứ 6), *Giờ bắt đầu* và *Giờ kết thúc* (nằm trong khung giờ hoạt động 05:00–22:00).
     * Bấm nút **"Thêm buổi trong tuần"** nếu có nhiều buổi/tuần.
  4. **Quan sát Bảng lịch từng buổi dự kiến:**
     * Ngay khi điền đủ ngày và lịch tuần, phần dưới màn hình tự động hiển thị bảng **Lịch từng buổi dự kiến** (sinh đủ số buổi theo cấu hình bộ môn).
  5. **Bấm nút Tạo lớp:**
     * Bấm xác nhận tạo lớp -> Backend chạy transaction kiểm tra ràng buộc toàn vẹn và chuyển hướng về danh sách lớp thành công.

* **Lời thoại (Nói) - Dương trình bày:**
  > "Dạ tiếp theo là mục 12 — **Tạo Lớp học mới (Create New Class)** tại đường dẫn `/courses/new`.
  >
  > Khi Quản lý bấm nút '+ Tạo lớp', giao diện hiện ra form thiết lập thông tin lớp học. Đặc biệt, khi thực hiện tạo lớp, **Hệ thống Backend áp dụng các ràng buộc nghiệp vụ vô cùng chặt chẽ** để đảm bảo không xảy ra bất kỳ sai sót tài nguyên nào:
  > - **Thứ nhất - Ràng buộc về số buổi (Session Count):** Mỗi bộ môn được cấu hình sẵn số buổi cố định. Khi quản lý chọn bộ môn và định nghĩa lịch tuần, Backend tự động sinh danh sách buổi học và bắt buộc **tổng số buổi sinh ra phải khớp chính xác 100%** với số buổi quy định của bộ môn, nếu thiếu hoặc thừa hệ thống sẽ từ chối tạo.
  > - **Thứ hai - Kiểm tra trùng lịch tài nguyên (Room & Coach Overlap):** Backend kiểm tra toàn bộ các buổi học dự kiến. Nếu phòng tập đã bị chiếm chỗ bởi một lớp khác, hoặc Huấn luyện viên đã bận lịch dạy vào khung giờ đó, hệ thống ngay lập tức chặn lại và báo lỗi xung đột.
  > - **Thứ ba - Kiểm tra chuyên môn & Sức chứa:** Sức chứa lớp không được vượt quá sức chứa tối đa của phòng tập; phòng tập phải đúng loại phòng phục vụ bộ môn đó; và HLV được phân công phải có chuyên môn giảng dạy bộ môn tương ứng.
  > - **Thứ tư - Phân biệt Ngày bắt đầu khóa vs Buổi học thực tế:** `startsOn` là ngày bắt đầu hiệu lực của khóa, còn các buổi học cụ thể (`ClassSession`) được hệ thống tự động tính toán chính xác vào các ngày trong tuần (VD: T2, T4, T6) nằm trong khoảng thời gian đó.
  >
  > Nhờ các tầng kiểm tra tự động này, mọi lớp học mới được tạo ra đều hoàn toàn hợp lệ, không bao giờ có chuyện trùng lịch hay vượt quá năng lực phục vụ của trung tâm."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/courses/ClassEditorPage.jsx` (Dòng 1 – 69)
  * **Backend (BE):** `core/be/src/modules/class/class.service.js` (Dòng 25 – 48)

---

### 13. Demo Admin / Lễ tân Đăng ký hoặc Hủy khóa học hộ hội viên (Assisted Enrollment & Cancellation)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=staff`
* **Thao tác trên màn hình:**
  1. Trên thanh sidebar bên trái, mở rộng nhóm menu **"Lịch tập"** -> Bấm chọn **"Lớp học và lịch tập"** -> Chuyển sang tab **"Đăng ký / hủy hộ"** (hoặc truy cập giao diện hỗ trợ tại quầy).
  2. **Bước 1 - Tìm và chọn hội viên cần hỗ trợ:**
     * Tại ô tìm kiếm *"Gõ tên, email hoặc số điện thoại để tìm hội viên cần đăng ký hoặc hủy lớp"*, gõ và chọn hội viên cần hỗ trợ (VD: **Trần Hà Linh (Demo S4)**).
     * Sau khi chọn hội viên, giao diện hiển thị 2 tab con: **Đã đăng ký** (danh sách các lớp hội viên đang tham gia để thực hiện hủy hộ nếu cần) và **Đăng ký mới** (danh sách các lớp đang mở để đăng ký hộ).
  3. **Bước 2 - Thực hiện Đăng ký hộ & Hủy hộ:**
     * Chọn tab **"Đăng ký mới"**, tìm khóa học phù hợp (VD: *Lớp Fitness của HLV Dương* hoặc *Lớp Yoga*) và bấm nút **"Đăng ký hộ"** trên thẻ lớp học để tạo đơn và xác nhận.
     * Chuyển sang tab **"Đã đăng ký"**, chọn lớp đã tham gia và bấm nút **"Hủy đăng ký" (Hủy hộ)** để thực hiện hủy đăng ký lớp hộ hội viên.

* **Lời thoại (Nói) - Dương trình bày (Có làm rõ phân quyền HLV):**
  > "Dạ tiếp theo là mục 13 — **Đăng ký và Hủy khóa học hộ hội viên (Assisted Enrollment & Cancellation)** tại tab 'Đăng ký / hủy hộ' (`/schedule?tab=staff`).
  >
  > **Làm rõ về phân quyền (Role):** Tính năng đăng ký/hủy hộ này yêu cầu quyền `CLASS_ENROLL_FOR_MEMBER`, chỉ được cấp cho **Quản lý trung tâm (Center Manager)** và **Lễ tân (Receptionist)**. **Huấn luyện viên (Coach) KHÔNG được phép sử dụng tính năng này**, bởi vì HLV chỉ tập trung vào việc giảng dạy, điểm danh và chấm tổng kết, còn nghiệp vụ tiếp nhận đăng ký hộ, xử lý chỗ ngồi hay hủy lớp tại quầy là trách nhiệm chuyên trách của lễ tân và quản lý.
  >
  > **Thao tác thực tế trên giao diện:**
  > 1. Nhân viên gõ tìm kiếm và chọn chính xác hội viên cần hỗ trợ (ví dụ: hội viên *Trần Hà Linh*).
  > 2. Hệ thống hiển thị 2 tab: *Đã đăng ký* (để quản lý/lễ tân thực hiện **hủy hộ** lớp cho hội viên) và *Đăng ký mới* (để thực hiện **đăng ký hộ** lớp).
  > 3. Nhân viên thao tác chọn tab tương ứng và bấm nút xác nhận, giải quyết triệt để tình huống hội viên đến trực tiếp trung tâm nhờ nhân viên quầy thao tác giúp."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/schedule/StaffBookingPanel.jsx` và `StaffBookingDialog.jsx`
  * **Backend (BE):** `core/be/src/modules/class/class-enrollment.service.js` và `cancellation.service.js`

---

### 14. Demo Admin Xem lớp, Sửa lớp, Đăng ký lớp và Đổi HLV phụ trách (Class Edit & Coach Reassignment)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=open` (hoặc `/courses`) và màn hình quản lý chi tiết lớp
* **Thao tác trên màn hình:**
  1. **Bước 1 - Xem danh sách lớp đang mở & Đăng ký lớp:**
     * Chuyển sang tab **"Lớp đang mở"** (`/schedule?tab=open`).
     * Xem danh sách các lớp đang nhận đăng ký (VD: *Lớp Fitness của HLV Dương*, *Lớp Yoga*).
     * Bấm nút **"Đăng ký khóa học"** (hoặc xem danh sách hội viên / chi tiết) để minh họa hội viên tự đăng ký hoặc quản lý thao tác.
  2. **Bước 2 - Sửa lớp học / Đổi lịch (`/manage/classes/:id/edit`):**
     * Từ quản lý lớp, chọn thao tác sửa lớp để chuyển đến màn hình **Sửa lớp / Đổi lịch**.
     * Thay đổi thông tin lớp (tên lớp, phòng tập, HLV, lịch tuần...).
     * Quan sát bảng **Lịch từng buổi dự kiến** được hệ thống tự động cập nhật lại.
     * Bấm nút **"Xem ảnh hưởng và lưu"** -> Backend phân tích tác động đến các buổi học tương lai và lưu thay đổi.
  3. **Bước 3 - Đổi HLV phụ trách:**
     * Mở tính năng đổi HLV phụ trách lớp (Modal *"Đổi HLV phụ trách"*).
     * Chọn *HLV thay thế* từ danh sách có chuyên môn phù hợp.
     * Chọn *Từ ngày* (hoặc để trống để áp dụng cho tất cả buổi tương lai).
     * Bấm nút **"Đổi HLV"** -> Hệ thống ghi nhận, bảo toàn lịch sử các buổi đã qua và gửi thông báo tự động (Outbox) cho hội viên, HLV cũ và HLV mới.

* **Lời thoại (Nói) - Dương trình bày:**
  > "Tiếp theo là mục 14 — **Xem lớp, Sửa lớp, Đăng ký lớp và Đổi HLV phụ trách** tại các phân hệ quản lý lớp học.
  >
  > Trên tab **'Lớp đang mở'**, hội viên và quản lý có thể dễ dàng theo dõi các khóa học đang nhận đăng ký, xem sĩ số, học phí và bấm nút đăng ký tham gia.
  >
  > Khi Quản lý cần **Sửa lớp học hoặc đổi lịch**, hệ thống cung cấp giao diện chỉnh sửa trực quan. Đặc biệt khi thay đổi lịch tuần hoặc phòng tập, backend cung cấp tính năng **'Xem ảnh hưởng và lưu'**, tự động đồng bộ và cập nhật lại các buổi học tương lai (`ClassSession`) mà vẫn bảo toàn lịch sử các buổi học đã qua.
  >
  > Cuối cùng là tính năng **Đổi HLV phụ trách**: Khi HLV bận hoặc thay đổi nhân sự, quản lý có thể mở hộp thoại đổi HLV, chọn HLV thay thế có chuyên môn phù hợp và chọn thời điểm áp dụng. Hệ thống sẽ giữ nguyên lịch sử của các buổi học đã diễn ra với HLV cũ, đồng thời tự động cập nhật HLV mới cho các buổi tương lai và kích hoạt sự kiện thông báo (Outbox notification) đến hội viên, HLV cũ lẫn HLV mới một cách tự động, minh bạch."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/courses/ClassEditorPage.jsx` và `core/fe/src/pages/schedule/`
  * **Backend (BE):** `core/be/src/modules/class/class.service.js` (Hàm `update`) và `core/be/src/modules/membership-freeze/` (Hàm `changeCoach`)

---

### 15. Demo Admin xem Lịch trung tâm toàn hệ thống (Center Master Schedule)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=management` (hoặc tab **"Lịch trung tâm"** trong Lớp học và lịch tập)
* **Thao tác trên màn hình:**
  1. Trên màn hình Lớp học và lịch tập, bấm chọn tab ngang **"Lịch trung tâm"** (đường dẫn `http://localhost:5173/schedule?tab=management`).
  2. Giao diện **Lịch trung tâm** theo dạng Thời khóa biểu tuần hiển thị:
     * Tiêu đề tuần: VD: `Tuần 21/12 – 27/12/2026` (tổng số 7 buổi học, chuẩn Giờ Việt Nam).
     * Thanh điều hướng thời gian: Các nút chuyển tuần (`‹`, `›`), nút **"Hôm nay"** và lịch chọn ngày.
     * Công tắc **"Hiện lịch đã hủy"** để hiển thị cả các buổi học đã bị hủy nếu cần.
     * Nút chuyển chế độ xem: **Ngày** hoặc **Tuần** (đang chọn *Tuần*).
     * Bộ lọc nâng cao theo: `Phòng`, `HLV`, `Bộ môn`.
  3. **Quan sát lưới lịch tuần (Calendar Grid):**
     * Các cột từ Thứ Hai đến Chủ Nhật hiển thị các thẻ buổi học (`ClassSession`) chi tiết theo từng khung giờ (VD: `07:00 – 09:00`, `09:00 – 12:00`...).
     * Mỗi thẻ buổi học hiển thị tên lớp, phòng tập, HLV phụ trách, nhãn trạng thái (*Theo lịch*) và 2 nút thao tác nhanh: **Chi tiết** và **Điểm danh**.

* **Lời thoại (Nói) - Dương trình bày:**
  > "Dạ tiếp theo là mục 15 — **Xem Lịch trung tâm toàn hệ thống (Center Master Schedule)** tại tab 'Lịch trung tâm' (`/schedule?tab=management`).
  >
  > Màn hình này cung cấp cho Quản lý trung tâm góc nhìn tổng quan theo thời gian thực về toàn bộ lịch học của tất cả các lớp trong tuần (thời gian tính theo Giờ Việt Nam).
  > - **Giao diện thời khóa biểu trực quan:** Lưới lịch tuần trải dài từ Thứ Hai đến Chủ Nhật, hiển thị chi tiết từng buổi học (`ClassSession`) theo đúng khung giờ (như 07:00–09:00, 09:00–12:00).
  > - **Bộ lọc & Điều hướng linh hoạt:** Quản lý có thể dễ dàng chuyển đổi qua lại giữa góc nhìn **Tuần** và **Ngày**, dùng nút 'Hôm nay' hoặc điều hướng các tuần trước/sau. Hệ thống cũng cung cấp bộ lọc nâng cao theo *Phòng tập*, *Huấn luyện viên* hoặc *Bộ môn*, đồng thời có công tắc bật/tắt hiển thị các buổi đã hủy.
  > - **Thao tác nhanh trên buổi học:** Trên mỗi thẻ buổi học, quản lý có thể bấm nút **'Chi tiết'** để xem thông tin buổi học hoặc bấm **'Điểm danh'** để mở ngay bảng điểm danh học viên của buổi đó, giúp công tác giám sát vận hành diễn ra cực kỳ liền mạch và hiệu quả."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/schedule/SchedulePage.jsx` (Dòng 1 – 78) và `ScheduleCalendar.jsx`
  * **Backend (BE):** `core/be/src/modules/schedule/schedule.service.js`

---

### 16. Demo Admin Quản lý Bộ môn (Subject Management)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=subjects` (hoặc tab **"Bộ môn"** trong Lớp học và lịch tập)
* **Thao tác trên màn hình:**
  1. Trên màn hình Lớp học và lịch tập, bấm chọn tab ngang **"Bộ môn"** (truy cập quản lý danh mục bộ môn).
  2. Màn hình danh mục **Bộ môn** hiển thị dưới dạng các thẻ (Card) trực quan:
     * Mỗi thẻ hiển thị trạng thái (*Hoạt động* hoặc *Ngừng hoạt động*), ảnh bìa minh họa, tên bộ môn (VD: *Gym*, *Fitness*, *Cầu lông*, *Yoga*...), số buổi cố định mỗi khóa (VD: *40 buổi / khóa* hoặc *Chưa cấu hình số buổi*), mô tả, kèm nút **Sửa** và nút nguồn **Ngừng hoạt động / Kích hoạt lại**.
  3. **Thao tác Thêm bộ môn mới:**
     * Bấm nút xanh **"+ Thêm mới"** ở góc trên bên phải.
     * Hộp thoại Modal **"Thêm bộ môn"** xuất hiện:
       * Nhập *Tên bộ môn* (VD: *Pilates*).
       * Nhập *Số buổi mỗi khóa* (VD: 12 buổi - dùng làm chuẩn sinh lịch khi tạo lớp).
       * Nhập *Mô tả*.
     * Bấm nút **"Lưu"** -> Hệ thống tạo bộ môn mới thành công.
  4. **Thao tác Sửa bộ môn:**
     * Bấm nút **"Sửa"** trên thẻ của một bộ môn bất kỳ (VD: *Cầu lông*).
     * Hộp thoại Modal **"Sửa bộ môn"** xuất hiện cho phép cập nhật lại tên, số buổi hoặc mô tả -> Bấm **"Lưu"**.
  5. **Thao tác Ngừng hoạt động / Kích hoạt bộ môn:**
     * Bấm vào nút biểu tượng nguồn trên thẻ bộ môn để chuyển đổi trạng thái (Hoạt động ⇄ Ngừng hoạt động) ngay lập tức.

* **Trả lời câu hỏi hội đồng (Về ảnh đại diện Bộ môn):**
  > *"Thưa thầy cô, tại sao bộ môn có ảnh minh họa trên thẻ Card giao diện nhưng khi thêm mới/sửa lại không có nút tải ảnh lên hay gắn URL ảnh? Lý do là vì đối với danh mục hạ tầng như Bộ môn, giao diện được thiết kế tối giản, tập trung hoàn toàn vào thông số nghiệp vụ cốt lõi (số buổi mỗi khóa). Các hình ảnh hiển thị trên thẻ card là các tài nguyên ảnh mặc định (themed asset presets) được hệ thống seed sẵn theo chuyên mục, giúp giao diện đạt độ thẩm mỹ thể thao đồng nhất theo chuẩn `DESIGN.md` mà không làm phức tạp hóa form nhập liệu của Quản lý."*

* **Lời thoại (Nói) - Dương trình bày:**
  > "Dạ tiếp theo là mục 16 — **Quản lý Danh mục Bộ môn (Subject Management)** tại tab 'Bộ môn' của phân hệ Lớp học (`/schedule?tab=subjects`).
  >
  > Phân hệ này cho phép Quản lý trung tâm cấu hình và quản lý danh mục các môn thể thao giảng dạy tại trung tâm:
  > - **Giao diện thẻ trực quan:** Mỗi bộ môn hiển thị rõ hình ảnh, tên môn, mô tả và đặc biệt là **Số buổi mỗi khóa** (ví dụ: *Fitness 40 buổi/khóa*, *Yoga 8 buổi/khóa*). Số buổi này chính là tham số cốt lõi để Backend đối chiếu và tự động sinh lịch khi Quản lý tạo lớp học mới.
  > - **Thêm mới bộ môn:** Khi bấm nút '+ Thêm mới', một Modal xuất hiện cho phép nhập tên môn, số buổi quy định mỗi khóa và mô tả chi tiết, lưu lại qua API `POST /subjects`.
  > - **Sửa & Ngừng hoạt động:** Quản lý có thể bấm 'Sửa' để cập nhật thông tin bộ môn bất cứ lúc nào, hoặc bấm nút nguồn trên thẻ để **Ngừng hoạt động** (deactivate) những môn không còn giảng dạy, đảm bảo dữ liệu luôn đồng bộ với thực tế vận hành."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/courses/` (hoặc `schedule/`) kết hợp catalog components
  * **Backend (BE):** `core/be/src/modules/subject/subject.routes.js` và `subject.service.js` (Dòng 1 – 50)

---

### 17. Demo Admin Quản lý Phòng tập & Bảo trì (Room Management & Maintenance)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=rooms` (hoặc tab **"Phòng tập"** trong Lớp học và lịch tập)
* **Thao tác trên màn hình:**
  1. Trên màn hình Lớp học và lịch tập, bấm chọn tab ngang **"Phòng tập"** (truy cập quản lý phòng tập).
  2. Màn hình danh mục **Phòng tập** hiển thị dưới dạng các thẻ (Card) trực quan:
     * Mỗi thẻ hiển thị trạng thái (*Hoạt động* / *Ngừng hoạt động*), ảnh bìa minh họa, tên phòng (VD: *Phòng Gym*, *Sàn Cầu Lông*, *Studio Yoga*...), loại phòng (*Đa năng*), sức chứa (*20 người*), kèm 3 nút thao tác: **Bảo trì**, **Sửa**, và nút nguồn **Ngừng hoạt động / Kích hoạt lại**.
  3. **Thao tác Thêm phòng mới:**
     * Bấm nút xanh **"+ Thêm mới"** ở góc trên bên phải.
     * Hộp thoại Modal **"Thêm phòng"** xuất hiện: Nhập *Tên phòng*, chọn *Loại phòng*, *Sức chứa*, *Mô tả* -> Bấm **"Lưu"** (`POST /rooms`).
  4. **Thao tác Sửa phòng:**
     * Bấm nút **"Sửa"** trên thẻ phòng bất kỳ (VD: *Sàn Cầu Lông*) -> Cập nhật thông tin trong Modal -> Bấm **"Lưu"** (`PUT /rooms/:id`).
  5. **Thao tác Bảo trì phòng tập (Maintenance):**
     * Bấm nút **"Bảo trì"** trên thẻ phòng.
     * Hộp thoại Modal **"Bảo trì · Sàn Cầu Lông"** xuất hiện:
       * Chọn *Khoảng bảo trì* (Từ ngày – Đến ngày theo giờ Việt Nam).
       * Nhập *Lý do* bảo trì.
       * Bấm nút **"Xem buổi bị ảnh hưởng"** để kiểm tra các lớp học/buổi học bị xung đột trong thời gian bảo trì.
       * Bấm **"Áp dụng kế hoạch"** -> Hệ thống lập lịch bảo trì và xử lý các buổi học ảnh hưởng.
  6. **Thao tác Ngừng hoạt động / Kích hoạt phòng:**
     * Bấm nút biểu tượng nguồn trên thẻ phòng để chuyển đổi trạng thái (Hoạt động ⇄ Ngừng hoạt động) của phòng tập ngay lập tức.

* **Giải thích sự khác biệt giữa "Bảo trì" và "Ngừng hoạt động":**
  * **Ngừng hoạt động (Deactivation):** Vô hiệu hóa vĩnh viễn hoặc dài hạn phòng tập khỏi hệ thống. Phòng ở trạng thái này sẽ hoàn toàn không thể xếp lịch mới cho bất kỳ lớp nào.
  * **Bảo trì phòng (Maintenance):** Tạm khóa phòng trong một **khoảng thời gian cụ thể (có ngày bắt đầu và kết thúc)** do sự cố kỹ thuật hoặc tu sửa, cho phép hệ thống kiểm tra các buổi học bị ảnh hưởng trong khoảng thời gian đó để đưa ra phương án dời lịch (reschedule) hoặc xử lý, sau thời gian bảo trì phòng sẽ tự động hoạt động trở lại.

* **Trả lời câu hỏi hội đồng (Về ảnh đại diện Phòng tập):**
  > *"Thưa thầy cô, đối với phòng tập cũng tương tự như bộ môn: nhóm em sử dụng bộ tài nguyên ảnh mặc định (themed asset presets) được seed sẵn theo chuyên mục hạ tầng để giao diện đạt độ thẩm mỹ thể thao đồng nhất theo quy chuẩn `DESIGN.md`, trong khi các tính năng tải ảnh tùy chỉnh được tập trung chuyên sâu cho Khóa học (`GymClass`) và Hồ sơ cá nhân ạ."*

* **Lời thoại (Nói) - Dương trình bày:**
  > "Dạ tiếp theo là mục 17 — **Quản lý Phòng tập và Bảo trì (Room Management & Maintenance)** tại tab 'Phòng tập' (`/schedule?tab=rooms`).
  >
  > Trên màn hình này, Quản lý trung tâm quản lý toàn bộ cơ sở vật chất phòng tập của trung tâm:
  > - **Thêm, Sửa & Ngừng hoạt động:** Quản lý có thể thêm phòng mới, chỉnh sửa thông số sức chứa, loại phòng hoặc ngắt hoạt động phòng tập khi không sử dụng.
  > - **Phân biệt Bảo trì khác gì với Ngừng hoạt động:**
  >   - *Ngừng hoạt động* là khóa hẳn phòng khỏi việc xếp lịch mới.
  >   - *Bảo trì* là khóa phòng trong một **khoảng thời gian xác định** (có ngày bắt đầu và kết thúc), hệ thống hỗ trợ tính năng **'Xem buổi bị ảnh hưởng'** để Quản lý nắm bắt ngay các lớp học nào đang bị vướng lịch sửa chữa và đưa ra phương án xử lý kịp thời.
  > - **Giải đáp câu hỏi hội đồng về ảnh bộ môn/phòng tập:** Về câu hỏi tại sao các thẻ card có ảnh minh họa nhưng form thêm/sửa không có chỗ upload ảnh: Nhóm em thiết kế các ảnh này là bộ tài nguyên ảnh chủ đề (themed presets) được hệ thống gán sẵn theo danh mục, giúp giao diện luôn trực quan, chuyên nghiệp theo chuẩn `DESIGN.md` mà không làm rườm rà form thao tác nghiệp vụ của quản lý."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/courses/` kết hợp quản lý phòng và Modal `previewMaintenance` / `createMaintenance`
  * **Backend (BE):** `core/be/src/modules/membership-freeze/` (hàm `previewMaintenance` và `createMaintenance`)

---

### 18. Demo Admin Quản lý Loại phòng & Giải thích Khu tự tập (Room Type Management)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=room-types` (hoặc tab **"Loại phòng"** trong Lớp học và lịch tập)
* **Thao tác trên màn hình:**
  1. Trên màn hình Lớp học và lịch tập, bấm chọn tab ngang **"Loại phòng"** (truy cập quản lý danh mục loại phòng).
  2. Màn hình danh mục **Loại phòng** hiển thị dưới dạng các thẻ (Card) trực quan:
     * Mỗi thẻ hiển thị trạng thái (*Đang hoạt động*), ảnh bìa minh họa, tên loại phòng (VD: *Đa năng*, *S4 Demo · Phòng nhóm*), số phòng thuộc loại này (VD: *6 phòng*), danh sách các *Bộ môn phù hợp* (Yoga, Boxing, Fitness...), nhãn khu tự tập (*Không có khu tự tập* hoặc *Có khu tự tập*), kèm nút **Chỉnh sửa** và trạng thái chuyển đổi.
  3. **Thao tác Thêm loại phòng mới:**
     * Bấm nút xanh **"+ Thêm loại phòng"** ở góc trên bên phải.
     * Hộp thoại Modal **"Thêm loại phòng"** xuất hiện:
       * Nhập *Tên* loại phòng (VD: *Phòng Cardio*).
       * Nhập *Chức năng / trang bị* (Mô tả).
       * Chọn các *Bộ môn dạy được* qua dropdown đa chọn.
       * Bật/tắt công tắc **Khu tự tập** và **Đang hoạt động**.
       * Bấm nút **"Lưu"** -> Hệ thống tạo loại phòng mới thành công (`POST /room-types`).
  4. **Thao tác Sửa loại phòng (Bao gồm bật/tắt Đang hoạt động):**
     * Bấm nút **"Chỉnh sửa"** trên thẻ loại phòng bất kỳ.
     * Hộp thoại Modal **"Sửa loại phòng"** xuất hiện cho phép cập nhật tên, mô tả, bộ môn, bật/tắt công tắc **Khu tự tập** hoặc gạt công tắc **Đang hoạt động** (ngừng hoạt động / kích hoạt lại) -> Bấm **"Lưu"** (`PUT /room-types/:id`).

* **Giải thích khái niệm "Khu tự tập" (Self-Training Area):**
  * **Khu tự tập (`isSelfTrainingArea`):** Là khu vực hoặc loại phòng trong trung tâm (ví dụ: khu tập gym tự do, khu stretching, khu khởi động) dành cho hội viên tự do luyện tập cá nhân mà không cần đăng ký theo khóa học hay lớp học cố định có huấn luyện viên hướng dẫn.

* **Lời thoại (Nói) - Dương trình bày:**
  > "Dạ tiếp theo là mục 18 — **Quản lý Danh mục Loại phòng (Room Type Management)** tại tab 'Loại phòng' (`/schedule?tab=room-types`).
  >
  > Phân hệ này quản lý chức năng và phân loại nhóm phòng tập trong trung tâm:
  > - **Giao diện thẻ danh mục trực quan:** Mỗi loại phòng hiển thị tên, số phòng trực thuộc, các bộ môn được phép giảng dạy, nhãn khu tự tập, kèm nút chỉnh sửa.
  > - **Thêm & Sửa loại phòng (Quản lý trạng thái & Khu tự tập):** Khi bấm '+ Thêm loại phòng' hoặc 'Chỉnh sửa', Quản lý có thể nhập tên, cấu hình các bộ môn dạy được qua dropdown đa chọn, bật/tắt công tắc **Khu tự tập** và gạt công tắc **Đang hoạt động** để ngừng hoạt động hoặc kích hoạt loại phòng. Thao tác lưu thực hiện qua API `POST /room-types` hoặc `PUT /room-types/:id`.
  > - **Giải thích tính năng 'Khu tự tập' (Self-Training Area):** Khu tự tập là khu vực chức năng dành cho hội viên tự do tập luyện cá nhân (như khu thể hình tự do, khu giãn cơ) mà không cần đăng ký lớp học cố định theo buổi. Thuộc tính này giúp hệ thống phân biệt rõ giữa phòng học chuyên đề (Yoga, Boxing) với khu vực tự tập linh hoạt của trung tâm."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/schedule/RoomTypeCatalog.jsx` và `ScheduleCatalogEditor.jsx`
  * **Backend (BE):** `core/be/src/modules/room-type/room-type.routes.js` và `room-type.service.js` (Dòng 1 – 89)

---

### 19. Demo Admin Quản lý Khung giờ hoạt động (Operating Frames Management)
* **Người nói:** Dương
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=frames` (hoặc tab **"Khung giờ"** trong Lớp học và lịch tập)
* **Thao tác trên màn hình:**
  1. Trên màn hình Lớp học và lịch tập, bấm chọn tab ngang cuối cùng **"Khung giờ"** (truy cập quản lý khung giờ hoạt động).
  2. Màn hình **Khung giờ hoạt động** hiển thị:
     * Thống kê tổng số khung giờ (VD: *4 khung giờ*, *4 đang hoạt động*, *0 ngừng hoạt động*).
     * Bảng danh sách các khung giờ chuẩn Giờ Việt Nam: *Tên khung giờ* (Sáng sớm, Sáng, Chiều, Tối), *Thời gian* (VD: `05:00 – 09:00`), *Trạng thái* (*Đang hoạt động*), và nút thao tác **Chỉnh sửa**.
  3. **Thao tác Thêm khung giờ mới:**
     * Bấm nút xanh **"+ Thêm khung giờ"** ở góc trên bên phải.
     * Hộp thoại Modal **"Thêm khung giờ"** xuất hiện:
       * Nhập *Tên* khung giờ (VD: *Đêm*).
       * Chọn *Giờ bắt đầu* và *Giờ kết thúc* (VD: 22:00 – 05:00).
       * Bật/tắt công tắc **Đang hoạt động**.
       * Bấm nút **"Lưu"** -> Hệ thống tạo khung giờ mới thành công.
  4. **Thao tác Sửa khung giờ:**
     * Bấm nút **"Chỉnh sửa"** trên dòng của một khung giờ bất kỳ (VD: *Sáng sớm*).
     * Hộp thoại Modal **"Sửa khung giờ"** xuất hiện cho phép cập nhật lại tên, thời gian bắt đầu/kết thúc hoặc trạng thái -> Bấm **"Lưu"**.

* **Lời thoại (Nói) - Dương trình bày:**
  > "Dạ tiếp theo là mục 19 — **Quản lý Khung giờ hoạt động (Operating Frames Management)** tại tab 'Khung giờ' (`/schedule?tab=frames`).
  >
  > Phân hệ này quản lý các mốc thời gian chuẩn (Giờ Việt Nam) phục vụ cho việc xếp lịch học lớp:
  > - **Danh sách khung giờ & Thống kê:** Giao diện hiển thị bảng danh sách các khung giờ hoạt động tiêu chuẩn của trung tâm như *Sáng sớm (05:00–09:00)*, *Sáng*, *Chiều*, *Tối*, kèm theo thẻ đếm tổng số lượng khung giờ và trạng thái hoạt động.
  > - **Thêm mới khung giờ:** Khi bấm nút '+ Thêm khung giờ', Quản lý có thể định nghĩa một khoảng thời gian học mới bằng cách nhập tên, chọn giờ bắt đầu và giờ kết thúc, sau đó bấm 'Lưu'.
  > - **Sửa khung giờ:** Quản lý có thể bấm nút 'Chỉnh sửa' trên bất kỳ dòng khung giờ nào để điều chỉnh mốc thời gian hoặc trạng thái kích hoạt, đảm bảo mọi buổi học tạo ra trong hệ thống đều nằm trọn trong các khung giờ hoạt động hợp lệ."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/schedule/ScheduleCatalogPanel.jsx` (dùng cấu hình `frames`)
  * **Backend (BE):** `core/be/src/modules/operating-frame/` (routes & service)

---

## 👤 Người 3 - Coach & Training Flow (Khôi)

### 20. Demo Huấn luyện viên xem Dashboard cá nhân (Coach Dashboard Overview)
* **Người nói:** Khôi
* **Địa chỉ Localhost:** `http://localhost:5173/dashboard` (hoặc trang **Tổng quan**)
* **Thao tác trên màn hình:**
  1. Đăng nhập hệ thống bằng tài khoản Huấn luyện viên (VD: *Nguyễn Văn Yoga*).
  2. Màn hình tự động chuyển hướng hoặc bấm chọn **"Tổng quan"** trên sidebar để vào **Dashboard cá nhân của HLV**:
     * **Banner chào mừng:** Hiển thị tên HLV (*Nguyễn Văn Yoga*), ngày hiện tại theo Giờ Việt Nam và thông điệp chào mừng *"Theo dõi lịch dạy, lớp đang phụ trách và tiến độ học viên của bạn"* kèm 2 nút lối tắt (*Lớp học và lịch tập*, *Xem hồ sơ*).
     * **Khối thông tin Lớp đang phụ trách (2 lớp):** Thống kê nhanh số lượng lớp HLV đang đảm nhận.
     * **Thẻ Lịch dạy của bạn & Thông báo:** Tóm tắt số buổi dạy trong tuần và các cảnh báo quan trọng (như *"Khoá đã kết thúc, cần lập tổng kết"*).
     * **Khối Việc cần theo dõi:** Tổng hợp công việc tồn đọng (như bài tập chưa hoàn thành).
     * **Lưới Truy cập nhanh (Quick Shortcuts):** Cung cấp các thẻ điều hướng một chạm đến các phân hệ cốt lõi của HLV (*Lớp học và lịch tập*, *Kế hoạch và tiến độ*, *Đánh giá khóa học*, *Tổng kết khóa học*, *Huấn luyện viên*).

* **Lời thoại (Nói) - Khôi trình bày:**
  > "Dạ tiếp theo, em là Khôi, xin phép được trình bày phần demo dành cho vai trò **Huấn luyện viên (Coach)**. Đầu tiên là phân hệ số 20 — **Dashboard Tổng quan cá nhân** tại đường dẫn `/dashboard`.
  >
  > Ngay khi đăng nhập, HLV được chào đón tại màn hình Tổng quan được thiết kế riêng biệt cho vai trò giảng dạy:
  > - **Banner chào mừng & Thống kê nhanh:** Hiển thị tên HLV, số lượng lớp đang phụ trách (2 lớp) và các nút lối tắt nhanh.
  > - **Lịch dạy & Thông báo:** Tóm tắt số buổi dạy trong tuần và thông báo quan trọng (như nhắc nhở lập tổng kết khóa học vừa kết thúc).
  > - **Việc cần theo dõi & Lưới truy cập nhanh (Quick Shortcuts):** Cung cấp lối tắt một chạm đến toàn bộ các phân hệ quản lý của HLV như Lớp học, Kế hoạch tiến độ, Đánh giá, Tổng kết và Danh bạ huấn luyện viên, giúp HLV nắm bắt công việc trong ngày một cách nhanh chóng và chuyên nghiệp."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/dashboard/DashboardPage.jsx`
  * **Backend (BE):** `core/be/src/modules/report/`

---

### 21. Demo Huấn luyện viên Giao bài tập & Kiểm tra Tiến độ (Coach Training Plans & Progress)
* **Người nói:** Khôi
* **Địa chỉ Localhost:** `http://localhost:5173/training`
* **Thao tác trên màn hình:**
  1. **Bước 1 - Đăng nhập tài khoản HLV & Truy cập Kế hoạch và tiến độ:**
     * Đăng nhập hệ thống bằng tài khoản Huấn luyện viên (VD: *Nguyễn Văn Yoga*).
     * Trên thanh sidebar bên trái, chọn **"Lịch tập"** -> Bấm chọn **"Kế hoạch và tiến độ"** (đường dẫn `http://localhost:5173/training`).
     * Màn hình hiển thị 2 tab chính: `Kế hoạch và bài tập` và `Tiến độ từng buổi`.
  2. **Bước 2 - Giao bài tập / Thông báo cho hội viên hoặc lớp:**
     * Bấm nút xanh **"Giao bài / Thông báo"** ở góc trên bên phải.
     * Hộp thoại Modal **"Giao bài và gửi thông báo"** xuất hiện:
       * Chọn *Loại nội dung* (VD: *Kế hoạch tập luyện*).
       * Chọn *Lớp phụ trách* (Dropdown chọn lớp).
       * Chọn *Người nhận* (Để trống để gửi cho cả lớp hoặc chọn hội viên cụ thể).
       * Nhập *Tiêu đề* và *Nội dung* chi tiết (mục tiêu, bài tập, số hiệp, số lần, thời gian nghỉ).
       * (Tùy chọn) Bấm *+ Thêm bài tập theo ngày*.
       * Bấm nút **"Gửi"** -> Hệ thống phát hành thông báo / kế hoạch tập luyện đến học viên.
  3. **Bước 3 - Kiểm tra tiến độ từng buổi:**
     * Chuyển sang tab **"Tiến độ từng buổi"**.
     * Chọn học viên cần theo dõi từ dropdown (VD: *Dương Hoi vien 2*).
     * Quan sát bảng tổng hợp các buổi học, đánh giá, kết quả thực hiện và nhận xét chi tiết của Huấn luyện viên qua từng buổi.

* **Lời thoại (Nói) - Khôi trình bày:**
  > "Dạ tiếp theo là mục 21 — **Kế hoạch và Tiến độ (Training Plans & Progress)** tại đường dẫn `/training`.
  >
  > Sau khi đăng nhập bằng tài khoản Huấn luyện viên, giao diện cung cấp công cụ chuyên biệt để quản lý đào tạo và tương tác với học viên:
  > - **Giao bài tập & Gửi thông báo:** Khi HLV bấm nút **'Giao bài / Thông báo'**, một Hộp thoại Modal xuất hiện cho phép chọn lớp phụ trách, chọn đối tượng nhận (gửi cho cả lớp hoặc từng hội viên riêng lẻ), nhập tiêu đề và nội dung chi tiết các bài tập, số hiệp, số lần và thời gian nghỉ. HLV cũng có thể thêm các bài tập theo ngày. Khi bấm 'Gửi', hệ thống phát hành thông báo bài tập đến đúng đối tượng hội viên một cách chính xác.
  > - **Theo dõi tiến độ từng buổi:** Tại tab **'Tiến độ từng buổi'**, HLV có thể chọn tên từng hội viên (ví dụ: *Dương Hoi vien 2*) để tra cứu toàn bộ lịch sử tập luyện, trạng thái hoàn thành, kết quả và các nhận xét chuyên môn mà HLV đã chấm qua từng buổi học. Phân hệ này giúp HLV cá nhân hóa lộ trình tập luyện và theo sát sự tiến bộ của từng học viên."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/training/` (hoặc `course-history/`)
  * **Backend (BE):** `core/be/src/modules/training/` (hoặc `assignment` / `progress` service)

---

### 22. Demo Huấn luyện viên xem Đánh giá Khóa học và HLV (Coach Course & Coach Ratings/Reviews)
* **Người nói:** Khôi
* **Địa chỉ Localhost:** `http://localhost:5173/` (phân hệ **Đánh giá khóa học** trong nhóm Lịch tập của HLV)
* **Thao tác trên màn hình:**
  1. Đăng nhập hệ thống với tài khoản Huấn luyện viên (VD: *Nguyễn Văn Yoga*).
  2. Trên thanh sidebar bên trái, chọn nhóm **"Lịch tập"** -> Bấm chọn **"Đánh giá khóa học"**.
  3. Màn hình **Đánh giá khóa học và HLV** hiển thị:
     * Tiêu đề và chú thích nghiệp vụ: *"Nhận xét được ẩn danh để hội viên phản hồi thoải mái."*
     * Danh sách các đánh giá, số sao (rating) và nhận xét từ hội viên gửi đến các lớp học / khóa học do huấn luyện viên đó phụ trách (hoặc hiển thị trạng thái khi chưa có đánh giá).
  4. Quan sát cơ chế **ẩn danh (anonymous feedback)** giúp hội viên tự do đóng góp ý kiến khách quan, giúp HLV nâng cao chất lượng giảng dạy.

* **Lời thoại (Nói) - Khôi trình bày:**
  > "Dạ tiếp theo là mục 22 — **Xem Đánh giá khóa học và HLV (Course & Coach Reviews)** tại phân hệ 'Đánh giá khóa học' dành cho Huấn luyện viên.
  >
  > Sau khi hoàn thành các buổi giảng dạy, HLV có thể truy cập màn hình này để theo dõi các phản hồi, đánh giá chất lượng từ hội viên. 
  > - **Cơ chế phản hồi ẩn danh (Anonymous Feedback):** Hệ thống thiết kế các nhận xét được bảo mật ẩn danh nhằm tạo tâm lý thoải mái, giúp hội viên tự do đưa ra các góp ý và đánh giá số sao một cách khách quan, trung thực nhất.
  > - **Nâng cao chất lượng đào tạo:** Thông qua các đánh giá này, HLV có thể nắm bắt mức độ hài lòng của học viên đối với nội dung khóa học và phương pháp giảng dạy, từ đó kịp thời cải thiện và nâng cao chất lượng các buổi tập tiếp theo."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/course-history/` (hoặc `training/`)
  * **Backend (BE):** `core/be/src/modules/attendance/` hoặc `course-rating/` service

---

### 23. Demo Huấn luyện viên Tổng kết Khóa học & Công bố (Coach Course Summary & Publication)
* **Người nói:** Khôi
* **Địa chỉ Localhost:** `http://localhost:5173/` (phân hệ **Tổng kết khóa học** trong nhóm Lịch tập của HLV)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Truy cập phân hệ Tổng kết khóa học:**
     * Đăng nhập với tài khoản Huấn luyện viên (VD: *Nguyễn Văn Yoga*).
     * Trên thanh sidebar bên trái, chọn nhóm **"Lịch tập"** -> Bấm chọn **"Tổng kết khóa học"**.
     * Chọn một bản tổng kết khóa học đang ở trạng thái bản nháp (VD: *Demo tổng kết Yoga · Phạm Hội Viên 1*).
  2. **Bước 2 - Xem chuyên cần & Nhập kết quả hội viên:**
     * Quan sát thông tin tổng quan: HLV phụ trách, hạn nộp tổng kết, và bảng danh sách học viên với tỷ lệ chuyên cần (VD: *100%*).
     * Bấm sang tab **"Điểm danh"** để kiểm tra chi tiết số buổi *Có mặt*, *Vắng*, *Xin nghỉ* của học viên.
     * Bấm nút **"Nhập kết quả"** trên dòng hội viên.
     * Hộp thoại Modal **"Kết quả · Phạm Hội Viên 1"** xuất hiện:
       * Hệ thống hiển thị gợi ý dựa trên chuyên cần (VD: *Chuyên cần 100% · Gợi ý: Đạt*).
       * Chọn *Kết quả* (Đạt / Không đạt).
       * Đánh giá *Mức tiến bộ* (Hệ thống chấm sao 1-5 sao).
       * Nhập *Nhận xét* chi tiết và *Gợi ý khóa tiếp theo*.
       * Bấm nút **"Lưu nháp"** -> Dữ liệu được lưu trữ.
  3. **Bước 3 - Công bố tổng kết (Tự động gửi email):**
     * Sau khi nhập đủ kết quả cho tất cả học viên trong lớp, thông báo trạng thái chuyển sang *"Đã nhập đủ kết quả và mức tiến bộ cho tất cả học viên"*.
     * Bấm nút xanh **"Công bố tổng kết"** -> Hệ thống xác nhận hoàn tất tổng kết, khóa chỉnh sửa và **tự động gửi email thông báo kết quả khóa học** đến từng hội viên.

* **Lời thoại (Nói) - Khôi trình bày:**
  > "Dạ tiếp theo là mục 23 — **Tổng kết khóa học và Công bố (Course Summary & Publication)** tại phân hệ 'Tổng kết khóa học' của Huấn luyện viên.
  >
  > Khi một khóa học kết thúc, HLV thực hiện tổng kết đánh giá cho từng học viên:
  > - **Kiểm tra chuyên cần:** HLV có thể bấm sang tab **'Điểm danh'** để kiểm tra lại toàn bộ số buổi có mặt, vắng mặt hoặc xin nghỉ của học viên xuyên suốt khóa học.
  > - **Nhập kết quả & Tiến độ:** HLV bấm **'Nhập kết quả'** cho từng học viên. Hệ thống tự động phân tích chuyên cần để đưa ra gợi ý (ví dụ: *Chuyên cần 100% · Gợi ý: Đạt*). HLV chọn kết quả Đạt/Không đạt, chấm mức tiến bộ qua thang điểm 5 sao, nhập nhận xét chi tiết và gợi ý khóa học tiếp theo, sau đó bấm 'Lưu nháp'.
  > - **Công bố tổng kết & Gửi Email tự động:** Khi đã nhập đủ kết quả cho toàn bộ học viên trong lớp, nút **'Công bố tổng kết'** được kích hoạt. Ngay khi HLV bấm công bố, hệ thống ghi nhận kết quả chính thức và **tự động kích hoạt luồng gửi email thông báo kết quả khóa học** đến hộp thư của từng hội viên, đảm bảo sự chuyên nghiệp và minh bạch tuyệt đối."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/course-history/` (hoặc `training/`)
  * **Backend (BE):** `core/be/src/modules/attendance/` và `course-summary.service.js`

---

### 24. Demo Huấn luyện viên xem Lịch dạy & Điểm danh buổi học (Coach Teaching Schedule & Attendance)
* **Người nói:** Khôi
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=teaching` (tab **"Lịch dạy"** trong Lớp học và lịch tập của HLV)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Xem Lịch dạy cá nhân của HLV:**
     * Đăng nhập tài khoản Huấn luyện viên (VD: *Nguyễn Văn Yoga*).
     * Trên thanh sidebar, chọn nhóm **"Lịch tập"** -> Bấm chọn **"Lớp học và lịch tập"**.
     * Giao diện hiển thị tab **"Lịch dạy"** (Teaching Schedule) dành riêng cho HLV, hiển thị thời khóa biểu tuần với các lớp do HLV này trực tiếp phụ trách giảng dạy (VD: *Lớp học Yoga cho người mới bắt đầu* vào Thứ Hai và Thứ Tư lúc 07:00 – 09:00).
  2. **Bước 2 - Mở bảng Điểm danh buổi học & Kiểm tra ràng buộc:**
     * Trên thẻ buổi học trong lịch tuần, bấm nút **"Điểm danh"**.
     * Hộp thoại Modal **"Điểm danh buổi học"** xuất hiện với thông tin chi tiết buổi học (tên lớp, thời gian).
     * **Giải thích ràng buộc nghiệp vụ (Business Rule):** Hộp thông báo hiển thị *"ℹ Có thể điểm danh khi buổi học bắt đầu"*. Ràng buộc này đảm bảo HLV không thể điểm danh quá sớm trước giờ học, phản ánh chính xác tiến độ thực tế trên lớp.
  3. **Bước 3 - Thực hiện Điểm danh học viên:**
     * Bảng danh sách hội viên tham gia lớp hiển thị (VD: *Phạm Hội Viên 1*, *Dương Hoi vien 2*).
     * Sử dụng dropdown trạng thái cho từng hội viên (chọn *Có mặt*, *Vắng mặt*, *Đã xin nghỉ*...).
     * Bấm nút **"Lưu điểm danh"** (hoặc *Kết quả và nhận xét*) -> Hệ thống cập nhật trạng thái chuyên cần vào CSDL.

* **Lời thoại (Nói) - Khôi trình bày:**
  > "Dạ tiếp theo là mục 24 — **Xem lịch dạy và Điểm danh buổi học (Teaching Schedule & Attendance)** tại tab 'Lịch dạy' (`/schedule?tab=teaching`) dành cho Huấn luyện viên.
  >
  > - **Lịch dạy cá nhân:** Khi đăng nhập bằng tài khoản HLV, phân hệ Lớp học hiển thị riêng tab **'Lịch dạy'**, giúp HLV dễ dàng theo dõi thời khóa biểu hàng tuần của chính mình (như lịch dạy Yoga vào các ngày Thứ Hai, Thứ Tư). Trên mỗi thẻ buổi học, HLV có sẵn nút **'Điểm danh'**.
  > - **Ràng buộc nghiệp vụ bắt đầu buổi học:** Khi HLV bấm 'Điểm danh', hệ thống mở Modal điểm danh buổi học. Đặc biệt, hệ thống áp dụng ràng buộc chặt chẽ với thông báo: *"Có thể điểm danh khi buổi học bắt đầu"*. Điều này ngăn chặn việc điểm danh trước thời gian diễn ra lớp học.
  > - **Thao tác chấm chuyên cần:** HLV chỉ cần chọn trạng thái tương ứng cho từng hội viên trong lớp (như *Có mặt*, *Vắng mặt*, *Xin nghỉ*) rồi bấm **'Lưu điểm danh'**, giúp ghi nhận chính xác dữ liệu chuyên cần phục vụ cho việc tính tỷ lệ tổng kết khóa học."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/schedule/SchedulePage.jsx` và `AttendanceDialog.jsx`
  * **Backend (BE):** `core/be/src/modules/attendance/attendance.service.js`

---

### 25. Demo Huấn luyện viên xem & sửa Hồ sơ cá nhân & Hồ sơ HLV (Coach Personal & Coach Profile)
* **Người nói:** Khôi
* **Địa chỉ Localhost:** `http://localhost:5173/profile` (chọn *"Tài khoản cá nhân"* từ menu góc phải trên cùng)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Truy cập Hồ sơ cá nhân:**
     * Đăng nhập tài khoản Huấn luyện viên (VD: *Nguyễn Văn Yoga*).
     * Bấm vào menu thả xuống ở góc trên bên phải (avatar người dùng) và chọn **"Tài khoản cá nhân"** (đường dẫn `/profile`).
     * Màn hình chia làm 2 tab ngang chính: **Tài khoản** và **Hồ sơ huấn luyện viên**.
  2. **Bước 2 - Xem và Sửa thông tin tài khoản cá nhân (Tab "Tài khoản"):**
     * **Khối thông tin bên trái:** Hiển thị ảnh đại diện (Avatar), tên (*Nguyễn Văn Yoga*), huy hiệu vai trò (*Huấn luyện viên*), trạng thái (*Hoạt động*), email, số điện thoại và số khóa học đã đăng ký.
     * **Khối chỉnh sửa bên bên phải ("Thông tin cá nhân"):** Cho phép chỉnh sửa trực tiếp các trường *Họ và tên*, *Số điện thoại*, *Email*.
     * Bấm nút **"Lưu thay đổi"** -> Hệ thống cập nhật thông tin tài khoản cá nhân thành công.
     * Ngoài ra, có nút **"Đổi mật khẩu"** ở góc trên bên phải để thực hiện đổi mật khẩu bảo mật khi cần.
  3. **Bước 3 - Xem và Sửa Hồ sơ huấn luyện viên (Tab "Hồ sơ huấn luyện viên"):**
     * Bấm chuyển sang tab thứ hai **"Hồ sơ huấn luyện viên"**.
     * Xem và quản lý các thông tin chuyên môn dành riêng cho HLV như tiểu sử, chứng chỉ đào tạo, bộ môn chuyên trách và ảnh bìa (cover photo).

* **Lời thoại (Nói) - Khôi trình bày:**
  > "Dạ tiếp theo là mục 25 — **Xem và sửa Hồ sơ cá nhân & Hồ sơ Huấn luyện viên (Personal & Coach Profile)** tại đường dẫn `/profile`.
  >
  > - **Quản lý Tài khoản cá nhân (Tab 'Tài khoản'):** Khi HLV bấm vào menu góc trên bên phải và chọn 'Tài khoản cá nhân', giao diện hiển thị toàn bộ thông tin định danh của người dùng. HLV có thể dễ dàng cập nhật lại *Họ và tên*, *Số điện thoại* hoặc *Email*, sau đó bấm **'Lưu thay đổi'**. Hệ thống cũng hỗ trợ tính năng **'Đổi mật khẩu'** bảo mật ngay tại góc trên.
  > - **Quản lý Hồ sơ chuyên môn (Tab 'Hồ sơ huấn luyện viên'):** Khi chuyển sang tab thứ hai, HLV có thể quản lý các thông tin chuyên môn đặc thù của nghề nghiệp huấn luyện viên như chứng chỉ, bộ môn phụ trách và tiểu sử giảng dạy, đảm bảo thông tin cá nhân luôn chính xác và minh bạch đối với trung tâm và học viên."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/profile/` (hoặc `user/ProfilePage.jsx`)
  * **Backend (BE):** `core/be/src/modules/profile/` hoặc `user/` service

---

## 👤 Người 4 - Member Flow (Kiệt)

### 26. Demo Hội viên xem Dashboard tổng quan (Member Dashboard Overview)
* **Người nói:** Kiệt
* **Địa chỉ Localhost:** `http://localhost:5173/dashboard` (hoặc trang **Tổng quan** với tài khoản hội viên)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Đăng nhập tài khoản Hội viên:**
     * Đăng nhập hệ thống bằng tài khoản Hội viên (VD: *Phạm Hội Viên 1*).
  2. **Bước 2 - Trải nghiệm Dashboard Tổng quan của Hội viên:**
     * **Banner chào mừng:** Hiển thị lời chào *"Chào mừng trở lại, Phạm Hội Viên 1"* kèm ngày giờ hệ thống và 2 nút lối tắt (*Lớp học và lịch tập*, *Xem hồ sơ*).
     * **Các thẻ chỉ số tổng quan (Top Stat Cards):**
       * *Khóa đã đăng ký* (4 khóa), *Lớp đang mở* (9 lớp), *Buổi còn lại tuần này* (1 buổi), *Thông báo chưa đọc* (2 thông báo).
     * **Khối Lịch tập của bạn & Thông báo:**
       * Hiển thị lịch tập sắp diễn ra (VD: buổi tổng kết vào 14:00 ngày 19/12 tại Studio Yoga).
       * Tóm tắt danh sách thông báo mới (kết quả khóa học, bài tập yoga tại nhà).
     * **Khối Việc cần theo dõi & Lưới Truy cập nhanh (Quick Shortcuts):**
       * Theo dõi bài tập và kế hoạch chưa hoàn thành.
       * Các thẻ truy cập nhanh một chạm đến các phân hệ của hội viên (*Lớp học và lịch tập*, *Kế hoạch và tiến độ*, *Gói thành viên*, *Hóa đơn*, *Huấn luyện viên*, *Điểm danh & nhận xét*).

* **Lời thoại (Nói) - Kiệt trình bày:**
  > "Xin kính chào thầy cô và các bạn, em là Kiệt, xin phép tiếp nối phần demo với vai trò **Hội viên (Member)**. Đầu tiên là mục 26 — **Dashboard Tổng quan của Hội viên** tại đường dẫn `/dashboard`.
  >
  > Khi đăng nhập bằng tài khoản hội viên (như *Phạm Hội Viên 1*), hệ thống cung cấp một giao diện dashboard cá nhân hóa:
  > - **Thẻ chỉ số tổng quan (Stat Cards):** Giúp hội viên nắm bắt ngay số khóa đã đăng ký, số lớp đang mở, số buổi tập còn lại trong tuần và số thông báo chưa đọc.
  > - **Lịch tập & Thông báo cá nhân:** Tóm tắt lịch học sắp tới cùng các thông báo mới nhất như kết quả khóa học hoặc bài tập về nhà do HLV giao.
  > - **Truy cập nhanh (Quick Shortcuts):** Cung cấp các lối tắt trực quan đến toàn bộ các tính năng dành cho hội viên như tra cứu lịch học, xem gói thành viên, hóa đơn, danh bạ huấn luyện viên và lịch sử điểm danh."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/dashboard/DashboardPage.jsx`
  * **Backend (BE):** `core/be/src/modules/report/`

---

### 27. Demo Hội viên xem Bài tập và Tiến độ từng buổi (Member Training Plans & Session Progress)
* **Người nói:** Kiệt
* **Địa chỉ Localhost:** `http://localhost:5173/` (phân hệ **Kế hoạch và tiến độ** trong nhóm Lịch tập của hội viên)
* **Thao tác trên màn hình:**
  1. Đăng nhập hệ thống với tài khoản Hội viên (VD: *Phạm Hội Viên 1*).
  2. Trên thanh sidebar bên trái, chọn nhóm **"Lịch tập"** -> Bấm chọn **"Kế hoạch và tiến độ"**.
  3. Màn hình **Kế hoạch và tiến độ** hiển thị với chú thích: *"Xem hướng dẫn của HLV và cập nhật bài tập đã hoàn thành."*
  4. **Khám phá 2 tab chính:**
     * **Tab "Kế hoạch và bài tập":** Hội viên theo dõi các hướng dẫn, giáo án tập luyện và bài tập về nhà do Huấn luyện viên giao trực tiếp. Hội viên có thể đánh dấu cập nhật các bài tập đã hoàn thành.
     * **Tab "Tiến độ từng buổi":** Hội viên theo dõi chi tiết kết quả luyện tập, mức độ đánh giá và các nhận xét chuyên môn của HLV qua từng buổi học xuyên suốt khóa học.

* **Lời thoại (Nói) - Kiệt trình bày:**
  > "Dạ tiếp theo là mục 27 — **Xem Bài tập và Tiến độ từng buổi (Member Training Plans & Session Progress)** tại phân hệ 'Kế hoạch và tiến độ' của Hội viên.
  >
  > Ở phân hệ này, hội viên có thể chủ động theo dõi và quản lý lộ trình tập luyện của bản thân:
  > - **Tab 'Kế hoạch và bài tập':** Hội viên xem các giáo án, kế hoạch tập luyện và bài tập về nhà do Huấn luyện viên giao phó. Sau khi luyện tập, hội viên có thể trực tiếp cập nhật trạng thái bài tập đã hoàn thành.
  > - **Tab 'Tiến độ từng buổi':** Cung cấp cho hội viên góc nhìn chi tiết về kết quả qua từng buổi học, các đánh giá chuyên cần, cũng như những nhận xét, góp ý quý báu từ HLV để cải thiện thể lực và kỹ năng trong các buổi tập tiếp theo."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/training/` (hoặc `course-history/`)
  * **Backend (BE):** `core/be/src/modules/training/` hoặc `progress` service

---

### 28. Demo Hội viên Đăng ký khóa học, Giữ chỗ & Hủy đăng ký (Member Course Registration, Seat Holding & Cancellation)
* **Người nói:** Kiệt
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=open` (phân hệ **Lớp học và lịch tập** của hội viên)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Xem danh sách lớp & Chi tiết khóa học:**
     * Đăng nhập với tài khoản Hội viên (VD: *Phạm Hội Viên 1*).
     * Truy cập mục **"Lớp học và lịch tập"** -> tab **"Lớp đang mở"**.
     * Xem các thẻ lớp học đang nhận đăng ký (hiển thị rõ thời gian, phòng tập, HLV, học phí, sĩ số còn lại). Bấm nút **"Chi tiết"** để xem lịch từng buổi.
  2. **Bước 2 - Đăng ký khóa học & Nghiệp vụ Giữ chỗ (Seat Holding):**
     * Bấm nút **"Đăng ký khóa học"** trên một lớp có phí (VD: *Gym & Thể hình chuyên sâu* - 900.000 đ).
     * **Giải thích nghiệp vụ Giữ chỗ (Seat Holding):** Khi hội viên bấm đăng ký, hệ thống thực hiện cơ chế giữ chỗ tạm thời (tentative hold) trong khoảng thời gian quy định (VD: 15-30 phút). Nếu hội viên chưa thanh toán, hệ thống tự động giải phóng chỗ để nhường cho người khác, chống chiếm chỗ ảo.
     * Ngay khi bấm đăng ký khóa học có phí, hệ thống tự động tạo đơn hàng/hóa đơn và **chuyển hướng hội viên sang trang Chi tiết Hóa đơn** — chuẩn bị sẵn sàng cho bước thanh toán chuyển khoản VietQR SePay ở mục tiếp theo.
  3. **Bước 3 - Hủy đăng ký khóa học:**
     * Đối với các lớp đã đăng ký (VD: *Lớp học Yoga*), hội viên có thể bấm nút **"Hủy đăng ký"** nếu muốn rút lui trước thời hạn quy định của trung tâm.

* **Lời thoại (Nói) - Kiệt trình bày:**
  > "Dạ tiếp theo là mục 28 — **Đăng ký khóa học, Giữ chỗ và Hủy đăng ký (Course Registration, Seat Holding & Cancellation)** tại phân hệ Lớp học của Hội viên (`/schedule?tab=open`).
  >
  > - **Xem lớp & Đăng ký khóa học:** Hội viên có thể duyệt qua danh sách các lớp đang mở, xem học phí, sĩ số còn lại và lịch học chi tiết. Khi hội viên bấm **'Đăng ký khóa học'** đối với lớp có phí (ví dụ khóa 900.000 đ), hệ thống sẽ chuyển hướng ngay đến trang chi tiết Hóa đơn để sẵn sàng thanh toán.
  > - **Giải thích nghiệp vụ Giữ chỗ (Seat Holding):** Khi hội viên thao tác đăng ký, hệ thống áp dụng cơ chế giữ chỗ tạm thời trong một khoảng thời gian nhất định. Nếu hội viên không hoàn tất thanh toán, hệ thống sẽ tự động giải phóng chỗ ngồi, tránh tình trạng chiếm chỗ ảo và đảm bảo công bằng cho các hội viên khác.
  > - **Hủy đăng ký (Cancellation):** Đối với những lớp đã đăng ký nhưng có việc bận, hội viên có thể dễ dàng thao tác bấm **'Hủy đăng ký'** ngay trên thẻ lớp học để rút lui theo đúng quy định của trung tâm."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/schedule/` và `InvoiceDetailPage.jsx`
  * **Backend (BE):** `core/be/src/modules/class/class-enrollment.service.js` và `invoice.service.js`

---

### 29. Demo Thanh toán SePay, Hóa đơn & Xác nhận chuyển khoản (SePay Payment, Invoice & Manual Transfer Confirmation)
* **Người nói:** Kiệt
* **Địa chỉ Localhost:** `http://localhost:5173/payments/invoices` (Phân hệ **Hóa đơn** trong nhóm Tài chính của hội viên)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Xem danh sách hóa đơn & Chi tiết hóa đơn SePay:**
     * Truy cập mục **"Tài chính"** -> **"Hóa đơn"** để xem lịch sử hóa đơn của hội viên.
     * Bấm vào chi tiết hóa đơn vừa tạo (VD: `INV000114` trị giá 1.600.000 đ cho *Khóa học Fitness nâng cao*).
     * Màn hình hiển thị trạng thái hóa đơn là *Chờ thanh toán*, trạng thái đăng ký là *Giữ chỗ, chờ thanh toán* kèm hạn giữ chỗ.
  2. **Bước 2 - Quét mã QR SePay & Giải thích nút "Tôi đã chuyển khoản":**
     * Giới thiệu tính năng tích hợp thanh toán tự động qua cổng VietQR SePay (hiển thị mã QR, số tài khoản và cú pháp chuyển khoản chính xác).
     * Bấm vào nút **"Tôi đã chuyển khoản"**.
     * Hộp thoại Modal **"Báo đã chuyển khoản"** xuất hiện cho phép hội viên chủ động khai báo thông tin giao dịch thủ công (Thời điểm chuyển, Số tiền, Ngân hàng chuyển, Mã giao dịch, Ghi chú) khi cần xác nhận ngay với hệ thống/lễ tân. Bấm **"Gửi thông tin"** để hoàn tất xác nhận, chuyển hóa đơn sang trạng thái *Đã thanh toán* và xác nhận đăng ký lớp học chính thức.

* **Lời thoại (Nói) - Kiệt trình bày:**
  > "Dạ tiếp theo là mục 29 — **Thanh toán SePay, Hóa đơn và Xác nhận chuyển khoản** tại phân hệ Tài chính (`/payments/invoices`).
  >
  > - **Tạo hóa đơn & Lịch sử giao dịch:** Khi hội viên đặt mua khóa học, hệ thống tự động phát hành hóa đơn (ví dụ `INV000114`) kèm theo mã VietQR tích hợp cổng SePay chuẩn ngân hàng (hiển thị số tiền 1.600.000 đ, nội dung chuyển khoản tự động). Hội viên có thể tra cứu toàn bộ lịch sử hóa đơn bất cứ lúc nào.
  > - **Giải thích tính năng 'Tôi đã chuyển khoản' (Manual Transfer Confirmation):** Ngoài cơ chế nhận webhook tự động từ SePay, trong trường hợp hội viên đã thực hiện chuyển khoản nhưng muốn báo nhanh cho hệ thống hoặc trong các buổi demo, hội viên có thể bấm nút **'Tôi đã chuyển khoản'**, điền các thông tin xác thực giao dịch (như thời gian chuyển, số tiền, ngân hàng, mã giao dịch) rồi bấm **'Gửi thông tin'**. Thao tác này giúp gửi thông báo xác nhận đến hệ thống/lễ tân để cập nhật hóa đơn sang trạng thái *Đã thanh toán* và xác nhận giữ chỗ thành công."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/payments/InvoiceDetailPage.jsx`
  * **Backend (BE):** `core/be/src/modules/payment/` (sepay webhook & invoice service)

---

### 30. Demo Quản lý & Đăng ký Gói thành viên / Gói tập (Membership Plans Management & Purchase)
* **Người nói:** Kiệt
* **Địa chỉ Localhost:** `http://localhost:5173/membership-plans` (phân hệ **Gói thành viên** trong nhóm Tài chính)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Truy cập phân hệ Gói thành viên:**
     * Đăng nhập với tài khoản Quản lý hoặc Hội viên.
     * Trên thanh sidebar bên trái, chọn nhóm **"Tài chính"** -> Bấm chọn **"Gói thành viên"** (đường dẫn `http://localhost:5173/membership-plans`).
  2. **Bước 2 - Xem danh sách gói tập & Quyền lợi:**
     * Màn hình **Gói thành viên** hiển thị danh sách các gói tập gym định kỳ (bán theo tháng, thời hạn, quyền lợi và giá tiền của từng gói).
  3. **Bước 3 - Tạo mới hoặc Sửa gói tập (Dành cho Admin / Quản lý):**
     * Với tài khoản Quản lý, bấm nút **"+ Tạo gói tập"** (hoặc Sửa gói) để thiết lập tên gói, thời hạn (số tháng/ngày), giá tiền và các đặc quyền sử dụng phòng tập gym, sau đó bấm lưu.

* **Lời thoại (Nói):**
  > "Dạ tiếp theo là mục 30 — **Quản lý và Đăng ký Gói thành viên / Gói tập (Membership Plans)** tại đường dẫn `/membership-plans`.
  >
  > Bên cạnh việc đăng ký các khóa học chuyên đề theo buổi, hệ thống SCMS còn hỗ trợ phân hệ **Gói thành viên** dành cho các dịch vụ tập gym định kỳ bán theo tháng:
  > - **Danh sách gói tập & Quyền lợi:** Hội viên và quản lý có thể theo dõi danh sách các gói thành viên hiện hành (như gói tháng, gói năm), nắm bắt rõ thời hạn, quyền lợi tập luyện và mức phí tương ứng.
  > - **Quản lý & Tạo gói tập:** Với tài khoản Quản lý trung tâm, hệ thống cung cấp giao diện quản trị cho phép tạo mới, cấu hình thời gian và giá cước cho từng gói tập một cách linh hoạt, đáp ứng toàn diện mô hình vận hành của một trung tâm thể thao đa dịch vụ."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/operations/PlansPage.jsx` & `PlanEditor.jsx`
  * **Backend (BE):** `core/be/src/modules/membership-plan/`

---

### 31. Demo Hội viên xem Lịch tập cá nhân & Trạng thái điểm danh (Member Personal Schedule & Attendance Status)
* **Người nói:** Kiệt
* **Địa chỉ Localhost:** `http://localhost:5173/schedule?tab=own` (tab **"Lịch tập của tôi"** trong Lớp học và lịch tập của hội viên)
* **Thao tác trên màn hình:**
  1. Đăng nhập hệ thống với tài khoản Hội viên (VD: *Phạm Hội Viên 1*).
  2. Trên thanh sidebar bên trái, chọn nhóm **"Lịch tập"** -> Bấm chọn **"Lớp học và lịch tập"** -> Chuyển sang tab **"Lịch tập của tôi"** (đường dẫn `http://localhost:5173/schedule?tab=own`).
  3. Giao diện thời khóa biểu cá nhân của hội viên hiển thị trong tuần (VD: *Tuần 14/12 – 20/12/2026*):
     * Các thẻ buổi học mà hội viên đã đăng ký tham gia (như *Demo tổng kết Yoga*, *Demo điểm danh*...).
     * Trên mỗi thẻ buổi học, hệ thống hiển thị rõ ràng thông tin thời gian, phòng tập, HLV phụ trách, nút **"Chi tiết lớp"**, nút **"Báo nghỉ"** (nếu muốn xin nghỉ buổi học), và đặc biệt là **Trạng thái điểm danh chuyên cần** real-time (như nhãn màu xanh **"Có mặt"**, **"Đã hoàn thành"** hoặc **"Đã đăng ký"**).

* **Lời thoại (Nói) - Kiệt trình bày:**
  > "Dạ tiếp theo là mục 31 — **Xem Lịch tập cá nhân và Trạng thái điểm danh (Personal Schedule & Attendance Status)** tại tab 'Lịch tập của tôi' (`/schedule?tab=own`) của Hội viên.
  >
  > - **Lịch tập cá nhân:** Khi hội viên bấm vào phân hệ Lớp học và chọn tab 'Lịch tập của tôi', hệ thống trích xuất thời khóa biểu học tập riêng biệt của chính hội viên đó theo từng tuần (theo chuẩn Giờ Việt Nam).
  > - **Theo dõi trạng thái điểm danh & Báo nghỉ:** Trên mỗi thẻ buổi học (như lớp Yoga hay lớp tổng kết), hội viên có thể theo dõi trực quan trạng thái chuyên cần thực tế do HLV chấm điểm (ví dụ nhãn **'Có mặt'**, **'Đã hoàn thành'** hay **'Đã đăng ký'**). Đồng thời, hội viên cũng có thể chủ động bấm nút **'Báo nghỉ'** để xin phép vắng mặt trước khi buổi học diễn ra, giúp hệ thống và HLV nắm bắt sĩ số kịp thời."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/schedule/SchedulePage.jsx` và `ScheduleCalendar.jsx`
  * **Backend (BE):** `core/be/src/modules/schedule/` hoặc `attendance` service

---

### 32. Demo Hội viên xem Điểm danh, Nhận xét Khóa học & Lịch sử điểm danh (Member Attendance, Feedback & History)
* **Người nói:** Kiệt
* **Địa chỉ Localhost:** `http://localhost:5173/attendance` (phân hệ **Điểm danh & nhận xét** trong nhóm Lịch tập của hội viên)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Xem danh sách khóa học của hội viên:**
     * Đăng nhập với tài khoản Hội viên (VD: *Phạm Hội Viên 1*).
     * Trên thanh sidebar bên trái, chọn nhóm **"Lịch tập"** -> Bấm chọn **"Điểm danh & nhận xét"** (đường dẫn `http://localhost:5173/attendance`).
     * Màn hình hiển thị danh sách *"Khóa học của tôi"* (4 khóa học đang tham gia). Bấm vào nút **"Xem các buổi học"** trên một khóa bất kỳ.
  2. **Bước 2 - Xem chi tiết từng buổi học, chuyên cần & nhận xét của HLV:**
     * Giao diện chi tiết từng buổi học của khóa học hiện ra (từ Buổi 1 đến Buổi N) kèm thời gian cụ thể.
     * Hội viên theo dõi được trạng thái chuyên cần qua từng buổi (*Chưa đến giờ học*, *Có mặt*, *Vắng mặt*...), điểm số đánh giá và các nhận xét chuyên môn trực tiếp từ Huấn luyện viên.
  3. **Bước 3 - Tra cứu Tổng hợp Lịch sử điểm danh:**
     * Bấm vào nút **"Lịch sử điểm danh"** ở góc trên bên phải màn hình.
     * Giao diện tổng hợp toàn bộ lịch sử các buổi tập đã diễn ra của hội viên hiển thị dạng bảng (tên khóa học, thời gian buổi học, trạng thái chuyên cần *Có mặt* / *Xin nghỉ*, và người ghi nhận). Hỗ trợ bộ lọc theo khoảng thời gian và trạng thái chuyên cần cực kỳ thuận tiện.

* **Lời thoại (Nói) - Kiệt trình bày:**
  > "Dạ tiếp theo là mục 32 — **Xem Điểm danh, Nhận xét khóa học và Lịch sử điểm danh (Member Attendance, Feedback & History)** tại phân hệ 'Điểm danh & nhận xét' (`/attendance`) của Hội viên.
  >
  > - **Danh sách khóa học & Chi tiết buổi học:** Hội viên có thể xem toàn bộ các khóa học mình đã đăng ký. Khi bấm 'Xem các buổi học', hệ thống liệt kê chi tiết từng buổi từ Buổi 1 đến buổi cuối cùng, hiển thị rõ ràng trạng thái chuyên cần (như *Có mặt*, *Chưa đến giờ học*), điểm đánh giá và các nhận xét chuyên môn từ Huấn luyện viên.
  > - **Tra cứu Lịch sử điểm danh toàn cục:** Bằng cách bấm vào nút **'Lịch sử điểm danh'** ở góc trên, hội viên có thể truy xuất bảng tổng hợp toàn bộ lịch sử điểm danh xuyên suốt mọi khóa học, kết hợp bộ lọc theo khoảng thời gian hoặc trạng thái chuyên cần. Tính năng này giúp hội viên nắm bắt hoàn toàn quá trình rèn luyện và chuyên cần của bản thân một cách minh bạch."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/course-history/CourseAttendancePage.jsx` và `AttendanceHistoryPage.jsx`
  * **Backend (BE):** `core/be/src/modules/attendance/attendance.service.js`

---

## 👤 Người 5 - Receptionist Flow (Đăng Bảo)

### 33. Demo Lễ tân xem danh sách Hóa đơn & Chi tiết Hóa đơn (Receptionist Invoice Management)
* **Người nói:** Đăng Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/payments` (Phân hệ **Hóa đơn** trong nhóm Tài chính của Lễ tân)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Đăng nhập tài khoản Lễ tân:**
     * Đăng nhập hệ thống với tài khoản Lễ tân (VD: *Trần Thị Lễ Tân*).
     * Trên thanh sidebar bên trái, chọn nhóm **"Tài chính"** -> Bấm chọn **"Hóa đơn"** (đường dẫn `http://localhost:5173/payments`).
  2. **Bước 2 - Tra cứu danh sách Hóa đơn:**
     * Màn hình quản lý hóa đơn của trung tâm hiển thị với chú thích: *"Tra cứu hóa đơn và ghi nhận thanh toán tại quầy."*
     * Sử dụng thanh công cụ: Nút **"Làm mới"**, ô tìm kiếm theo mã hóa đơn hoặc tên hội viên, và bộ lọc trạng thái (*Tất cả trạng thái*, *Đã thanh toán*, *Chờ thanh toán*...).
     * Bảng danh sách hiển thị đầy đủ thông tin hội viên, mã hóa đơn (VD: `INV000114`), giao dịch khóa học, tổng tiền, trạng thái và ngày tạo.
  3. **Bước 3 - Xem Chi tiết Hóa đơn:**
     * Bấm vào nút **"Chi tiết"** trên một hóa đơn bất kỳ trong bảng.
     * Giao diện chuyển sang trang chi tiết hóa đơn, cho phép Lễ tân kiểm tra thông tin người nộp, kênh thanh toán, lịch sử giao dịch và đối soát tài chính ngay tại quầy.

* **Lời thoại (Nói) - Đăng Bảo trình bày:**
  > "Xin kính chào thầy cô và các bạn, em là Đăng Bảo, xin phép được trình bày phần demo cho vai trò **Lễ tân (Receptionist)**. Đầu tiên là mục 33 — **Quản lý Hóa đơn tại quầy** tại đường dẫn `/payments`.
  >
  > Sau khi đăng nhập bằng tài khoản Lễ tân (như *Trần Thị Lễ Tân*), nhân viên lễ tân có thể quản lý toàn bộ các giao dịch tài chính phát sinh trong trung tâm:
  > - **Tra cứu & Lọc hóa đơn:** Màn hình cung cấp công cụ tìm kiếm nhanh theo mã hóa đơn hoặc tên hội viên, kết hợp bộ lọc trạng thái (*Chờ thanh toán*, *Đã thanh toán*), giúp lễ tân nhanh chóng nắm bắt tình trạng tài chính của học viên đến giao dịch trực tiếp.
  > - **Xem chi tiết hóa đơn:** Khi bấm nút **'Chi tiết'** trên mỗi dòng hóa đơn, lễ tân xem được trọn vẹn thông tin giao dịch, khóa học liên quan, lịch sử thanh toán và mã tham chiếu, hỗ trợ tối đa cho công tác đối soát thu ngân tại quầy."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/payments/InvoiceListPage.jsx` & `InvoiceDetailPage.jsx`
  * **Backend (BE):** `core/be/src/modules/payment/invoice.service.js`

---

### 34. Demo Lễ tân Hỗ trợ hội viên, Tạo yêu cầu & Xem chi tiết xử lý (Receptionist Support Requests & Assisted Handling)
* **Người nói:** Đăng Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/` (phân hệ **Hỗ trợ hội viên** trong nhóm Học viên của Lễ tân)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Truy cập phân hệ Hỗ trợ hội viên:**
     * Đăng nhập tài khoản Lễ tân (VD: *Trần Thị Lễ Tân*).
     * Trên thanh sidebar bên trái, chọn nhóm **"Học viên"** -> Bấm chọn **"Hỗ trợ hội viên"** (đường dẫn quản lý yêu cầu hỗ trợ).
  2. **Bước 2 - Tạo yêu cầu hỗ trợ mới (Assisted Request Creation):**
     * Màn hình hiển thị danh sách các yêu cầu hỗ trợ của hội viên với chú thích: *"Theo dõi yêu cầu từ khi tiếp nhận đến lúc xử lý xong."*
     * Bấm nút xanh **"+ Tạo yêu cầu"** ở góc trên bên phải.
     * Hộp thoại Modal **"Tạo yêu cầu hỗ trợ"** xuất hiện:
       * Tìm và chọn hội viên cần hỗ trợ (VD: *Trần Hà Linh*).
       * Chọn *Phân loại* yêu cầu (như *Gói tập*, *Thanh toán*, *Lịch học*...).
       * Nhập *Tiêu đề* và *Nội dung và ghi chú xử lý* chi tiết.
       * Bấm nút **"Lưu"** -> Hệ thống tạo yêu cầu hỗ trợ mới thành công.
  3. **Bước 3 - Xem chi tiết & Xử lý yêu cầu:**
     * Bấm vào nút **"Chi tiết"** trên bất kỳ dòng yêu cầu nào trong bảng (như `YC3`, `YC2`, `YC1`).
     * Kiểm tra toàn bộ nội dung yêu cầu, tiến độ xử lý và cập nhật trạng thái (*Mới*, *Đang xử lý*, *Đã xử lý*) ngay khi hoàn tất hỗ trợ hội viên.

* **Lời thoại (Nói) - Đăng Bảo trình bày:**
  > "Dạ tiếp theo là mục 34 — **Hỗ trợ hội viên, Tạo và Xử lý yêu cầu (Support Requests & Assisted Handling)** tại phân hệ 'Hỗ trợ hội viên' của Lễ tân.
  >
  > - **Danh sách & Theo dõi yêu cầu:** Phân hệ này giúp nhân viên lễ tân tiếp nhận và quản lý các yêu cầu, thắc mắc hoặc khiếu nại của hội viên từ khi tiếp nhận cho đến khi giải quyết xong. Giao diện hiển thị rõ mã yêu cầu (YC1, YC2...), tên hội viên, phân loại (*Gói tập*, *Thanh toán*, *Lịch học*) và trạng thái hiện tại (*Mới*, *Đang xử lý*, *Đã xử lý*).
  > - **Tạo yêu cầu hỗ trợ tại quầy:** Khi hội viên đến trực tiếp quầy để nhờ hỗ trợ, lễ tân có thể bấm nút **'+ Tạo yêu cầu'**, liên kết với tài khoản hội viên tương ứng, chọn phân loại, nhập tiêu đề và ghi chú chi tiết quá trình xử lý, sau đó bấm 'Lưu'.
  > - **Xem chi tiết & Cập nhật trạng thái:** Lễ tân có thể bấm nút **'Chi tiết'** trên mỗi yêu cầu để xem lại nội dung và cập nhật tiến độ xử lý, đảm bảo mọi thắc mắc của hội viên đều được giải quyết minh bạch, chuyên nghiệp."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/support/` (hoặc `operations/SupportPage.jsx`)
  * **Backend (BE):** `core/be/src/modules/support/` hoặc `support-requests.service.js`

---

### 35. Demo Lễ tân Quản lý hội viên, Xem/Sửa hồ sơ & Đăng ký hộ khóa học (Receptionist Member Management, Profile & Assisted Enrollment)
* **Người nói:** Đăng Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/members` (phân hệ **Quản lý hội viên** trong nhóm Học viên của Lễ tân)
* **Thao tác trên màn hình:**
  1. **Bước 1 - Truy cập Quản lý hội viên:**
     * Đăng nhập tài khoản Lễ tân (VD: *Trần Thị Lễ Tân*).
     * Trên thanh sidebar bên trái, chọn nhóm **"Học viên"** -> Bấm chọn **"Quản lý hội viên"** (đường dẫn `http://localhost:5173/members`).
  2. **Bước 2 - Xem danh sách hội viên & Tra cứu:**
     * Màn hình **Quản lý hội viên** hiển thị tổng số lượng hồ sơ (VD: *25 hồ sơ*) cùng ô tìm kiếm nhanh theo tên, SĐT hoặc email.
     * Bảng danh sách liệt kê thông tin hội viên, thông tin liên hệ, khóa học gần nhất và tổng số khóa đã đăng ký.
  3. **Bước 3 - Xem & Sửa hồ sơ hội viên:**
     * Bấm vào nút **"Xem / sửa"** trên dòng của một hội viên bất kỳ (VD: *Dương Hoi vien 2*).
     * Khung drawer chi tiết xuất hiện với 2 tab: *Thông tin cơ bản* và *Đăng ký khóa học* (hiển thị danh sách các lớp hội viên đang tham gia). Bấm **"Sửa hồ sơ"** để chỉnh sửa thông tin khi cần.
  4. **Bước 4 - Đăng ký hộ khóa học cho hội viên:**
     * Bấm vào nút **"Đăng ký khóa học"** trên bảng danh sách hội viên.
     * Hộp thoại Modal **"Đăng ký khóa học"** hiển thị danh sách các lớp đang mở (Yoga, Fitness nâng cao...). Lễ tân chọn lớp phù hợp và bấm nút **"Đăng ký hộ"** để đăng ký khóa học ngay tại quầy cho hội viên.

* **Lời thoại (Nói) - Đăng Bảo trình bày:**
  > "Dạ tiếp theo là mục 35 — **Quản lý hội viên, Xem/Sửa hồ sơ và Đăng ký hộ khóa học** tại phân hệ 'Quản lý hội viên' (`/members`) của Lễ tân.
  >
  > - **Danh sách & Tra cứu hồ sơ:** Lễ tân có thể nắm bắt tổng số lượng hồ sơ hội viên trong trung tâm, dễ dàng tìm kiếm nhanh theo tên, số điện thoại hoặc email.
  > - **Xem & Sửa hồ sơ chi tiết:** Khi bấm nút **'Xem / sửa'** trên dòng của một hội viên, hệ thống mở giao diện chi tiết cho phép xem danh sách các khóa học hội viên đã đăng ký, cũng như cập nhật thông tin cá nhân qua nút 'Sửa hồ sơ'.
  > - **Đăng ký hộ khóa học ngay tại quầy:** Ngay từ bảng quản lý hội viên, lễ tân có thể bấm nút **'Đăng ký khóa học'**, chọn lớp học phù hợp và bấm **'Đăng ký hộ'** để hỗ trợ hội viên hoàn tất thủ tục ghi danh nhanh chóng ngay tại quầy tiếp đón."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/members/` (hoặc `members/MembersPage.jsx`)
  * **Backend (BE):** `core/be/src/modules/member/` hoặc `user/` service

---

### 36. Demo Lễ tân xem Lịch tập, Bộ môn & Phòng tập theo quyền Read-Only (Receptionist Read-Only View of Catalog & Schedules)
* **Người nói:** Đăng Bảo
* **Địa chỉ Localhost:** `http://localhost:5173/courses` (các tab tài nguyên trong Lớp học và lịch tập của Lễ tân)
* **Thao tác trên màn hình:**
  1. Đăng nhập hệ thống với tài khoản Lễ tân (VD: *Trần Thị Lễ Tân*).
  2. Trên thanh sidebar bên trái, chọn nhóm **"Lịch tập"** -> Bấm chọn **"Lớp học và lịch tập"**.
  3. Quan sát các tab tài nguyên hiển thị trên giao diện (như *Đăng ký / hủy hộ*, *Lớp đang mở*, *Bộ môn*, *Phòng tập*, *Loại phòng*, *Khung giờ*).
  4. **Làm rõ về Phân quyền (RBAC):** Lễ tân có quyền **Xem (Read-Only)** toàn bộ danh mục bộ môn, phòng tập, loại phòng, khung giờ và lịch tập để phục vụ công tác tư vấn, hỗ trợ hội viên tại quầy. Tuy nhiên, theo ma trận phân quyền hệ thống, Lễ tân **không có quyền tạo mới, chỉnh sửa hay ngừng hoạt động** các danh mục này (các nút thao tác tạo/sửa/xóa đã được ẩn đi hoặc từ chối ở tầng Backend), đảm bảo tính phân quyền chặt chẽ giữa các vai trò.

* **Lời thoại (Nói) - Đăng Bảo trình bày:**
  > "Dạ tiếp theo là mục 36 — **Xem Lịch tập, Bộ môn và Phòng tập với quyền Read-Only** tại phân hệ Lớp học (`/courses`) của Lễ tân.
  >
  > - **Quyền tra cứu thông tin:** Khi đăng nhập với tài khoản Lễ tân, nhân viên có thể truy cập các tab tài nguyên như *Bộ môn*, *Phòng tập*, *Loại phòng* hay *Khung giờ* để tra cứu thông tin, phục vụ cho công tác tư vấn khóa học và giải đáp thắc mắc cho hội viên tại quầy.
  > - **Ràng buộc phân quyền RBAC:** Khác với vai trò Quản lý trung tâm (Admin), tài khoản Lễ tân hoạt động theo cơ chế **Chỉ đọc (Read-Only)** đối với các danh mục hạ tầng này. Như thầy cô thấy trên giao diện, các nút thao tác như '+ Thêm mới', 'Sửa' hay nút nguồn 'Ngừng hoạt động' hoàn toàn không xuất hiện, được bảo vệ tuyệt đối bởi middleware phân quyền của Backend, đảm bảo chỉ có Quản lý mới có thẩm quyền thay đổi cấu hình hệ thống."

* **Vị trí code:**
  * **Frontend (FE):** `core/fe/src/pages/courses/` và `ScheduleCatalogPanel.jsx` (kiểm tra quyền `can(config.update)`)
  * **Backend (BE):** `core/be/src/modules/` (middleware `authorize(P.ROOM_UPDATE)` chỉ cấp cho Admin)

---

## 🏁 Lời Kết Thúc Live Demo Trước Hội Đồng (Demo Conclusion & Q&A)

* **Người nói:** Đại diện nhóm (Thái Bảo / Dương / Khôi / Kiệt / Đăng Bảo)
* **Nội dung kết luận:**
  > "Kính thưa quý thầy cô trong hội đồng, như vậy nhóm em vừa hoàn thành phần trình bày 36 luồng nghiệp vụ thực tế trên hệ thống Quản lý Trung tâm Thể thao SCMS (Sports Center Management System) qua các vai trò trọng yếu: Quản lý Trung tâm (Admin), Huấn luyện viên (Coach), Hội viên (Member) và Lễ tân (Receptionist).
  > 
  > Hệ thống của nhóm em được xây dựng trên nền tảng kiến trúc hiện đại, tuân thủ nghiêm ngặt các tiêu chuẩn kỹ thuật:
  > 1. **Kiến trúc phân quyền RBAC động hoàn toàn (76 quyền hạn chi tiết)** bảo mật đa tầng từ Frontend đến Backend.
  > 2. **Cơ chế nghiệp vụ chặt chẽ:** Tự động sinh lịch buổi học khớp 100% số buổi bộ môn, ràng buộc chống trùng lịch HLV/Phòng tập, nghiệp vụ giữ chỗ (Seat Holding), và tích hợp thanh toán tự động VietQR SePay kèm thông báo email Outbox.
  > 3. **Khả năng đáp ứng thực tế cao:** Giải quyết trọn vẹn mọi bài toán vận hành từ quản lý hạ tầng, tài chính, đào tạo cho đến chăm sóc hội viên tại trung tâm.
  > 
  > Phần trình bày của nhóm em đến đây là kết thúc. Chúng em xin chân thành cảm ơn quý thầy cô trong hội đồng đã lắng nghe, và chúng em rất mong nhận được những ý kiến đóng góp, nhận xét quý báu từ quý thầy cô để đề tài của nhóm ngày càng hoàn thiện hơn. Chúng em xin trân trọng cảm ơn!"
