# ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS - SOFTWARE REQUIREMENTS SPECIFICATION)
## Hệ thống Quản lý Trung tâm Thể thao (Sports Center Management System - SCMS)
**Môn học SWP391 - Fall 2026 | Nhóm 4**

---

## Quản lý tài liệu (Document Control)

### Thông tin tài liệu
| Trường thông tin | Mô tả |
| --- | --- |
| **Tên dự án** | Hệ thống Quản lý Trung tâm Thể thao (SCMS - Sports Center Management System) |
| **Tên tài liệu** | Đặc tả yêu cầu phần mềm (SRS - Software Requirements Specification) |
| **Phiên bản tài liệu** | 1.0.0 |
| **Tác giả biên soạn** | Nhóm 4 (Thái Bảo, Kiệt, Dương, Đăng Bảo, Khôi) |
| **Trạng thái tài liệu** | Đã duyệt |

### Lịch sử chỉnh sửa
| Phiên bản | Tác giả | Mô tả thay đổi | Trạng thái |
| --- | --- | --- | --- |
| 1.0.0 | Nhóm 4 | Biên soạn toàn bộ nội dung SRS dựa trên mã nguồn và đặc tả dự án | Đã duyệt |

### Danh sách xem xét và phê duyệt
| Họ và tên | Vai trò | Trạng thái phê duyệt |
| --- | --- | --- |
| Nhóm 4 Lead & Thành viên | Kiến trúc sư hệ thống & Phát triển | Đã duyệt |
| Hội đồng chấm môn SWP391 | Giảng viên & Đánh giá chuyên môn | Chờ bảo vệ cuối kỳ |

### Danh sách phân phối
| Đối tượng nhận | Vai trò | Phiên bản |
| --- | --- | --- |
| Hội đồng đánh giá | Đánh giá môn học SWP391 | 1.0.0 |
| Đội ngũ phát triển SCMS | Thực thi và đối chiếu mã nguồn | 1.0.0 |

---

