# Kịch bản thuyết trình bảo vệ đồ án SWP391 (Bản mới)
**Dự án:** Sports Center Management System (SCMS)  
**Nhóm:** Group 4 – FPT University – Fall 2026  
**Số lượng slide:** 13 slide (đánh số 01–13, bao gồm phần Live Demo & Q&A)  
**Thời lượng dự kiến:** ~27–32 phút (trình bày slide ~12 phút + **Live Demo ~15–20 phút**)

> **Phân công trình bày (Chốt chính thức):**  
> - **Phạm Đăng Bảo (SE180153):** Slide 01 – 04 (Trang bìa, Thành viên, Mục lục, Tổng quan dự án) — *~2.5 phút*
> - **Trần Thái Dương (SE194060):** Slide 05 – 06 (Kiến trúc hệ thống, Công nghệ sử dụng) — *~2 phút*
> - **Trần Đoàn Như Khôi (SE196407):** Slide 07 – 09 (Workflow 01: Auth & RBAC, Workflow 02: Lớp học & Lịch, Workflow 03: Thanh toán SePay & Báo cáo) — *~4.5 phút*
> - **Trần Anh Kiệt (SE191037):** Slide 10 – 12 & Slide 13 (Workflow 04: Đào tạo & Điểm danh, Workflow 05: Đánh giá & Hỗ trợ, Giới thiệu Live Demo & Kết thúc/Q&A) — *~3.5 phút*
> - **Phạm Thái Bảo (SE184652):** Đảm nhận toàn bộ phần **Live Demo** trực tiếp trên hệ thống cho cả nhóm (không thuyết trình slide) — *~15–20 phút*

---

## Slide 01 – Trang bìa (Title)
- **Trên slide:** `SWP391 · GROUP 4 · FPT UNIVERSITY · FALL 2026` — **SPORTS CENTER MANAGEMENT SYSTEM**
- **Người trình bày:** Phạm Đăng Bảo
- **Lời thoại:**
  > "Em xin kính chào quý thầy cô trong hội đồng. Em tên là Phạm Đăng Bảo, đại diện cho Nhóm 4 môn SWP391, kỳ Fall 2026 tại Đại học FPT. Hôm nay, nhóm em xin phép được trình bày đồ án **Sports Center Management System** — Hệ thống quản lý trung tâm thể thao toàn diện theo mô hình khóa học và lịch từng buổi."

---

## Slide 02 – Thành viên nhóm (Team Members)
- **Trên slide:**
  - `01` Trần Thái Dương (SE194060)
  - `02` Trần Anh Kiệt (SE191037)
  - `03` Phạm Thái Bảo (SE184652)
  - `04` Trần Đoàn Như Khôi (SE196407)
  - `05` Phạm Đăng Bảo (SE180153)
- **Lời thoại:**
  > "Nhóm chúng em gồm 5 thành viên: Trần Thái Dương, Trần Anh Kiệt, Phạm Thái Bảo, Trần Đoàn Như Khôi và em là Phạm Đăng Bảo. Mỗi thành viên phụ trách xuyên suốt từ khâu phân tích nghiệp vụ, thiết kế cơ sở dữ liệu, xây dựng API backend đến giao diện frontend và kiểm thử cho từng phân hệ."

---

## Slide 03 – Nội dung trình bày (Contents)
- **Trên slide:** `04 Project overview` | `05 System architecture` | `06 Technology stack` | `07–11 Five business workflows` | `12 Live demo` | `13 Q&A`
- **Lời thoại:**
  > "Bài thuyết trình của nhóm em gồm 5 phần chính: Đầu tiên là tổng quan bài toán và giải pháp; tiếp theo là kiến trúc hệ thống và công nghệ sử dụng; trọng tâm là 5 luồng nghiệp vụ cốt lõi từ xác thực phân quyền, quản lý lớp học, thanh toán báo cáo, đào tạo điểm danh cho đến đánh giá và hỗ trợ hội viên; cuối cùng là phần Live Demo trực tiếp trên hệ thống và phần hỏi đáp cùng hội đồng."

---

