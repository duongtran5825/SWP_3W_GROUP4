# Đặc tả hồ sơ tổng kết đánh giá và báo cáo

S3-13 mô tả hợp đồng API và mô hình dữ liệu của các luồng hồ sơ, tổng kết, đánh giá và báo cáo. Nội dung được đối chiếu với mã nguồn hiện hành để tích hợp, kiểm thử và demo. [Kịch bản S3-10](s3-10-mo-hinh-khoa-hoc-va-demo.md) hướng dẫn thứ tự trình bày.

## Quy ước chung

Các đường dẫn bên dưới tương đối với `API_PREFIX`, mặc định là `/api/v1`. API yêu cầu Bearer token. Quyền trong bảng là điều kiện ở router. Backend còn kiểm tra chính chủ, phạm vi giảng dạy hoặc trạng thái nghiệp vụ tùy thao tác. Phản hồi JSON đặt kết quả tại `data`; danh sách phân trang trả thêm `meta`. Ảnh và file tải xuống trả dữ liệu nhị phân hay văn bản trực tiếp. Xem [quy ước API](api-convention.md) và [ma trận phân quyền](rbac-dong.md).

## Hồ sơ hội viên và huấn luyện viên

| Endpoint | Quyền | Dữ liệu và phạm vi |
| --- | --- | --- |
| `GET /me/member-profile` · `PUT /me/member-profile` | `MEMBER_PROFILE_READ_OWN` khi đọc, `MEMBER_PROFILE_UPDATE_OWN` khi ghi | Hồ sơ của chủ token. Các trường gồm ngày sinh, giới tính, chiều cao, cân nặng, mục tiêu, trình độ, ghi chú sức khỏe, liên hệ khẩn cấp và `shareWithCoach`. |
| `GET /members/:id/profile` · `PUT /members/:id/profile` | `MEMBER_READ` khi đọc, `MEMBER_UPDATE` khi ghi | Nhân viên xem hoặc cập nhật hồ sơ tập luyện của người dùng được chọn. Cùng validation với hồ sơ chính chủ. |
| `GET /me/coach-profile` · `PUT /me/coach-profile` | `COACH_PROFILE_UPDATE_OWN` | Hồ sơ HLV của chủ token. Cho cập nhật giới thiệu, kinh nghiệm, chứng chỉ, email/SĐT công khai, Zalo và `showContact`. Giới thiệu tuân theo `COACH_BIO_MAX_LENGTH`. |
| `GET/PUT /me/coach-profile/avatar` · `GET/PUT /me/coach-profile/cover` | `COACH_PROFILE_UPDATE_OWN` | Xem hoặc gửi ảnh JPG/PNG/WebP tối đa 2 MiB; gửi nội dung ảnh trực tiếp với `Content-Type` tương ứng. Backend chuẩn hóa ảnh thành WebP; cạnh tối đa là 512 px cho avatar và 1600 px cho cover. |
| `GET /coaches` · `GET /coaches/:id` · `GET /coaches/subjects` · `GET /coaches/:id/avatar` · `GET /coaches/:id/cover` | `COACH_PROFILE_READ` | Danh bạ chỉ gồm HLV đang hoạt động, có quyền xem lịch dạy và có bộ môn đang hoạt động. Danh sách hỗ trợ `search`, `subjectId`, `page` và `pageSize`. Thông tin liên hệ chỉ xuất hiện khi `showContact` bật. |
| `GET /coach/members` · `GET /coach/members/:id` | `MEMBER_PROFILE_VIEW_ASSIGNED` | Danh sách trả danh tính và liên hệ cơ bản trong phạm vi phân công, hỗ trợ tìm qua `q`. Chi tiết trả lớp, chuyên cần thuộc các buổi đã dạy và kết quả đã công bố do HLV đó phụ trách. |

Khi đọc chi tiết học viên, backend xét buổi không hủy, HLV của từng buổi và khoảng thời gian hội viên có đăng ký. Đăng ký đang chờ thanh toán không cấp phạm vi truy cập. Với khóa đã kết thúc, phạm vi lịch sử dựa trên buổi thực dạy và cấu hình `COACH_MEMBER_VIEW_DAYS`. Hội viên ngoài phạm vi trả `403`.

`trainingProfile` chỉ có khi hội viên đồng ý chia sẻ qua `shareWithCoach`. Khi tắt chia sẻ, HLV trong phạm vi vẫn xem được danh tính cơ bản, lớp, chuyên cần và kết quả được phép. Audit khi lưu hồ sơ ghi tên trường thay đổi.