## Mục lục
1. [Giới thiệu](#1-giới-thiệu)
2. [Mô tả tổng quan](#2-mô-tả-tổng-quan)
3. [Bối cảnh hệ thống và Quy trình nghiệp vụ](#3-bối-cảnh-hệ-thống-và-quy-trình-nghiệp-vụ)
4. [Yêu cầu chức năng](#4-yêu-cầu-chức-năng)
5. [Yêu cầu giao diện bên ngoài](#5-yêu-cầu-giao-diện-bên-ngoài)
6. [Yêu cầu dữ liệu](#6-yêu-cầu-dữ-liệu)
7. [Yêu cầu phi chức năng](#7-yêu-cầu-phi-chức-năng)
8. [Phân quyền và Kiểm soát truy cập](#8-phân-quyền-và-kiểm-soát-truy-cập)
9. [Luồng công việc và Quản lý trạng thái](#9-luồng-công-việc-và-quản-lý-trạng-thái)
10. [Yêu cầu Báo cáo và Phân tích](#10-yêu-cầu-báo-cáo-và-phân-tích)
11. [Xử lý lỗi và Nhật ký thao tác (Audit Log)](#11-xử-lý-lỗi-và-nhật-ký-thao-tác-audit-log)
12. [Nghệ thuật kiểm tra và Nghiệm thu yêu cầu](#12-nghiệm-thu-và-kiểm-tra-yêu-cầu)
13. [Phụ lục](#13-phụ-lục)

---

## 1. Giới thiệu

### 1.1 Mục đích
Tài liệu Đặc tả Yêu cầu Phần mềm (SRS) này chi tiết hóa toàn bộ các yêu cầu chức năng, phi chức năng, dữ liệu, giao diện và bảo mật cho **Hệ thống Quản lý Trung tâm Thể thao (SCMS)**. Hệ thống được thiết kế nhằm tự động hóa và tối ưu hóa quy trình vận hành cho các trung tâm thể thao kinh doanh theo **mô hình khóa học và lịch buổi học cố định**.

Tài liệu này đóng vai trò là căn cứ chuẩn mực cho lập trình viên, kiểm thử viên, quản trị viên hệ thống và hội đồng đánh giá dự án đối chiếu.

### 1.2 Phạm vi hệ thống
Hệ thống SCMS bao quát toàn bộ vòng đời vận hành nghiệp vụ của một trung tâm thể thao hiện đại:
* **Thuộc phạm vi triển khai (Included in Scope):**
  * Quản lý phân quyền RBAC động và tài khoản người dùng (`User`, `Role`, `Permission`).
  * Quản lý danh mục bộ môn (`Subject`), phòng tập (`Room`), loại phòng (`RoomType`) và khung giờ hoạt động (`OperatingFrame`).
  * Quản lý khóa học (`GymClass`) và sinh lịch từng buổi tự động (`ClassSession`).
  * Đăng ký hội viên, tìm kiếm lớp, giữ chỗ 15 phút, danh sách chờ (Waitlist) và đăng ký tại quầy.
  * Tích hợp thanh toán trực tuyến VietQR tự động qua SePay webhook và thu tiền mặt tại quầy.
  * Quản lý hàng chờ đối soát (Reconciliation), xử lý chuyển thiếu/chuyển thừa và hoàn tiền (Refund).
  * Điểm danh từng buổi học, xin nghỉ/hủy báo nghỉ và check-in tại quầy bằng mã QR.
  * Lập và công bố tổng kết khóa học, chấm đạt/không đạt, lưu snapshot và xuất chứng nhận PDF.
  * Đánh giá sao/bình luận khóa học & huấn luyện viên, kiểm duyệt đánh giá bởi quản lý.
  * Báo cáo phân tích doanh thu thuần, tăng trưởng hội viên, tỷ lệ lấp đầy và tỷ lệ hoàn thành khóa.
  * Cấu hình tham số hệ thống động (`SystemSetting`) và ghi nhật ký thao tác (`AuditLog`).
* **Hoàn toàn nằm ngoài phạm vi / Chưa làm ở phiên bản hiện tại (Explicitly Out of Scope):**
  * **Tính năng AI (Flow 5 & Flow 6):** Gợi ý bài tập AI (*AI Workout Recommendation*) và Trợ lý AI (*AI Assistant Chatbot*) **chưa triển khai** trong phiên bản hiện tại, được xếp vào lộ trình nâng cấp tương lai.
  * **Gói tập tự tập cũ:** Các gói tập thành viên tự tập theo thời gian (đã ngừng kinh doanh để chuyển hẳn sang mô hình khóa học).
  * **Tích hợp phần cứng:** Chưa kết nối với cổng kiểm soát ra vào vật lý (Turnstile/Cổng từ).
  * **Cổng SMS:** Chưa tích hợp gửi SMS OTP (hệ thống dùng mã xác minh gửi qua Email).

### 1.3 Đối tượng sử dụng
| Đối tượng sử dụng | Mục đích sử dụng tài liệu |
| --- | --- |
| **Quản lý trung tâm** | Kiểm tra logic nghiệp vụ, ma trận phân quyền, báo cáo và quy tắc đối soát. |
| **Nhân viên lễ tân** | Xanh hóa quy trình nghiệp vụ tại quầy (tạo hội viên, thu tiền mặt, check-in, đăng ký hộ). |
| **Huấn luyện viên** | Theo dõi lịch dạy, danh sách học viên, điểm danh, nhận xét và công bố tổng kết. |
| **Hội viên** | Tra cứu các tính năng cá nhân (đăng ký lớp, thanh toán VietQR, lịch học, kết quả PDF, đánh giá). |
| **Đội ngũ kỹ thuật (Dev/QA)** | Căn cứ viết code, xây dựng API, thiết kế CSDL và viết kịch bản kiểm thử (Test Cases). |
| **Hội đồng chấm SWP391** | Đánh giá mức độ hoàn thiện dự án so với đề tài và quy chuẩn môn học. |

### 1.4 Thuật ngữ và Từ viết tắt
| Thuật ngữ / Từ viết tắt | Định nghĩa / Giải thích |
| --- | --- |
| **SCMS** | Sports Center Management System (Hệ thống Quản lý Trung tâm Thể thao) |
| **RBAC** | Dynamic Role-Based Access Control (Phân quyền động theo Vai trò & Quyền) |
| **GymClass** | Lớp/Khóa học có bộ môn, sức chứa, phòng, HLV, giá tiền và lịch các buổi học |
| **ClassSession** | Một buổi học cụ thể nằm trong lịch học của khóa |
| **SePay** | Dịch vụ trung gian thanh toán ngân hàng tự động bắn Webhook khớp VietQR |
| **JWT** | JSON Web Token (Mã định danh xác thực phiên làm việc cho API) |
| **Zod** | Thư viện kiểm tra dữ liệu đầu vào (Validation) cho Backend Node.js |

### 1.5 Tài liệu tham chiếu
1. *Đặc tả đề tài 4 SWP391 - Sports Center Management System.*
2. *Mô hình CSDL Prisma Backend (`core/be/prisma/schema.prisma`).*
3. *Danh mục Phân quyền Hệ thống (`core/shared/src/permissions.js`).*
4. *Quy chuẩn Thiết kế Giao diện SCMS (`DESIGN.md`).*
5. *Danh mục Route API Hiện hành (`docs/huong-dan/api-hien-hanh.md`).*

### 1.6 Tổng quan tài liệu
Tài liệu gồm 13 chương được tổ chức logic từ tổng quan nghiệp vụ, yêu cầu chi tiết, sơ đồ Mermaid, thiết kế dữ liệu, phân quyền đến ma trận nghiệm thu.

---

## 2. Mô tả tổng quan

### 2.1 Góc nhìn sản phẩm
SCMS là một ứng dụng Web 3 tầng (3-tier) độc lập, responsive đầy đủ, gồm Frontend React 19 (`core/fe`), Backend Node.js/Express 5 (`core/be`) và CSDL MySQL 8 thông qua Prisma ORM 7.

```mermaid
graph TD
    UI["Tầng Giao diện (Frontend): React 19 SPA + Ant Design v6"] -->|REST API JWT Bearer| BE["Tầng Xử lý (Backend): Node.js Express 5 + Prisma ORM 7"]
    BE --> DB[(Tầng Dữ liệu: MySQL 8 Database)]
    BE <-->|Webhook API| SP[Dịch vụ Bên ngoài: Cổng thanh toán VietQR SePay]
```

### 2.2 Các chức năng sản phẩm
| Mã chức năng | Tên nhóm chức năng | Mô tả tóm tắt | Mức độ ưu tiên |
| --- | --- | --- | --- |
| **F-01** | Xác thực & Tài khoản | Đăng ký, đăng nhập JWT, token version, đổi mật khẩu, xác minh email | Cao |
| **F-02** | Quản lý Phân quyền RBAC | Tạo vai trò động, gán ma trận quyền, gán role cho tài khoản | Cao |
| **F-03** | Quản lý Danh mục | Danh mục bộ môn, loại phòng, phòng tập và khung giờ hoạt động | Cao |
| **F-04** | Quản lý Khóa học | Tạo khóa học (`GymClass`), sinh lịch tự động, sửa lịch & đổi HLV | Cao |
| **F-05** | Đăng ký & Giữ chỗ | Đăng ký khóa học, giữ chỗ 15 phút, hàng chờ (Waitlist) khi đầy lớp | Cao |
| **F-06** | Thanh toán & Hóa đơn | Thanh toán VietQR SePay, xử lý Webhook, thu tiền mặt tại quầy | Cao |
| **F-07** | Đối soát & Hoàn tiền | Hàng chờ đối soát SePay, gán mã, thu bù, xử lý tiền thừa & hoàn tiền | Cao |
| **F-08** | Điểm danh & Check-in | Check-in tại quầy, HLV điểm danh buổi học, xin nghỉ có phép | Cao |
| **F-09** | Tổng kết khóa học | Chấm tổng kết Đạt/Không đạt, chốt tỷ lệ chuyên cần, tải chứng nhận PDF | Trung bình |
| **F-10** | Đánh giá & Kiểm duyệt | Hội viên chấm sao & nhận xét khóa/HLV, quản lý ẩn đánh giá vi phạm | Trung bình |
| **F-11** | Báo cáo & Phân tích | Báo cáo doanh thu thuần, báo cáo hội viên, tỷ lệ lấp đầy & xuất Excel | Trung bình |
| **F-12** | Cấu hình & Nhật ký | Cấu hình tham số hệ thống động, ghi nhật ký thao tác (Audit Log) | Cao |

### 2.3 Vai trò người dùng và Đặc điểm
| Vai trò / Actor | Trách nhiệm chính | Đặc điểm quyền hạn & Kỹ năng |
| --- | --- | --- |
| **Quản lý trung tâm** | Vận hành toàn bộ trung tâm: RBAC, nhân sự, cấu hình, đối soát, báo cáo | Quyền hạn cao nhất (`CENTER_MANAGER`), truy cập mọi module admin. |
| **Nhân viên lễ tân** | Thao tác tại quầy: tạo hội viên, thu tiền mặt, check-in, hỗ trợ đăng ký | Quyền nghiệp vụ quầy (`RECEPTIONIST`), tập trung vào luồng thu ngân & check-in. |
| **Huấn luyện viên** | Giảng dạy: xem lịch dạy, điểm danh, ghi nhận xét, lập tổng kết | Quyền giảng dạy (`COACH`), giới hạn trong các lớp & học viên được phân công. |
| **Hội viên** | Học viên: xem lớp, đăng ký, thanh toán VietQR, xin nghỉ, đánh giá | Quyền hội viên (`MEMBER`), truy cập tài khoản cá nhân & khóa học đã mua. |

### 2.4 Môi trường vận hành
| Thành phần môi trường | Quy cách kỹ thuật |
| --- | --- |
| **Trình duyệt Frontend** | Trình duyệt hiện đại hỗ trợ HTML5/CSS3 (Chrome 120+, Edge, Firefox, Safari) |
| **Môi trường Backend** | Node.js >= 22.0.0, npm >= 10.0.0 |
| **Hệ quản trị CSDL** | MySQL 8.0 / MariaDB 10.11+ |
| **Đóng gói Môi trường** | Docker Compose v2 phục vụ chạy local |
| **Hệ điều hành Server** | Linux (Ubuntu 22.04 LTS), macOS, hoặc Windows 11 |

### 2.5 Ràng buộc thiết kế và triển khai
| Mã ràng buộc | Ràng buộc kỹ thuật | Lý do / Nguồn gốc |
| --- | --- | --- |
| **CON-01** | Giới hạn kích thước file | File ≤ 200 dòng; hàm JS ≤ 60 dòng / JSX ≤ 80 dòng. |
| **CON-02** | RBAC động tuyệt đối | Nghiêm cấm check cứng role (`user.role === 'ADMIN'`). Bắt buộc dùng `authorize(PERMISSIONS.X)`. |
| **CON-03** | Không hardcode số nghiệp vụ | Mọi tham số (15 phút giữ chỗ, 7 ngày hoàn tiền...) phải đọc từ `system_settings`. |
| **CON-04** | Chuẩn hóa Response JSON | Mọi API thành công dùng `sendSuccess`/`sendCreated`/`sendNoContent`; ném lỗi qua `ApiError`. |
| **CON-05** | Validation bằng Zod | Dữ liệu request được validate nghiêm ngặt vào `req.validated.{body, query, params}`. |

### 2.6 Tài liệu hướng dẫn người dùng
| Loại tài liệu / Hướng dẫn | Đối tượng hướng tới | Nội dung / Định dạng |
| --- | --- | --- |
| **Hướng dẫn Onboarding** | Lập trình viên / Vận hành | Hướng dẫn cài đặt, cấu hình `.env` (`docs/huong-dan/onboarding.md`). |
| **Tài liệu Swagger API** | Đội ngũ tích hợp | Giao diện OpenAPI 3.0 xem và test API trực tiếp tại `/docs`. |
| **Kịch bản Demo Hội đồng** | Hội đồng đánh giá | Kịch bản trình bày luồng dữ liệu 30 phút (`docs/huong-dan/demo-hoi-dong.md`). |

### 2.7 Giả định và Phụ thuộc
| Mã ID | Giả định / Phụ thuộc | Ảnh hưởng nếu không đáp ứng | Đơn vị phụ trách |
| --- | --- | --- | --- |
| **ASM-01** | Cổng Webhook SePay hoạt động | Hóa đơn thanh toán VietQR không tự động chuyển trạng thái PAID. | Đội phát triển |
| **ASM-02** | Đồng bộ thời gian Server | Múi giờ hệ thống tính theo Giờ Việt Nam (ICT - UTC+7). | Đội vận hành |

---

## 3. Bối cảnh hệ thống và Quy trình nghiệp vụ

### 3.1 Sơ đồ Bối cảnh hệ thống

```mermaid
graph TD
    M[Hội viên] -->|Đăng ký, Đặt lớp, Thanh toán VietQR, Đánh giá| SCMS[Hệ thống Quản lý Trung tâm Thể thao - SCMS]
    SCMS -->|Xem lịch, Nhận kết quả PDF, Thông báo| M
    R[Nhân viên Lễ tân] -->|Tạo hội viên, Thu tiền mặt, Check-in| SCMS
    C[Huấn luyện viên] -->|Xem lịch dạy, Điểm danh, Lập tổng kết| SCMS
    CM[Quản lý trung tâm] -->|Phân quyền RBAC, Quản lý lớp, Đối soát, Báo cáo| SCMS
    SCMS -->|Nhận Webhook xác nhận chuyển khoản| SP[Cổng thanh toán VietQR SePay]
```

### 3.2 Danh mục Actor
| Mã Actor | Tên Actor | Mô tả chi tiết | Mục tiêu chính | Cấp độ truy cập |
| --- | --- | --- | --- | --- |
| **ACT-01** | Hội viên (Member) | Học viên tham gia tập luyện | Tìm lớp, mua khóa, xem lịch, nhận kết quả | Vai trò Hội viên (`MEMBER`) |
| **ACT-02** | Lễ tân (Receptionist) | Nhân viên trực quầy | Thu tiền mặt, check-in, hỗ trợ hội viên | Vai trò Nhân viên (`RECEPTIONIST`) |
| **ACT-03** | Huấn luyện viên (Coach) | Giảng viên hướng dẫn | Xem lịch dạy, điểm danh, tổng kết khóa | Vai trò Giảng dạy (`COACH`) |
| **ACT-04** | Quản lý trung tâm | Quản trị viên hệ thống | Cấu hình, phân quyền, đối soát, xem báo cáo | Vai trò Quản trị (`CENTER_MANAGER`) |
| **ACT-05** | Tác vụ Hệ thống (Worker) | Tiến trình chạy ngầm | Hết hạn hóa đơn, nhả chỗ, gửi thông báo | Nội bộ hệ thống |

### 3.3 Tổng quan quy trình nghiệp vụ
| Mã quy trình | Tên quy trình | Tác nhân kích hoạt | Actor chính | Kết quả đạt được |
| --- | --- | --- | --- | --- |
| **PRC-01** | Tạo khóa học mới | Quản lý định cấu hình lớp | Quản lý trung tâm | Khóa học (`GymClass`) và danh sách các buổi học (`ClassSession`) được sinh |
| **PRC-02** | Đăng ký khóa học online | Hội viên bấm chọn lớp | Hội viên | Hóa đơn (PENDING) được tạo, chỗ được giữ 15 phút |
| **PRC-03** | Thanh toán VietQR | Hội viên quét mã QR | Hội viên / SePay | Webhook tự động duyệt hóa đơn sang PAID, đăng ký thành BOOKED |
| **PRC-04** | Thu tiền mặt tại quầy | Hội viên nộp tiền mặt | Lễ tân | Biên lai tiền mặt được ghi nhận, hóa đơn PAID, đăng ký BOOKED |
| **PRC-05** | Điểm danh buổi học | Đến giờ học thực tế | Huấn luyện viên | Trạng thái có mặt/vắng mặt của từng học viên được lưu |
| **PRC-06** | Hoàn thành & Tổng kết khóa | Buổi học cuối kết thúc | Huấn luyện viên | Bảng tổng kết được công bố, hội viên nhận chứng nhận PDF |

### 3.4 Quy tắc nghiệp vụ (Business Rules)
| Mã quy tắc | Tên quy tắc nghiệp vụ | Diễn giải quy tắc | Quy trình liên quan |
| --- | --- | --- | --- |
| **BR-01** | Số buổi học theo Bộ môn | Số buổi của khóa học phải bằng đúng số buổi quy định của Bộ môn đó. | Tạo khóa học |
| **BR-02** | Trùng lịch Phòng & HLV | Các buổi học không được trùng phòng tập hoặc trùng giờ dạy của HLV. | Tạo/Sửa khóa học |
| **BR-03** | Học phí tính theo buổi còn lại | Học phí khóa học tự động giảm trừ tương ứng với số buổi chưa học khi đăng ký muộn. | Đặt khóa học |
| **BR-04** | Giữ chỗ 15 phút | Đăng ký online chỉ giữ chỗ trong 15 phút; quá hạn không thanh toán chỗ tự động bị nhả. | Đặt khóa học |
| **BR-11** | Xử lý chuyển khoản thiếu | Giao dịch chuyển thiếu tiền tự động tạo phiếu đối soát để hội viên thu bù. | Đối soát thanh toán |
| **BR-13** | Hoàn tiền thủ công | Hoàn tiền mặt/ngân hàng phải ghi nhận người lập, người duyệt và mã tham chiếu. | Quản lý hoàn tiền |
| **BR-22** | Khóa hạn điểm danh | Điểm danh buổi học tự động khóa sau khoảng thời gian quy định tại cấu hình. | Điểm danh |
| **BR-30** | Ràng buộc công bố tổng kết | Chỉ được công bố tổng kết khi lớp đã hoàn thành và tất cả các buổi đã được điểm danh. | Lập tổng kết khóa |

---

## 4. Yêu cầu chức năng

### 4.1 Quy ước viết yêu cầu
Yêu cầu chức năng tuân theo chuẩn: **Hệ thống phải [hành động nghiệp vụ] khi [điều kiện kích hoạt].**
* **Thang ưu tiên:** Cao (Core hệ thống), Trung bình (Nâng cao), Thấp (Tùy chọn).

### 4.2 Sơ đồ Use Case

```mermaid
graph LR
    subgraph CoreAuthentication [Xác thực & Hồ sơ]
        UC_Auth["Đăng nhập / Đăng ký"]
        UC_Profile["Quản lý Hồ sơ cá nhân"]
    end
    subgraph CourseManagement [Quản lý Khóa học]
        UC_CreateClass["Tạo Khóa học & Sinh lịch"]
        UC_BookClass["Tìm kiếm & Đăng ký Khóa học"]
        UC_Waitlist["Tham gia Hàng chờ (Waitlist)"]
    end
    subgraph PaymentReconciliation [Thanh toán & Đối soát]
        UC_PayOnline["Thanh toán VietQR & Webhook"]
        UC_PayCash["Thu tiền mặt tại quầy"]
        UC_Reconcile["Xử lý Hàng chờ Đối soát"]
    end
    subgraph AttendanceTraining [Điểm danh & Đánh giá]
        UC_CheckIn["Check-in Hội viên tại quầy"]
        UC_Attendance["Điểm danh từng buổi học"]
        UC_Summary["Công bố Bảng tổng kết khóa"]
    end

    Member["Hội viên"] --> UC_Auth
    Member --> UC_Profile
    Member --> UC_BookClass
    Member --> UC_PayOnline

    Coach["Huấn luyện viên"] --> UC_Attendance
    Coach --> UC_Summary

    Receptionist["Lễ tân"] --> UC_PayCash
    Receptionist --> UC_CheckIn

    Manager["Quản lý trung tâm"] --> UC_CreateClass
    Manager --> UC_Reconcile
```

### 4.3 Danh mục Use Case
| Mã Use Case | Tên Use Case | Actor chính | Mục tiêu Use Case | Ưu tiên |
| --- | --- | --- | --- | --- |
| **UC-UM-01** | Đăng ký tài khoản | Khách | Tạo tài khoản hội viên mới | Cao |
| **UC-UM-09** | Tạo tài khoản nhân viên | Quản lý trung tâm | Tạo tài khoản staff và gán vai trò | Cao |
| **UC-CB-02** | Tạo khóa học mới | Quản lý trung tâm | Thiết lập lớp, khung giờ và sinh lịch | Cao |
| **UC-CB-05** | Tìm kiếm & Xem lớp học | Hội viên | Lọc danh sách lớp theo bộ môn, HLV | Cao |
| **UC-PAY-01** | Đặt lớp & Thanh toán online | Hội viên | Tạo đơn hàng, giữ chỗ và lấy mã VietQR | Cao |
| **UC-PAY-06** | Thu tiền mặt tại quầy | Lễ tân | Duyệt hóa đơn nộp tiền mặt tại quầy | Cao |
| **UC-PAY-11** | Xử lý hàng chờ đối soát | Quản lý trung tâm | Khớp giao dịch ngân hàng sai nội dung/tiền | Cao |
| **UC-AT-02** | Điểm danh buổi học | Huấn luyện viên | Ghi nhận chuyên cần của lớp phụ trách | Cao |
| **UC-TR-05** | Lập & Công bố tổng kết | Huấn luyện viên | Đánh giá Đạt/Không đạt & xuất chứng nhận | Cao |
| **UC-RPT-02** | Xem báo cáo doanh thu | Quản lý trung tâm | Xem biểu đồ & chỉ số tài chính | Trung bình |

### 4.4 Đặc tả chi tiết Use Case trọng tâm

#### UC-PAY-01: Đặt lớp học & Thanh toán VietQR
* **Actor chính:** Hội viên (Member)
* **Điều kiện tiên quyết:** Hội viên đã đăng nhập; lớp học còn sức chứa và đang mở đăng ký.
* **Tác nhân kích hoạt:** Hội viên bấm nút "Đăng ký khóa học".
* **Luồng sự kiện chính:**
  1. Hội viên chọn một khóa học đang mở (`GymClass`).
  2. Hệ thống tự động tính học phí theo số buổi còn lại chưa học.
  3. Hệ thống tạo Hóa đơn `Invoice` (PENDING) và bản ghi đăng ký `ClassEnrollment` (PENDING_PAYMENT).
  4. Hệ thống hiển thị mã VietQR chứa đúng số tiền và nội dung chuyển khoản chuẩn.
  5. Hội viên dùng ứng dụng ngân hàng quét mã QR để chuyển tiền.
  6. SePay bắn webhook xác nhận chuyển khoản về `/api/v1/payments/sepay/webhook`.
  7. Hệ thống kiểm tra đúng số tiền và mã hóa đơn.
  8. Hệ thống chuyển `Invoice` sang PAID và `ClassEnrollment` sang BOOKED.
* **Luồng ngoại lệ (Hết hạn):** Nếu sau 15 phút hội viên không chuyển khoản, tác vụ chạy ngầm chuyển `Invoice` sang FAILED và `ClassEnrollment` sang CANCELLED để nhả chỗ cho người khác.

### 4.5 Danh mục Yêu cầu chức năng (FR Catalogue)
| Mã FR | Diễn giải yêu cầu chức năng | Nguồn / UC | Ưu tiên | Tiêu chí nghiệm thu |
| --- | --- | --- | --- | --- |
| **FR-AUTH-01** | Hệ thống phải xác thực người dùng bằng JWT Bearer Token. | UC-UM-11 | Cao | Token hợp lệ cho qua; hết hạn trả lỗi 401. |
| **FR-RBAC-01** | Hệ thống phải kiểm tra quyền động theo từng route API. | UC-UM-18 | Cao | Đủ quyền cho qua; thiếu quyền trả lỗi 403. |
| **FR-CLS-01** | Hệ thống phải tự động sinh các buổi học khi tạo khóa học mới. | UC-CB-02 | Cao | Sinh đủ số buổi, không bị trùng phòng/HLV. |
| **FR-PAY-01** | Hệ thống phải xử lý Webhook SePay chống lặp (Idempotent). | UC-PAY-14 | Cao | Gọi lặp webhook không bị cộng trùng tiền. |
| **FR-ATT-01** | Hệ thống phải ghi nhận điểm danh có mặt/vắng mặt từng buổi. | UC-AT-02 | Cao | Trạng thái chuyên cần được lưu chính xác. |
| **FR-SUM-01** | Hệ thống phải xuất chứng nhận PDF cho học viên hoàn thành khóa. | UC-TR-06 | Trung bình | File PDF chứa tên học viên, khóa học, kết quả. |

### 4.6 Yêu cầu chức năng theo Module

#### 4.6.1 Module A - Xác thực & Quản lý Tài khoản
| Mã FR | Chi tiết yêu cầu | Điều kiện tiên quyết | Kết quả đạt được | Ưu tiên |
| --- | --- | --- | --- | --- |
| **FR-A1** | Đăng ký tài khoản hội viên qua Email/SĐT | Chưa đăng nhập | Tài khoản mới tạo thuộc role `MEMBER` | Cao |
| **FR-A2** | Tạo tài khoản nhân viên bởi Quản lý | Quản lý đã đăng nhập | Tài khoản staff được khởi tạo kèm role chọn | Cao |
| **FR-A3** | Chỉnh sửa ma trận Vai trò & Phân quyền | Quản lý đã đăng nhập | Bảng `RolePermission` trong DB được cập nhật | Cao |

#### 4.6.2 Module B - Quản lý Khóa học & Tài nguyên
| Mã FR | Chi tiết yêu cầu | Điều kiện tiên quyết | Kết quả đạt được | Ưu tiên |
| --- | --- | --- | --- | --- |
| **FR-B1** | Quản lý danh mục Bộ môn, Loại phòng & Phòng tập | Quản lý đã đăng nhập | Dữ liệu danh mục được lưu chính xác | Cao |
| **FR-B2** | Tạo khóa học mới theo lịch tuần | Phòng & HLV hợp lệ | `GymClass` và mảng `ClassSession` được khởi tạo | Cao |
| **FR-B3** | Đổi giờ học hoặc đổi HLV phụ trách buổi học | Khóa học đang mở | Buổi học được cập nhật kèm lịch sử thay đổi | Cao |

#### 4.6.3 Module C - Đăng ký, Thanh toán & Đối soát
| Mã FR | Chi tiết yêu cầu | Điều kiện tiên quyết | Kết quả đạt được | Ưu tiên |
| --- | --- | --- | --- | --- |
| **FR-C1** | Tạo đơn hàng đặt khóa & giữ chỗ 15 phút | Khóa học còn chỗ | Hóa đơn PENDING tạo, chỗ được giữ | Cao |
| **FR-C2** | Xử lý Webhook thanh toán VietQR SePay | Webhook đúng API key | Hóa đơn sang PAID, đăng ký sang BOOKED | Cao |
| **FR-C3** | Quản lý hàng chờ đối soát giao dịch lỗi | Có giao dịch sai tiền | Phiếu `ReconciliationCase` được tạo để xử lý | Cao |

#### 4.6.4 Module D - Điểm danh, Nhận xét & Tổng kết
| Mã FR | Chi tiết yêu cầu | Điều kiện tiên quyết | Kết quả đạt được | Ưu tiên |
| --- | --- | --- | --- | --- |
| **FR-D1** | Check-in hội viên tại quầy | Đã đăng ký khóa hợp lệ | Bản ghi `CheckIn` được tạo | Cao |
| **FR-D2** | Điểm danh buổi học & chấm sao nhận xét | Buổi học đã đến giờ | Bản ghi `Attendance` được lưu | Cao |
| **FR-D3** | Công bố bảng tổng kết khóa & xuất PDF | Khóa học đã kết thúc | `CourseSummary` công bố, mở xuất PDF | Trung bình |

#### 4.6.5 Module E - Báo cáo Phân tích & Nhật ký
| Mã FR | Chi tiết yêu cầu | Điều kiện tiên quyết | Kết quả đạt được | Ưu tiên |
| --- | --- | --- | --- | --- |
| **FR-E1** | Biểu đồ báo cáo doanh thu theo kỳ & nhóm | Quản lý đã đăng nhập | Trả về tập dữ liệu & hỗ trợ xuất Excel/PDF | Trung bình |
| **FR-E2** | Ghi nhật ký thao tác các hành vi quan trọng | Thao tác trên hệ thống | Bản ghi `AuditLog` được lưu bền vững | Cao |

---

## 5. Yêu cầu giao diện bên ngoài

### 5.1 Giao diện người dùng (User Interfaces)
Toàn bộ giao diện người dùng phải tuân thủ nghiêm ngặt chuẩn thiết kế **Ant Design v6** và Tài liệu Thiết kế SCMS (`DESIGN.md`).
| Mã UI | Tên màn hình / Đường dẫn | Actor chính | Diễn giải thiết kế & Quy tắc | Tài liệu tham chiếu |
| --- | --- | --- | --- | --- |
| **UI-01** | Đăng nhập / Đăng ký (`/auth`) | Khách | Giao diện dual-panel, form dọc chuẩn AntD | `AuthLayout.jsx` |
| **UI-02** | Trang Tổng quan (`/dashboard`) | Mọi vai trò | Thẻ chỉ số nhanh, lối tắt chức năng theo role | `DashboardPage.jsx` |
| **UI-03** | Danh sách khóa học (`/courses`) | Hội viên | Lưới khóa học có bộ lọc, badge giảm giá buổi | `CourseListPage.jsx` |
| **UI-04** | Thanh toán VietQR (`/payments`) | Hội viên | Modal hiển thị QR SePay, đồng hồ đếm ngược 15p | `PaymentCheckoutPage.jsx` |
| **UI-05** | Báo cáo & Doanh thu (`/reports`) | Quản lý | Biểu đồ tabbed, nút xuất file Excel/PDF/CSV | `ReportsPage.jsx` |

### 5.2 Giao diện phần cứng
* Card mạng TCP/IP chuẩn.
* Hỗ trợ thiết bị quét mã QR 2D (USB/Bluetooth) phục vụ quét mã check-in tại quầy lễ tân.

### 5.3 Giao diện phần mềm
| Mã giao diện | Dịch vụ bên ngoài | Dữ liệu trao đổi | Giao thức / Định dạng | Xử lý sự cố khi lỗi |
| --- | --- | --- | --- | --- |
| **INT-01** | SePay Webhook API | Số tiền, nội dung, mã giao dịch | HTTPS POST JSON | Đưa vào hàng chờ đối soát để duyệt tay |
| **INT-02** | Máy chủ Email SMTP | Token xác minh, link đặt lại mật khẩu | SMTPS / Email | Ghi log lỗi, cho phép người dùng bấm gửi lại |

### 5.4 Giao diện truyền thông
* **Giao thức truyền tải:** HTTPS với mã hóa TLS 1.2+ cho toàn bộ giao tiếp client-server.
* **Định dạng dữ liệu:** `application/json` cho API RESTful; `multipart/form-data` khi tải ảnh.

---

## 6. Yêu cầu dữ liệu

### 6.1 Tổng quan dữ liệu
Mô hình CSDL quan hệ của SCMS gồm 5 miền chức năng chính:
1. **Miền Xác thực & Tài khoản:** `User`, `Role`, `Permission`, `RolePermission`, `EmailVerificationToken`.
2. **Miền Danh mục & Khóa học:** `Subject`, `Room`, `RoomType`, `OperatingFrame`, `GymClass`, `ClassSession`, `ClassWaitlist`.
3. **Miền Đăng ký & Tài chính:** `ClassEnrollment`, `MembershipPlan`, `Membership`, `Invoice`, `Payment`, `PaymentWebhookLog`, `ReconciliationCase`, `Refund`.
4. **Miền Điểm danh & Đánh giá:** `CheckIn`, `Attendance`, `SessionFeedback`, `CourseSummary`, `CourseSummaryItem`, `CourseRating`.
5. **Miền Hệ thống:** `SystemSetting`, `AuditLog`, `Notification`, `LoginThrottle`.

### 6.2 Thực thể và Thuộc tính cốt lõi
Các thực thể chính được trích xuất từ `schema.prisma`:

```
User (id, email, phone, passwordHash, fullName, status, roleId, creditBalance, tokenVersion)
Role (id, code, name, description, isSystem, isDefault)
GymClass (id, name, subjectId, roomId, coachId, capacity, price, startsOn, endsOn, status)
Invoice (id, code, userId, amount, status, channel, expiresAt, paidAt, kind, classId)
Attendance (id, sessionId, memberId, status, markedById, markedAt)
CourseSummary (id, classId, authorId, status, publishedAt, revision)
```

### 6.3 Từ điển dữ liệu (Data Dictionary)
| Tên trường | Thực thể | Kiểu dữ liệu / Độ dài | Cho phép Null? | Ràng buộc & Quy tắc nghiệp vụ |
| --- | --- | --- | --- | --- |
| `email` | User | VarChar(191) | Có | Index duy nhất (Unique) |
| `passwordHash` | User | VarChar(255) | Không | Mã hóa Argon2 / Bcrypt |
| `price` | GymClass | Int | Không | Mặc định 0; số nguyên không âm |
| `code` | Invoice | VarChar(50) | Không | Mã hóa đơn duy nhất (VD: `INV123456`) |
| `status` | Invoice | Enum | Không | Các giá trị: `PENDING`, `PAID`, `FAILED`, `REFUNDED` |

### 6.4 Sơ đồ mối quan hệ dữ liệu (ERD)

```mermaid
erDiagram
    Role ||--o{ User : "gán"
    Role ||--o{ RolePermission : "chứa"
    Permission ||--o{ RolePermission : "kết nối"
    Subject ||--o{ GymClass : "phân loại"
    Room ||--o{ GymClass : "chứa"
    User ||--o{ GymClass : "giảng dạy"
    GymClass ||--o{ ClassSession : "sinh lịch"
    GymClass ||--o{ ClassEnrollment : "nhận đăng ký"
    User ||--o{ ClassEnrollment : "thuộc về"
    GymClass ||--o{ Invoice : "tính phí"
    User ||--o{ Invoice : "thanh toán"
    Invoice ||--o{ Payment : "ghi nhận thu"
    ClassSession ||--o{ Attendance : "điểm danh"
    GymClass ||--o| CourseSummary : "tạo tổng kết"
    CourseSummary ||--o{ CourseSummaryItem : "kết quả"
```

### 6.5 Kiểm tra tính toàn vẹn và Validation
* **Ràng buộc Duy nhất (Unique):** `User.email`, `User.phone`, `Role.code`, `Invoice.code`, bộ ghép `(classId, memberId)` trong `ClassEnrollment`.
* **Toàn vẹn Khóa ngoại:** Thiết lập chế độ Restrict/Cascade nghiêm ngặt trong Prisma Schema.
* **Validation đầu vào:** Sử dụng các Zod Schema parse dữ liệu tại tầng Middleware (`validate.middleware.js`).

### 6.6 Lưu trữ, Sao lưu và Phục hồi
* **Lưu trữ Nhật ký thao tác:** Các bản ghi `AuditLog` và `Invoice` được lưu trữ vĩnh viễn phục vụ đối soát tài chính.
* **Sao lưu định kỳ:** CSDL MySQL được tự động dump định kỳ hàng ngày vào giờ thấp điểm.

### 6.7 Migration và Dữ liệu khởi tạo (Seed)
* Các script Seed (`npm run db:seed`) tự động nạp đầy đủ ma trận quyền hệ thống, các role mặc định (`MEMBER`, `COACH`, `CENTER_MANAGER`, `RECEPTIONIST`), các tham số `SystemSetting` và khung giờ hoạt động demo.

---

## 7. Yêu cầu phi chức năng

### 7.1 Hiệu năng (Performance)
| Mã NFR | Diễn giải yêu cầu | Tải mục tiêu / Chỉ số | Phương pháp kiểm tra | Ưu tiên |
| --- | --- | --- | --- | --- |
| **NFR-PF-01** | Thời gian phản hồi API REST | 95% số request API phản hồi < 200ms | Kiểm thử tải (k6 / Autocannon) | Cao |
| **NFR-PF-02** | Độ trễ truy vấn CSDL | Các truy vấn có Index xử lý < 50ms | Log truy vấn Prisma | Cao |

### 7.2 Bảo mật (Security)
| Mã NFR | Diễn giải yêu cầu | Tải mục tiêu / Chỉ số | Phương pháp kiểm tra | Ưu tiên |
| --- | --- | --- | --- | --- |
| **NFR-SC-01** | Lưu trữ Mật khẩu | Mã hóa bằng thuật toán Bcrypt/Argon2 mạnh | Soi mã nguồn (Code Audit) | Cao |
| **NFR-SC-02** | Xác thực JWT vô trạng thái | Kiểm tra `tokenVersion` trên từng request | Kiểm thử Integration Test | Cao |
| **NFR-SC-03** | Chống SQL Injection | Không nối chuỗi SQL thô; dùng Prisma ORM | Quét bảo mật tĩnh | Cao |

### 7.3 Quyền riêng tư và Bảo vệ dữ liệu
* Ghi chú sức khỏe và thông tin liên hệ cá nhân của hội viên được bảo vệ nghiêm ngặt, chỉ HLV được phân công mới xem được khi hội viên bật `shareWithCoach`.

### 7.4 Độ tin cậy và Sẵn sàng
* **Mục tiêu độ sẵn sàng:** Đạt 99.5% uptime trong thời gian trung tâm hoạt động.
* **Cách ly lỗi:** Sự cố xử lý Webhook thanh toán được ném vào hàng chờ đối soát, không gây sập ứng dụng API chính.

### 7.5 Khả năng sử dụng và Giao diện
* Hỗ trợ đầy đủ 2 chế độ màu Sáng/Tối (Light & Dark mode) thông qua hệ thống biến CSS (`--scms-*`).
* Nút bấm và ô nhập liệu có chiều cao tiêu chuẩn (tối thiểu 44px) hỗ trợ thao tác cảm ứng dễ dàng.

### 7.6 Tương thích và Đa nền tảng
* Tương thích hoàn hảo trên các trình duyệt Chrome, Safari, Edge, Firefox.
* Giao diện Responsive co giãn mượt mà từ màn hình di động 320px đến màn hình siêu rộng 1600px+.

### 7.7 Khả năng bảo trì
* Kiến trúc MVC dạng Module rõ ràng (`core/be/src/modules/<tên_module>/`).
* Tuân thủ quy chuẩn linter ESLint và Prettier cho cả 2 workspace Backend và Frontend.

### 7.8 Khả năng mở rộng
* Tầng ứng dụng Node.js thiết kế vô trạng thái (Stateless), cho phép nhân bản để mở rộng theo chiều ngang đằng sau Nginx Reverse Proxy.

### 7.9 Sao lưu và Phục hồi
* RPO (Recovery Point Objective): < 24 giờ.
* RTO (Recovery Time Objective): < 2 giờ.

### 7.10 Tuân thủ quy chuẩn
* Tuân thủ 100% quy chuẩn commit Conventional Commits.

---

## 8. Phân quyền và Kiểm soát truy cập

### 8.1 Danh mục Vai trò (Role Catalogue)
| Mã Vai trò | Tên Vai trò | Mô tả vai trò | Vòng đời tài khoản / Ghi chú |
| --- | --- | --- | --- |
| **ROL-01** | `MEMBER` | Vai trò Hội viên mặc định | Tự động gán khi tài khoản tự đăng ký (`isDefault: true`). |
| **ROL-02** | `COACH` | Vai trò Huấn luyện viên | Quản lý khởi tạo; được phân công dạy các khóa học. |
| **ROL-03** | `RECEPTIONIST` | Vai trò Nhân viên Lễ tân | Quản lý khởi tạo; có quyền thu tiền mặt & check-in quầy. |
| **ROL-04** | `CENTER_MANAGER` | Vai trò Quản lý trung tâm | Quyền hạn quản trị tối cao (`isSystem: true`). |

### 8.2 Ma trận phân quyền (Permission Matrix)

| Module / Action | MEMBER | COACH | RECEPTIONIST | CENTER_MANAGER |
| --- | --- | --- | --- | --- |
| `user.read` / `user.create` | - | - | - | **X** |
| `role.read` / `role.update` | - | - | - | **X** |
| `class.read` / `class.enroll_self` | **X** | **X** | **X** | **X** |
| `class.create` / `class.update` | - | - | - | **X** |
| `attendance.record` | - | **X** | - | **X** |
| `attendance.check_in` | - | - | **X** | **X** |
| `payment.checkout` | **X** | - | - | **X** |
| `payment.record_cash` | - | - | **X** | **X** |
| `payment.reconcile` | - | - | - | **X** |
| `course_summary.manage_assigned` | - | **X** | - | **X** |
| `report.view` | - | - | - | **X** |

### 8.3 Quy tắc ủy quyền
Xác thực phân quyền được thực thi tự động qua middleware Express `authorize(...permissionCodes)`:
```javascript
router.get('/reports/revenue', authenticate, authorize(PERMISSIONS.REPORT_VIEW), controller.getDashboard);
```

---

## 9. Luồng công việc và Quản lý trạng thái

### 9.1 Sơ đồ luồng trạng thái

```mermaid
stateDiagram-v2
    [*] --> PENDING : Tạo đơn hàng đặt khóa
    PENDING --> PAID : Nhận thanh toán (SePay/Tiền mặt)
    PENDING --> FAILED : Quá hạn 15 phút
    PAID --> REFUNDED : Hủy khóa hoàn tiền
    FAILED --> [*]
    PAID --> [*]
    REFUNDED --> [*]
```

### 9.2 Vòng đời thực thể và Chuyển đổi trạng thái
| Tên thực thể | Trạng thái hiện tại | Sự kiện / Điều kiện kích hoạt | Trạng thái tiếp theo | Ràng buộc nghiệp vụ |
| --- | --- | --- | --- | --- |
| **Invoice** | `PENDING` | Nhận đủ tiền chuyển khoản/tiền mặt | `PAID` | Không thể sửa sau khi đã thanh toán |
| **Invoice** | `PENDING` | Tác vụ ngầm quét hết hạn 15p | `FAILED` | Nhả chỗ cho người khác |
| **ClassEnrollment** | `PENDING_PAYMENT` | Hóa đơn chuyển sang PAID | `BOOKED` | Xác nhận học viên chính thức |
| **GymClass** | `OPEN` | Buổi học cuối cùng kết thúc | `COMPLETED` | Kích hoạt tạo bản nháp tổng kết |
| **CourseSummary** | `DRAFT` | HLV nhập điểm & công bố | `PUBLISHED` | Khóa sửa trừ khi được Mở lại |

### 9.3 Thông báo và Tác vụ định kỳ (Worker)
| Mã Worker | Tác nhân kích hoạt | Đối tượng nhận | Kênh thông báo | Nội dung / Tần suất | Xử lý khi thất bại |
| --- | --- | --- | --- | --- | --- |
| **JOB-01** | Tiến trình quét Hóa đơn hết hạn | Hệ thống | In-App / Nội bộ | Thường trực mỗi phút 1 lần để hủy đơn 15p quá hạn | Thử lại ở chu kỳ tiếp theo |
| **JOB-02** | Tiến trình Outbox thông báo lớp | Hội viên | Notification / Email | Gửi thông báo khi lớp bị dời giờ/hủy buổi | Thử lại qua hàng chờ Outbox |

---

## 10. Yêu cầu Báo cáo và Phân tích

### 10.1 Danh mục Báo cáo
| Mã Báo cáo | Tên Báo cáo | Đối tượng xem | Tham số bộ lọc | Định dạng xuất | Tần suất |
| --- | --- | --- | --- | --- | --- |
| **RPT-01** | Báo cáo Doanh thu thuần | Quản lý | `from`, `to`, `groupBy`, `compare` | Biểu đồ, XLSX, PDF, CSV | Theo yêu cầu |
| **RPT-02** | Báo cáo Hội viên & Đăng ký | Quản lý | `from`, `to`, `classId` | Biểu đồ, XLSX, PDF, CSV | Theo yêu cầu |
| **RPT-03** | Báo cáo Tổng kết khóa học | Quản lý | `from`, `to`, `coachId`, `subjectId` | Bảng dữ liệu, XLSX | Theo yêu cầu |

### 10.2 Định nghĩa chỉ số và Công thức KPI
* **Công thức Doanh thu thuần (Net Revenue):**
  $$\text{Doanh thu thuần} = \sum \text{Hóa đơn đã thanh toán} - \sum \text{Các khoản hoàn tiền đã hoàn thành}$$
* **Công thức Tỷ lệ lấp đầy lớp (Fill Rate):**
  $$\text{Tỷ lệ lấp đầy (\%)} = \left( \frac{\text{Tổng lượt đăng ký BOOKED}}{\text{Tổng sức chứa của các lớp}} \right) \times 100$$
* **Công thức Tỷ lệ chuyên cần (Attendance Rate):**
  $$\text{Chuyên cần (\%)} = \left( \frac{\text{Số buổi có mặt}}{\text{Tổng số buổi} - \text{Số buổi nghỉ có phép}} \right) \times 100$$

---

## 11. Xử lý lỗi và Nhật ký thao tác (Audit Log)

### 11.1 Xử lý lỗi và Ngoại lệ
Mọi phản hồi lỗi API đều tuân thủ định dạng JSON chuẩn hóa duy nhất:
```json
{
  "success": false,
  "code": "BUSINESS_RULE_VIOLATION",
  "message": "Lớp học đã đủ số lượng học viên.",
  "details": []
}
```

### 11.2 Nhật ký thao tác (Audit Trail)
Thực thể `AuditLog` lưu trữ các hành vi quản trị quan trọng:
| Mã Audit | Hành vi được ghi lại | Actor thực hiện | Dữ liệu được ghi nhận | Thời hạn lưu trữ |
| --- | --- | --- | --- | --- |
| **AUD-01** | Khoá / Mở khoá tài khoản | Quản lý | `userId`, `targetStatus`, `reason`, IP | Vĩnh viễn |
| **AUD-02** | Mở lại bản tổng kết khóa | Quản lý | `summaryId`, `reason`, IP | Vĩnh viễn |
| **AUD-03** | Thu tiền mặt thủ công tại quầy | Lễ tân | `invoiceId`, `amount`, `actorId` | Vĩnh viễn |

---

## 12. Nghiệm thu và Kiểm tra yêu cầu

### 12.1 Phương pháp kiểm tra
Việc kiểm tra chất lượng hệ thống áp dụng chiến lược 3 tầng:
1. **Kiểm thử Đơn vị & Tích hợp:** Bộ test Vitest (`npm test -w @scms/be`).
2. **Kiểm thử Giao diện E2E:** Bộ test Playwright tự động chạy trên trình duyệt (`npm run test:e2e`).
3. **Kịch bản Preflight Hội đồng:** Script tự động khởi tạo dữ liệu chuẩn bị bảo vệ (`npm run demo:prepare`).

### 12.2 Tiêu chí nghiệm thu (Acceptance Criteria)
| Mã AC | Yêu cầu liên quan | Tiêu chí nghiệm thu cụ thể | Phương pháp kiểm tra | Kết quả |
| --- | --- | --- | --- | --- |
| **AC-01** | FR-PAY-01 | Webhook duyệt hóa đơn pending sang PAID dưới 2 giây. | Test E2E tự động | Đạt |
| **AC-02** | FR-ATT-01 | HLV điểm danh và xem ngay tỷ lệ chuyên cần thời gian thực. | Test thủ công & E2E | Đạt |
| **AC-03** | FR-SUM-01 | Bản tổng kết công bố cho phép học viên tải ngay file PDF. | Test E2E `sprint3` | Đạt |

### 12.3 Ma trận truy xuất nguồn gốc (Traceability Matrix)
| Mã Yêu cầu | Mục tiêu Nghiệp vụ | Mã Use Case | Component Thiết kế | Mã Test Case | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **FR-AUTH-01** | Truy cập an toàn | UC-UM-11 | `auth.middleware.js` | `auth.test.js` | Hoàn thành |
| **FR-CLS-01** | Xếp lịch tự động | UC-CB-02 | `class.service.js` | `class.test.js` | Hoàn thành |
| **FR-PAY-01** | Thanh toán tự động | UC-PAY-14 | `sepay.service.js` | `sepay.test.js` | Hoàn thành |
| **FR-SUM-01** | Chứng nhận kết quả | UC-TR-05 | `course-summary.service.js` | `course-summary.test.js` | Hoàn thành |

---

## 13. Phụ lục

### 13.1 Phụ lục A - Sơ đồ bổ sung

```mermaid
graph LR
    subgraph Frontend [Giao diện React 19]
        Router[React Router]
        Query[TanStack Query]
        Form[Form Ant Design v6]
    end
    subgraph Backend [Máy chủ Express 5 Node.js]
        AuthMW[Middleware Xác thực & RBAC]
        ValidateMW[Middleware Validate Zod]
        Services[Lớp Service Nghiệp vụ]
    end
    subgraph Storage [Lưu trữ]
        DB[(CSDL MySQL 8)]
    end

    Router --> Query
    Query --> AuthMW
    AuthMW --> ValidateMW
    ValidateMW --> Services
    Services --> DB
```

### 13.2 Phụ lục B - Danh mục Vấn đề tồn đọng
| Mã Vấn đề | Mô tả vấn đề | Ảnh hưởng | Đơn vị phụ trách | Giải pháp dự kiến | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| **ISS-01** | Lịch bảo vệ chính thức của hội đồng | Tài liệu | Nhóm trưởng Nhóm 4 | Theo lịch thông báo của nhà trường | Mở |

### 13.3 Phụ lục C - Thuật ngữ chuyên ngành
* **Học phí giảm trừ theo buổi (Pro-rated Price):** Học phí khóa học được tính toán tự động dựa trên số buổi học thực tế còn lại tại thời điểm hội viên bấm đăng ký.
* **Cửa sổ giữ chỗ Waitlist (Waitlist Offer):** Khoảng thời gian hệ thống ưu tiên cho hội viên đầu tiên trong hàng chờ đăng ký khi có học viên khác hủy chỗ.

### 13.4 Phụ lục D - Yêu cầu thay đổi & Loại trừ phạm vi
| Mã CR | Mô tả thay đổi / Loại trừ | Tác nhân yêu cầu | Phân tích ảnh hưởng | Quyết định | Phiên bản |
| --- | --- | --- | --- | --- | --- |
| **CR-01** | Loại bỏ các gói tự tập gym cũ để tập trung mô hình khóa học | Đội ngũ dự án | Tối ưu hóa miền dữ liệu tập trung vào lớp học & lịch buổi | Đã duyệt | 1.0.0 |
| **CR-02** | Hoãn tính năng AI (Flow 5 & Flow 6) sang giai đoạn sau | Đội ngũ dự án | Loại trừ AI Workout Recommendation & AI Chatbot khỏi phạm vi bản hiện tại để hoàn thiện 100% vận hành cốt lõi | Đã duyệt | 1.0.0 |

---
**Hết tài liệu**