## Slide 04 – Tổng quan dự án (Project Overview)
- **Trên slide:** *"How do we prevent seat conflicts when members book online while receptionists register at the desk?"*
  - `01 The challenge`: Members book online while reception takes desk registrations. Concurrent bookings cause seat overbooking and payment conflicts.
  - `02 The solution`: A unified platform automating VietQR payments, hold expiry, class scheduling, attendance & financial reporting.
  - `03 Who uses it`: 4 distinct roles: Center Managers, Receptionists, Coaches, and Members.
- **Lời thoại:**
  > "Để bắt đầu, nhóm em xin đặt ra một bài toán thực tế tại các trung tâm thể thao: **'Làm thế nào để ngăn chặn xung đột chỗ ngồi khi hội viên đặt chỗ trực tuyến cùng lúc với lễ tân đăng ký tại quầy?'**
  >
  > **Thách thức (The Challenge):** Ở các trung tâm truyền thống, hội viên có thể đặt chỗ online qua web, trong khi lễ tân lại nhận đăng ký trực tiếp tại quầy. Việc đăng ký đồng thời trên các kênh tách biệt rất dễ gây ra tình trạng **bán trùng chỗ (seat overbooking)** và **xung đột thanh toán (payment conflicts)**.
  >
  > **Giải pháp (The Solution):** Nhóm em xây dựng một nền tảng hợp nhất, tự động hóa xuyên suốt từ **thanh toán VietQR**, **cơ chế hết hạn giữ chỗ (hold expiry)**, **lập lịch lớp học (class scheduling)**, cho đến **điểm danh (attendance)** và **báo cáo tài chính (financial reporting)**.
  >
  > **Đối tượng sử dụng (Who uses it):** Hệ thống phục vụ **4 vai trò tách biệt** trên cùng một nguồn dữ liệu: **Quản lý trung tâm (Center Managers)**, **Lễ tân (Receptionists)**, **Huấn luyện viên (Coaches)** và **Hội viên (Members)**."
- **Chuyển lời:**
  > "Tiếp theo, em xin mời bạn **Trần Thái Dương** trình bày về kiến trúc hệ thống và công nghệ sử dụng."

---

## Slide 05 – Kiến trúc hệ thống (System Architecture)
- **Trên slide:**
  - `React Client (Browser UI · Ant Design)` ↔ `Node.js / Express API (JWT and permissions control access)` ↔ `MySQL Database (Prisma queries / Query results)`
  - `Express` ↔ `SePay (Payment webhooks / Transaction API)`
  - `Express` → `SMTP (Outgoing mail)`
- **Người trình bày:** Trần Thái Dương
- **Lời thoại:**
  > "Em xin trình bày phần kiến trúc hệ thống. Hệ thống được thiết kế theo mô hình Client–Server phân tầng rõ ràng:
  > - Ở tầng giao diện, **React Client** sử dụng thư viện **Ant Design** giao tiếp với backend thông qua RESTful API.
  > - Ở tầng xử lý, **Node.js / Express API** đóng vai trò trung tâm. Mọi request cần bảo mật đều đi qua middleware xác thực **JWT** và kiểm tra **RBAC permissions** trước khi vào tầng service xử lý nghiệp vụ.
  > - Ở tầng dữ liệu, backend giao tiếp với **MySQL Database** thông qua **Prisma ORM**, đảm bảo tính toàn vẹn dữ liệu bằng transaction, đặc biệt trong các thao tác giữ chỗ và thanh toán.
  > - Ngoài ra, hệ thống tích hợp với **SePay** qua cơ chế **Payment Webhooks** và Transaction API để tự động đối soát chuyển khoản VietQR, đồng thời kết nối **SMTP (Nodemailer)** để gửi email xác thực tài khoản, đặt lại mật khẩu và thông báo kết quả khóa học."

---

## Slide 06 – Công nghệ sử dụng (Technology Stack)
- **Trên slide:**
  - `01 Frontend`: React 19, Vite 8, Ant Design 6, TanStack Query
  - `02 Backend`: Node.js, Express 5, Zod, JWT
  - `03 Data`: Prisma 7, MySQL, Docker Compose
  - `04 Testing`: Vitest, Playwright