Nguồn triển khai: [router hồ sơ](../../core/be/src/modules/profile/profile.routes.js), [danh bạ HLV](../../core/be/src/modules/profile/coach-directory.service.js), [phạm vi phân công](../../core/be/src/modules/profile/coach-member-scope.service.js) và [dữ liệu chi tiết học viên](../../core/be/src/modules/profile/coach-members.service.js).

## Tổng kết và đánh giá khóa học

| Endpoint | Quyền | Hợp đồng |
| --- | --- | --- |
| `GET /course-summaries` · `GET /classes/:id/summary` | `COURSE_SUMMARY_MANAGE_ASSIGNED` hoặc `COURSE_SUMMARY_VIEW_ALL` | HLV xem bản mình được giao. Quyền xem toàn bộ cho phép đọc các bản khác. Danh sách hỗ trợ `q`, `status` và phân trang. |
| `PUT /classes/:id/summary/items/:itemId` | `COURSE_SUMMARY_MANAGE_ASSIGNED` | HLV được giao lưu nháp với `result` là `PASS` hoặc `NOT_PASSED`, `progress` nguyên từ 1 đến 5, `comment` và `nextCourse`. Bắt buộc có nhận xét nếu kết quả khác gợi ý. |
| `POST /classes/:id/summary/publish` | `COURSE_SUMMARY_MANAGE_ASSIGNED` | Công bố khi lớp `COMPLETED`, bản đang `DRAFT`, có học viên và mọi mục đều đủ kết quả, tiến bộ. Nếu còn buổi chưa điểm danh, API trả `409` kèm danh sách ID mục cần xác nhận; gửi `acknowledgeMissingAttendance: true` để xác nhận. |
| `POST /classes/:id/summary/reopen` | `COURSE_SUMMARY_REOPEN` | Yêu cầu `reason`. Đưa bản `PUBLISHED` về `DRAFT` và ghi audit. |
| `GET /me/course-results` · `GET /me/course-results/:id/pdf` | `COURSE_SUMMARY_READ_OWN` | Chủ token chỉ thấy kết quả đã công bố của mình. ID ở đường dẫn PDF là ID `CourseSummaryItem`. |
| `GET /classes/:id/ratings/me` · `POST /classes/:id/ratings` · `PUT /classes/:id/ratings` | `COURSE_RATING_WRITE_OWN` | Xem trạng thái và hạn sửa đánh giá của mình, tạo hoặc cập nhật `courseStars`, `coachStars` từ 1 đến 5 và `comment`. Một đánh giá cho mỗi hội viên mỗi lớp. |
| `GET /coaches/:id/ratings` | `COACH_PROFILE_READ`, `COURSE_SUMMARY_MANAGE_ASSIGNED` hoặc `COURSE_RATING_MODERATE` | Trả danh sách và điểm trung bình trong `meta.averages`. Danh tính đầy đủ dành cho người có quyền kiểm duyệt. |
| `GET /course-ratings/coaches` · `PATCH /course-ratings/:id/moderation` | `COURSE_RATING_MODERATE` | Lấy danh sách HLV có đánh giá, ẩn hoặc hiện nhận xét với `hidden` và `reason`. Điểm sao giữ nguyên. |

Backend tính chuyên cần theo các buổi đã kết thúc, chưa hủy và bắt đầu từ thời điểm đăng ký. Tỷ lệ bằng số buổi có mặt chia cho tổng số buổi đủ điều kiện sau khi trừ buổi nghỉ có phép. Buổi chưa điểm danh vẫn nằm trong mẫu số; mẫu số bằng 0 trả 0%. Mức gợi ý đạt lấy từ `COURSE_PASS_MIN_ATTENDANCE_PERCENT`.

Công bố lưu snapshot, tăng `revision` và tạo sự kiện thông báo trong cùng transaction. Bản đã công bố khóa chỉnh sửa; khi mở lại, kết quả và PDF tạm ẩn đối với hội viên. Sau khi công bố lại, kết quả xuất hiện với snapshot mới.

Hội viên được đánh giá nếu có mục tổng kết và còn trong thời hạn `COURSE_RATING_WINDOW_DAYS` tính từ khi buổi cuối chưa hủy kết thúc. Điều kiện đánh giá áp dụng cả khi bản tổng kết vẫn là nháp. Với người xem thường, API dùng tên viết tắt và trả nội dung nhận xét đã ẩn là `null`. Nội dung và danh tính đầy đủ vẫn có trong phạm vi kiểm duyệt.