- **Lời thoại:**
  > "Về công nghệ sử dụng, nhóm em lựa chọn các phiên bản hiện đại và ổn định:
  > - **Frontend:** Sử dụng **React 19** kết hợp **Vite 8** để tối ưu tốc độ build, **Ant Design 6** cho hệ thống giao diện quản trị đồng nhất, cùng **TanStack Query** để quản lý server-state, caching và đồng bộ dữ liệu mượt mà.
  > - **Backend:** Xây dựng trên **Node.js** và **Express 5**, sử dụng **Zod** để validate dữ liệu đầu vào chặt chẽ ở cả params, query và body, kết hợp **JWT** cho xác thực không trạng thái.
  > - **Data:** Sử dụng **Prisma 7** với **MySQL** và đóng gói môi trường phát triển bằng **Docker Compose** để cả nhóm chạy đồng nhất.
  > - **Testing:** Nhóm sử dụng **Vitest** cho unit/integration test các service nghiệp vụ quan trọng (như login throttle, tính toán hoàn hủy, tạo QR, kiểm tra phòng) và **Playwright** cho kiểm thử luồng End-to-End."
- **Chuyển lời:**
  > "Tiếp theo, em xin mời bạn **Trần Đoàn Như Khôi** trình bày 3 luồng nghiệp vụ đầu tiên: Xác thực & Phân quyền, Quản lý lớp học & Lịch, và Thanh toán & Báo cáo."

---

## Slide 07 – Workflow 01: Xác thực & Phân quyền (Auth & RBAC)
- **Người trình bày:** Trần Đoàn Như Khôi
- **Trên slide:**
  1. User registers with email & password; automated SMTP verification sends a one-time activation link.
  2. User signs in via JWT; LoginThrottle locks the account after 5 consecutive failed attempts.
  3. Users manage personal profiles & upload avatar/cover photos directly stored in MySQL database.
  4. Role-based access control (RBAC) enforces 76 granular permissions across 4 system roles.
- **Lời thoại:**
  > "Bước vào luồng nghiệp vụ đầu tiên — **Xác thực và Phân quyền (Auth & RBAC)**:
  > 1. **Đăng ký & Xác thực Email:** Khi người dùng đăng ký bằng email và mật khẩu, hệ thống tạo token kích hoạt một lần và gửi liên kết xác thực tự động qua **SMTP**.
  > 2. **Đăng nhập & Bảo vệ chống brute-force:** Người dùng đăng nhập nhận **JWT**. Để chống tấn công dò mật khẩu, backend sử dụng cơ chế **LoginThrottle** lưu trong MySQL với khóa hàng transaction: nếu đăng nhập sai liên tiếp **5 lần**, tài khoản sẽ tạm thời bị khóa trong một khoảng thời gian cấu hình sẵn.
  > 3. **Quản lý hồ sơ cá nhân:** Người dùng có thể cập nhật thông tin cá nhân, tải lên ảnh đại diện (avatar) và ảnh bìa (cover), được xử lý và lưu trữ trực tiếp trong **MySQL** giúp triển khai gọn nhẹ không phụ thuộc storage bên ngoài.
  > 4. **Phân quyền chi tiết (RBAC):** Hệ thống áp dụng mô hình kiểm soát truy cập theo vai trò với **76 quyền chi tiết (granular permissions)** phân bổ cho **4 vai trò hệ thống** (Quản lý, Lễ tân, Huấn luyện viên, Hội viên). Mọi endpoint API đều được bảo vệ bởi middleware `authenticate` và `authorize`."

---

## Slide 08 – Workflow 02: Quản lý lớp học & Lịch (Class & Schedule Management)
- **Trên slide:**
  1. Manager configures subjects, rooms & room types, then creates classes with weekly schedule slots.
  2. System auto-generates class sessions while validating room capacity and coach schedule conflicts.
  3. Members or receptionists book available seats in active open classes within the registration window.
  4. Full classes queue applicants into a Waitlist with auto-expiring seat offers when slots become available.
- **Lời thoại:**
  > "Em xin trình bày **Workflow 02 – Quản lý lớp học và Lịch học**:
  > 1. **Thiết lập danh mục & Lịch tuần:** Quản lý trung tâm cấu hình các bộ môn (Subjects), loại phòng và phòng tập (Rooms & Room Types), sau đó tạo lớp học với các khung giờ cố định hàng tuần.
  > 2. **Sinh buổi học tự động & Kiểm tra xung đột:** Dựa trên lịch tuần và ngày bắt đầu/kết thúc, hệ thống tự động sinh ra danh sách các buổi học (sessions), đồng thời kiểm tra nghiêm ngặt **sức chứa phòng** và **trùng lịch huấn luyện viên** để tránh xung đột tài nguyên.
  > 3. **Đăng ký trong cửa sổ mở bán:** Khi lớp ở trạng thái mở đăng ký và nằm trong thời hạn cho phép (registration window), cả hội viên (đặt online) và lễ tân (đặt tại quầy) đều có thể đăng ký chỗ trống. Hệ thống dùng cơ chế giữ chỗ có thời hạn để đảm bảo không vượt quá sĩ số.
  > 4. **Danh sách chờ (Waitlist) thông minh:** Khi lớp đã đủ chỗ, người đăng ký mới được đưa vào **Waitlist**. Nếu có học viên hủy chỗ hoặc hóa đơn giữ chỗ hết hạn, hệ thống tự động gửi đề nghị nhận chỗ (seat offer) có thời hạn cho người tiếp theo trong hàng đợi."

---

## Slide 09 – Workflow 03: Thanh toán & Báo cáo (Payments & Reports)
- **Trên slide:**
  1. Online VietQR checkout triggers SePay webhooks for instant, automated bank transfer reconciliation.
  2. Receptionists search pending invoices and record counter cash payments to confirm enrollments.
  3. System manages invoice lifecycles (PENDING, PAID, FAILED) and prints official payment receipts.
  4. Real-time financial dashboards analyze revenue by day/month/quarter/year with Excel exports.
- **Lời thoại:**
  > "Tiếp theo là **Workflow 03 – Thanh toán SePay và Báo cáo tài chính**:
  > 1. **Thanh toán Online qua VietQR & SePay:** Khi hội viên chọn thanh toán chuyển khoản, backend (`sepay-qr.service.js`) tự động sinh mã **VietQR** gắn với mã hóa đơn và số tiền chính xác. Ngay khi hội viên chuyển khoản thành công, **SePay** gửi **webhook** về endpoint được bảo vệ bởi `sepay-auth.middleware.js` để tự động đối soát giao dịch (`sepay-webhook.service.js`) và xác nhận chỗ học tức thì. Ngoài ra, hệ thống còn có cơ chế đồng bộ giao dịch (`sepay-sync.service.js`) và ghép giao dịch thủ công (`sepay-manual-match.service.js`) phòng trường hợp cần đối soát bổ sung.
  > 2. **Thu tiền mặt tại quầy:** Với khách hàng đóng tiền trực tiếp, lễ tân tìm kiếm hóa đơn đang chờ, ghi nhận thanh toán tiền mặt tại quầy để kích hoạt đăng ký.
  > 3. **Vòng đời hóa đơn & Biên lai:** Hệ thống quản lý chặt chẽ các trạng thái hóa đơn (**PENDING**, **PAID**, **FAILED**), có job tự động xử lý hóa đơn quá hạn để giải phóng chỗ giữ, và hỗ trợ xuất/in **biên lai thanh toán PDF** chính thức.
  > 4. **Dashboard tài chính & Xuất Excel:** Quản lý có thể theo dõi doanh thu theo thời gian thực, lọc và nhóm dữ liệu theo **ngày, tháng, quý hoặc năm**, đồng thời xuất báo cáo ra file **Excel (.xlsx)** dùng chung công thức tính toán với dashboard để đảm bảo số liệu nhất quán."