Nguồn triển khai: [router tổng kết và đánh giá](../../core/be/src/modules/course-summary/course-summary.routes.js), [vòng đời tổng kết](../../core/be/src/modules/course-summary/course-summary.service.js) và [đánh giá](../../core/be/src/modules/course-summary/course-rating.service.js).

## Báo cáo và file xuất

Để mở `/reports`, tài khoản cần `REPORT_VIEW` hoặc `COURSE_SUMMARY_VIEW_ALL` theo [cấu hình route](../../core/fe/src/router/routeRegistry.jsx). Trên [trang báo cáo](../../core/fe/src/pages/reports/ReportsPage.jsx), người dùng thấy tối đa bốn mục theo quyền. Doanh thu và Hội viên cho tải PDF, Excel và CSV. Hiệu suất lớp dùng báo cáo tổng kết và chỉ cho tải Excel. Đối soát thanh toán cần `PAYMENT_RECONCILE`, đọc danh sách phân trang từ `GET /reconciliations` và có nút **Làm mới** riêng. Mục này không dùng bộ lọc ngày hay nút xuất của ba báo cáo kia. Liên kết **Nhật ký hệ thống** chỉ hiện khi có `AUDIT_READ`.

Các khoảng nhanh 7, 30, 90 ngày, tháng này và năm nay đều tính đến hôm nay theo giờ Việt Nam. [Hàm chọn kỳ mặc định](../../core/fe/src/pages/reports/reportValues.js) nhóm theo ngày cho khoảng tối đa 90 ngày tính cả hai đầu, theo tháng khi dài hơn. Khi so sánh doanh thu, giao diện gửi `compare=previous`.

| Nhóm | Endpoint và quyền | Kỳ và cách tính |
| --- | --- | --- |
| Tổng kết khóa | `GET /reports/course-summaries`, `GET /reports/course-summaries/filters`, `GET /reports/course-summaries/export` · `COURSE_SUMMARY_VIEW_ALL` | Lọc `from`, `to` theo ngày của buổi cuối chưa hủy, thêm `coachId` hoặc `subjectId` khi cần. Tỷ lệ công bố là số bản `PUBLISHED` chia cho tổng số bản trong bộ lọc. Chuyên cần lấy snapshot khi có bản công bố đã chốt, và tính từ điểm danh cho bản nháp hoặc dữ liệu cũ thiếu snapshot. Xuất XLSX dùng cùng bộ tính, gồm chi tiết và trang tình trạng công bố. |
| Doanh thu | `GET /reports/dashboard` hoặc `GET /reports/revenue`; xuất qua `GET /reports/export` · `REPORT_VIEW` | Thu ghi theo `Invoice.paidAt` của hóa đơn đã thanh toán hoặc đã hoàn; trừ phần `Payment` từ `CREDIT`. Hoàn tính theo `Refund.completedAt` với trạng thái `DONE` và không gắn phiếu đối soát, giới hạn trong khoản thu còn lại. Doanh thu thuần bằng thu trừ hoàn. |
| Hội viên và đăng ký | `GET /reports/members` và `GET /reports/members/export` · `REPORT_VIEW` | Đếm hội viên mới theo ngày tạo. Lớp có buổi không hủy trong kỳ đóng góp sức chứa một lần mỗi kỳ, kể cả khi chưa có học viên. Đăng ký/hủy tính theo ngày phát sinh của đăng ký đã xác nhận; lượt giữ chỗ chưa thành đăng ký bị loại. Tỷ lệ lấp đầy là số đăng ký có hiệu lực giao với kỳ chia cho sức chứa của các lớp trong kỳ. |

Các kỳ dùng giờ Việt Nam, nhận cả ngày `to`, và tuần bắt đầu thứ Hai. Báo cáo doanh thu và hội viên hỗ trợ `groupBy=day|week|month|quarter|year`, mặc định `day`, áp giới hạn `REPORT_MAX_DAYS_BY_GROUP`. Doanh thu hỗ trợ `compare=previous` để so với khoảng liền trước cùng số ngày. Tỷ lệ thay đổi trả `null` nếu chỉ số kỳ trước bằng 0.

Để đối chiếu, gọi báo cáo và tải file cùng bộ lọc. Doanh thu và hội viên hỗ trợ `format=csv|xlsx|pdf`, mặc định `xlsx`. Giữ cùng `classId` và `memberId` khi đối chiếu số tiền theo lớp/hội viên. `planId` là bộ lọc nguồn thu theo gói; báo cáo hội viên dùng lớp và hội viên làm phạm vi.