- **Chuyển lời:**
  > "Khi hội viên đã hoàn tất thanh toán và chính thức vào lớp, em xin mời bạn **Trần Anh Kiệt** trình bày 2 luồng nghiệp vụ còn lại về đào tạo, điểm danh, đánh giá hỗ trợ và giới thiệu phần Live Demo."

---

## Slide 10 – Workflow 04: Đào tạo & Điểm danh (Training & Attendance Management)
- **Người trình bày:** Trần Anh Kiệt
- **Trên slide:**
  1. Coaches or staff record per-session attendance with automated excuse submission deadline rules.
  2. Assigned coaches create and deliver workout plans, homework tasks, and class notices.
  3. Coaches evaluate member progress with 1-5 star ratings, detailed feedback, and pass/fail suggestions.
  4. System generates course completion summaries, locks published records, and exports result PDFs.
- **Lời thoại:**
  > "Em xin trình bày **Workflow 04 – Quản lý đào tạo và Điểm danh**:
  > 1. **Điểm danh từng buổi & Quy tắc xin phép:** Huấn luyện viên hoặc nhân viên thực hiện điểm danh học viên theo từng buổi học. Hệ thống áp dụng quy tắc hạn chót nộp đơn xin nghỉ phép (excuse submission deadline) tự động để đảm bảo tính công bằng.
  > 2. **Giáo án, Bài tập & Thông báo lớp:** Huấn luyện viên phụ trách lớp có thể soạn thảo và giao **giáo án tập luyện (workout plans)**, **bài tập về nhà (homework tasks)** và gửi **thông báo lớp học** đến toàn bộ học viên.
  > 3. **Đánh giá tiến độ học viên:** Trong và cuối khóa, huấn luyện viên đánh giá từng học viên theo thang điểm **1–5 sao**, kèm nhận xét chi tiết và đề xuất kết quả **Đạt / Không đạt (Pass/Fail)**.
  > 4. **Tổng kết khóa học & Xuất PDF:** Khi khóa học kết thúc, hệ thống tổng hợp báo cáo hoàn thành khóa học. Sau khi huấn luyện viên công bố (publish), bản ghi được **khóa lại (locked)** để chống chỉnh sửa trái phép, và hội viên có thể xem kết quả cũng như tải về **chứng nhận/bảng kết quả PDF**."

---

## Slide 11 – Workflow 05: Đánh giá & Hỗ trợ hội viên (Ratings, Reviews & Member Support)
- **Trên slide:**
  1. Completed members submit 1-5 star ratings and detailed feedback for courses and coaches.
  2. Managers moderate reviews (public/hidden with reasons) and provide anonymized feedback to coaches.
  3. Members or staff log support tickets for class changes, payment issues, or general inquiries.
  4. Staff process support tickets through structured statuses (NEW → PROCESSING → RESOLVED).
- **Lời thoại:**
  > "Cuối cùng là **Workflow 05 – Đánh giá, Phản hồi và Hỗ trợ hội viên**:
  > 1. **Gửi đánh giá sau khóa học:** Chỉ những hội viên đã hoàn thành khóa học mới có quyền gửi đánh giá **1–5 sao** và nhận xét chi tiết cho khóa học cũng như huấn luyện viên.
  > 2. **Kiểm duyệt & Phản hồi ẩn danh:** Quản lý trung tâm thực hiện kiểm duyệt các đánh giá (chọn **hiển thị công khai** hoặc **ẩn đi kèm lý do** rõ ràng), đồng thời tổng hợp phản hồi **ẩn danh** gửi lại cho huấn luyện viên để cải thiện chất lượng giảng dạy.
  > 3. **Tiếp nhận yêu cầu hỗ trợ (Support Tickets):** Khi phát sinh vấn đề về đổi lớp, thanh toán hoặc thắc mắc chung, hội viên hoặc nhân viên có thể tạo ticket hỗ trợ.
  > 4. **Xử lý theo quy trình chuẩn:** Nhân viên tiếp nhận và xử lý ticket qua các trạng thái có cấu trúc rõ ràng: **NEW → PROCESSING → RESOLVED**, kèm lịch sử ghi chú của từng người xử lý để dễ dàng tra cứu và đối soát."
- **Chuyển lời:**
  > "Vừa rồi là toàn bộ 5 luồng nghiệp vụ chính của hệ thống. Tiếp theo, em xin phép giới thiệu nhanh cấu trúc phần **Live Demo** trực tiếp trên ứng dụng."

---

## Slide 12 – Live Demo (End-to-End System Walkthrough & Feature Showcase)
- **Người trình bày:** Trần Anh Kiệt (giới thiệu slide) → **Phạm Thái Bảo** (thao tác Live Demo trực tiếp)
- **Trên slide:**
  - `I. Auth, Users & Permissions`: Demonstrate user registration, email verification, JWT auth, and 76 granular RBAC permissions.
  - `II. Classes, Schedule & Training`: Create open classes, resolve timetable conflicts, book seats, track attendance, and deliver workout plans.
  - `III. Payments, Reports & Feedback`: Process VietQR / SePay webhooks, collect counter cash, export Excel reports, and moderate reviews.
- **Lời thoại giới thiệu (Trần Anh Kiệt):**
  > "Phần Live Demo của nhóm em sẽ đi qua trọn vẹn 3 trụ cột chính của hệ thống:
  > - **Thứ nhất, Auth, Users & Permissions:** Minh họa luồng đăng ký, xác thực email, đăng nhập JWT và cơ chế phân quyền 76 quyền RBAC.
  > - **Thứ hai, Classes, Schedule & Training:** Tạo lớp học mở, kiểm tra xung đột lịch, đặt chỗ, điểm danh buổi học và giao giáo án tập luyện.
  > - **Thứ ba, Payments, Reports & Feedback:** Xử lý thanh toán VietQR qua webhook SePay, thu tiền mặt tại quầy, xuất báo cáo Excel và kiểm duyệt đánh giá.
  >
  > Sau đây, em xin mời bạn **Phạm Thái Bảo** trực tiếp thao tác phần Live Demo trên hệ thống ạ."
- **Kịch bản thao tác Live Demo chi tiết cho Phạm Thái Bảo (~15–20 phút):**
  - **Phần 1 – Auth, Users & Permissions (~4–5 phút):**
    1. Mở trình duyệt tại màn hình đăng nhập/đăng ký: minh họa **đăng ký tài khoản mới** (hoặc giải thích luồng gửi link kích hoạt qua **SMTP**) và **bảo vệ chống brute-force (`LoginThrottle`)** — khóa tài khoản tạm thời sau **5 lần đăng nhập sai liên tiếp**.
    2. Đăng nhập bằng tài khoản **Center Manager** (Quản lý): mở trang **Hồ sơ cá nhân** (cập nhật thông tin, đổi avatar/cover lưu trực tiếp trong MySQL) và mở phần **Quản lý Role & Permissions** để chỉ ra **4 vai trò** và **76 quyền RBAC chi tiết** đang kiểm soát giao diện lẫn API.
  - **Phần 2 – Classes, Schedule & Training (~6–8 phút):**
    1. Ở vai trò **Center Manager**: vào cấu hình **Bộ môn (Subjects)**, **Loại phòng & Phòng tập (Rooms)**, sau đó **tạo một lớp học mới** với lịch tuần cố định. Minh họa hệ thống tự động sinh các buổi học (sessions) và **bắt lỗi xung đột** (trùng lịch HLV hoặc vượt sức chứa phòng).
    2. Chuyển sang vai trò **Member** (hoặc **Receptionist**): xem danh sách lớp đang mở, thực hiện **đặt chỗ** để thấy hệ thống giữ chỗ (`PENDING` hold) và trừ số chỗ trống theo thời gian thực; nếu lớp đầy thì minh họa **Waitlist**.
    3. Chuyển sang vai trò **Coach** (Huấn luyện viên): mở lịch dạy, thực hiện **điểm danh buổi học** (chỉ ra quy tắc hạn chót nộp đơn xin nghỉ phép và `no-show` job), tạo **giáo án tập luyện (workout plan) / bài tập / thông báo lớp**, đánh giá học viên **1–5 sao** và **công bố (publish) tổng kết khóa học** để khóa bản ghi.
    4. Quay lại vai trò **Member**: xem kết quả tổng kết khóa học và **tải file PDF kết quả/chứng nhận**.
  - **Phần 3 – Payments (SePay & Counter Cash), Reports & Feedback (~5–7 phút):**
    1. Từ hóa đơn `PENDING` vừa tạo ở Phần 2: minh họa **thanh toán Online qua SePay VietQR** (hiển thị mã QR, giải thích luồng **SePay Webhook** tự động đối soát chuyển khoản, chuyển hóa đơn sang `PAID` và xác nhận chỗ học ngay lập tức; có thể mở thêm màn hình **Đối soát giao dịch SePay** để chỉ ra cơ chế sync/manual-match).
    2. Minh họa thêm luồng **Lễ tân thu tiền mặt tại quầy**: tìm hóa đơn `PENDING`, xác nhận thu tiền mặt → `PAID` và **xuất/in biên lai thanh toán PDF**.
    3. Chuyển sang **Center Manager**: mở **Dashboard tài chính**, lọc doanh thu theo ngày/tháng/quý/năm để thấy giao dịch vừa thanh toán nhảy số real-time, và bấm **xuất báo cáo Excel (.xlsx)**.
    4. Cuối cùng, minh họa nhanh luồng **Đánh giá & Hỗ trợ**: Member gửi đánh giá 1–5 sao sau khóa học và tạo **Support Ticket**; Manager/Staff **kiểm duyệt đánh giá** (công khai/ẩn kèm lý do) và xử lý ticket qua các trạng thái `NEW → PROCESSING → RESOLVED`.