Nguồn triển khai: [báo cáo tổng kết](../../core/be/src/modules/course-summary/course-report.service.js), [chia kỳ](../../core/be/src/modules/report/report-periods.js), [sự kiện tài chính](../../core/be/src/modules/report/report-finance.service.js) và [báo cáo hội viên](../../core/be/src/modules/report/report-member.service.js).

## ERD theo schema hiện hành

Sơ đồ dùng tên model Prisma và chỉ thể hiện các quan hệ phục vụ ba nhóm chức năng trong tài liệu. Khóa chính, khóa ngoại và cột vật lý lấy từ [schema](../../core/be/prisma/schema.prisma). Các hình chi tiết có ở [hồ sơ](../so-do/erd-profiles.svg), [tổng kết](../so-do/erd-summary.svg), [đánh giá](../so-do/erd-ratings.svg) và [tài chính](../so-do/erd-billing.svg).

```mermaid
erDiagram
    USER ||--o| MEMBER_PROFILE : "hồ sơ tập luyện"
    USER ||--o| COACH_PROFILE : "hồ sơ HLV"
    USER ||--o{ COACH_SUBJECT : "phân bộ môn"
    SUBJECT ||--o{ COACH_SUBJECT : "gắn HLV"
    USER ||--o{ CLASS_ENROLLMENT : "đăng ký"
    GYM_CLASS ||--o{ CLASS_ENROLLMENT : "nhận đăng ký"
    GYM_CLASS ||--o| COURSE_SUMMARY : "có tổng kết"
    USER ||--o{ COURSE_SUMMARY : "HLV được giao"
    COURSE_SUMMARY ||--o{ COURSE_SUMMARY_ITEM : "có kết quả"
    USER ||--o{ COURSE_SUMMARY_ITEM : "nhận kết quả"
    GYM_CLASS ||--o{ COURSE_RATING : "được đánh giá"
    USER ||--o{ COURSE_RATING : "gửi đánh giá"
    USER ||--o{ COURSE_RATING : "HLV được đánh giá"
    USER ||--o{ INVOICE : "mua"
    GYM_CLASS o|--o{ INVOICE : "tham chiếu khóa"
    INVOICE ||--o{ PAYMENT : "ghi nhận thu"
    INVOICE o|--o{ REFUND : "ghi nhận hoàn"
```

| Model | Ràng buộc chính và ý nghĩa |
| --- | --- |
| `MemberProfile`, `CoachProfile` | `userId` là khóa chính đồng thời tham chiếu `User.id`; mỗi tài khoản có tối đa một bản của mỗi loại hồ sơ. |
| `CoachSubject`, `ClassEnrollment` | `CoachSubject` có khóa chính ghép `(coachId, subjectId)`. `ClassEnrollment` có ràng buộc duy nhất `(classId, memberId)`; dữ liệu buổi và điểm danh nằm ở `ClassSession`, `Attendance`. |
| `CourseSummary`, `CourseSummaryItem` | `classId` duy nhất trong tổng kết; `(summaryId, memberId)` duy nhất trong mục kết quả. `lookupCode` là mã tra cứu duy nhất của mục kết quả. |
| `CourseRating` | `(classId, memberId)` duy nhất. `coachId` tham chiếu HLV được đánh giá. Trạng thái ẩn gắn với `hiddenAt`, `hiddenById` và `hiddenReason`. |
| `Invoice`, `Payment`, `Refund` | `Invoice.classId` và `Refund.invoiceId` có thể rỗng. `Payment.invoiceId` bắt buộc. Báo cáo tổng hợp từ thời điểm thu, hoàn và trạng thái của các bản ghi này. |

## Kiểm thử đối chiếu

| Luồng | Kiểm tra trong repo |
| --- | --- |
| Danh bạ và phạm vi HLV | [Kiểm thử danh bạ](../../core/be/src/modules/profile/coach-directory.service.test.js) và [kiểm thử phạm vi học viên](../../core/be/src/modules/profile/coach-members.service.test.js) |
| Công bố, mở lại, PDF, đánh giá và xuất báo cáo | [E2E S3-12](../../tests/e2e/sprint3-summary-reports.spec.mjs) |
| Dữ liệu tổng kết và báo cáo hội viên | [Kiểm thử S3-08](../../core/be/tests/course-report.test.js) và [kiểm thử S3-09](../../core/be/tests/report-members.test.js) |

Màn hình báo cáo hiện được đăng ký tại `/reports` và có mục menu trong [routeRegistry.jsx](../../core/fe/src/router/routeRegistry.jsx); quyền vào trang là `REPORT_VIEW` hoặc `COURSE_SUMMARY_VIEW_ALL`. Quyền xem từng báo cáo và gọi API vẫn được kiểm tra riêng ở backend.