---

## Slide 13 – Cảm ơn & Hỏi đáp (Thank You / Q&A)
- **Người trình bày:** Trần Anh Kiệt (đại diện kết thúc, cả nhóm cùng trả lời Q&A)
- **Lời thoại kết thúc:**
  > "Qua 5 luồng nghiệp vụ và phần demo vừa rồi, nhóm em đã trình bày trọn vẹn vòng đời quản lý một khóa học tại trung tâm thể thao — từ lúc cấu hình lớp, giữ chỗ chống trùng lặp, thanh toán tự động qua VietQR/SePay, điểm danh đào tạo cho đến tổng kết, đánh giá và báo cáo tài chính.
  >
  > Nhóm 4 xin chân thành cảm ơn quý thầy cô đã lắng nghe. Chúng em rất mong nhận được những nhận xét và câu hỏi từ hội đồng để hoàn thiện hệ thống tốt hơn ạ."

---

## Phụ lục: Câu hỏi thường gặp khi bảo vệ (Chuẩn bị cho Q&A)
- **Hỏi:** *Làm sao hệ thống tránh được việc 2 người cùng đặt chỗ cuối cùng (race condition)?*  
  **Đáp:** Backend sử dụng **Prisma Transaction** kết hợp kiểm tra số chỗ còn lại (bao gồm cả các chỗ đang giữ `PENDING` chưa hết hạn) trước khi xác nhận tạo đơn/hóa đơn, đảm bảo tính nguyên tử (atomic) ở mức cơ sở dữ liệu.
- **Hỏi:** *Nếu người dùng tạo hóa đơn giữ chỗ rồi không chuyển khoản thì sao?*  
  **Đáp:** Hệ thống có cơ chế **time-limited hold** và job tự động quét hóa đơn hết hạn (`invoice-expiry.job.js`) để chuyển trạng thái và giải phóng chỗ trống cho người khác hoặc kích hoạt đề nghị cho người trong **Waitlist**.
- **Hỏi:** *Tại sao lưu ảnh avatar/cover trực tiếp trong MySQL mà không dùng S3/Cloudinary?*  
  **Đáp:** Giúp hệ thống đóng gói tự chủ hoàn toàn (chỉ cần Docker Compose + MySQL là chạy được ngay khi chấm bài/demo), không phụ thuộc dịch vụ lưu trữ bên thứ 3 hay API key ngoài.
