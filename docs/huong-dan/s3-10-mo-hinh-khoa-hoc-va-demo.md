# Mô hình dữ liệu khóa học và kịch bản demo cuối kỳ

S3-10 hướng dẫn trình bày vòng đời khóa học từ tạo lịch, đăng ký, điểm danh đến công bố kết quả. Kịch bản dùng cùng một hội viên để nối bốn chặng và đối chiếu số liệu từ hóa đơn, tổng kết và báo cáo.

## Mô hình dữ liệu

Tên thực thể bên dưới dùng theo [Prisma schema](../../core/be/prisma/schema.prisma). Sơ đồ thể hiện quan hệ chính của một khóa. Các ERD chi tiết nằm ở [lịch buổi học](../so-do/erd-sessions.svg), [đăng ký](../so-do/erd-enrollment.svg), [tổng kết](../so-do/erd-summary.svg) và [đánh giá](../so-do/erd-ratings.svg).

```mermaid
erDiagram
    SUBJECT ||--o{ GYM_CLASS : "phân loại"
    ROOM ||--o{ GYM_CLASS : "phòng mặc định"
    USER ||--o{ GYM_CLASS : "HLV phụ trách"
    GYM_CLASS ||--o{ CLASS_SESSION : "xếp lịch"
    GYM_CLASS ||--o{ CLASS_ENROLLMENT : "nhận đăng ký"
    GYM_CLASS ||--o{ CLASS_WAITLIST : "nhận hàng chờ"
    USER ||--o{ CLASS_ENROLLMENT : "hội viên"
    USER ||--o{ CLASS_WAITLIST : "hội viên"
    INVOICE o|--o{ CLASS_ENROLLMENT : "tham chiếu hóa đơn"
    CLASS_SESSION ||--o{ ATTENDANCE : "điểm danh"
    CLASS_SESSION ||--o{ SESSION_FEEDBACK : "nhận xét"
    USER ||--o{ ATTENDANCE : "hội viên"
    USER ||--o{ SESSION_FEEDBACK : "hội viên"
    GYM_CLASS ||--o| COURSE_SUMMARY : "tạo tổng kết"
    COURSE_SUMMARY ||--o{ COURSE_SUMMARY_ITEM : "kết quả cá nhân"
    USER ||--o{ COURSE_SUMMARY_ITEM : "hội viên"
    GYM_CLASS ||--o{ COURSE_RATING : "nhận đánh giá"
    USER ||--o{ COURSE_RATING : "hội viên"
```

| Thành phần | Khóa và quy tắc cần trình bày |
| --- | --- |
| Lớp và buổi học | `GymClass` giữ bộ môn, sức chứa, giá, phòng và HLV mặc định. `ClassSession` giữ giờ thực tế, trạng thái và phòng/HLV được gán cho từng buổi. Đổi một buổi có thể làm lịch thực tế khác lịch tuần ban đầu. |
| Đăng ký, giữ chỗ và hàng chờ | `ClassEnrollment` và `ClassWaitlist` đều có ràng buộc duy nhất theo `(classId, memberId)`. Đăng ký online có thể ở `PENDING_PAYMENT` trước khi thành `BOOKED`. `CANCELLED` dùng cho cả hủy đăng ký và nhả giữ chỗ. Hàng chờ nằm riêng và ghi hạn nhận chỗ trong `offeredUntil`. |
| Hóa đơn và giao dịch | `ClassEnrollment.invoiceId` có thể rỗng. `Invoice` có mã đối soát riêng, liên kết `Payment` và `Refund`. Khi đổi khóa, `PurchaseChange` ghi nhận quan hệ giữa đăng ký/hóa đơn nguồn và khóa đích. Dùng chính mã hóa đơn tạo trong lượt demo để đối chiếu. |
| Điểm danh và nhận xét | `Attendance` và `SessionFeedback` có cùng khóa nghiệp vụ `(sessionId, memberId)` ở hai bảng riêng. `SessionFeedback.version` dùng để kiểm tra cập nhật đồng thời. Việc ghi nhận xét độc lập với điểm danh. |
| Tổng kết và kết quả | `CourseSummary.classId` là duy nhất. Tổng kết giữ tác giả, hạn nộp, trạng thái và `revision`. Mỗi `CourseSummaryItem` duy nhất theo `(summaryId, memberId)` và lưu kết quả, tiến bộ, nhận xét, mã tra cứu cùng snapshot chuyên cần lúc công bố. |
| Đánh giá | `CourseRating` duy nhất theo `(classId, memberId)`. Hội viên phải có mục tổng kết và còn thời hạn đánh giá. Kiểm duyệt có thể ẩn nội dung nhận xét, điểm sao vẫn được giữ để tổng hợp. |

Chuyên cần tính trên các buổi đã kết thúc, chưa hủy và bắt đầu kể từ khi hội viên đăng ký. Công thức là số buổi có mặt chia cho số buổi đủ điều kiện sau khi trừ buổi nghỉ có phép. Buổi chưa điểm danh vẫn nằm trong mẫu số. HLV được phân công sửa bản nháp. Khi công bố, hệ thống ghi snapshot và tăng phiên bản. Người có quyền mở lại phải nhập lý do. Bản mở lại trở về `DRAFT` và tạm rời danh sách kết quả hội viên.

## Chuẩn bị trước buổi demo

**Điều kiện tạo lớp.** Kiểm tra **Số buổi mỗi khóa** của bộ môn. Chọn ngày bắt đầu và các khung giờ trong tuần để giao diện tự tính ngày kết thúc. Backend dựng lại lịch từ request và từ chối nếu bộ môn chưa cấu hình số buổi hoặc lịch không có đúng số buổi đã cấu hình. Xem thêm [quy ước API](api-convention.md).

1. Dùng môi trường demo có MySQL đã migrate, seed nền, khung hoạt động và tài khoản quản lý. Cấu hình thanh toán online và webhook SePay ở chế độ mô phỏng.
2. Từ thư mục gốc, chạy `npm run demo:prepare` để xem trước lịch theo giờ Việt Nam. Chạy `npm run demo:prepare -- --apply` khi sẵn sàng tạo dữ liệu và bộ tài liệu hội đồng. Xem các điều kiện cài đặt ở [hướng dẫn chuẩn bị hội đồng](demo-hoi-dong.md).
3. Mở [manifest của lượt demo](../bao-cao/demo-data.json). Ghi lại ngày demo, tài khoản của bốn vai trò, dữ liệu tạo A trong `createAInWorkflow1.form`, ID của B/C/C_BAD và buổi B đã kết thúc trong `courses.B.sessions[0]`. Mở riêng phiên quản lý, lễ tân, HLV và hội viên M. Dùng thông tin đăng nhập từ cấu hình máy demo.
4. Trước giờ trình bày, xác nhận C còn hạn đánh giá và bản tổng kết vẫn là `DRAFT`. Lượt diễn tập làm thay đổi dữ liệu. Tạo namespace mới bằng lệnh chuẩn bị khi cần diễn lại từ đầu.

Kịch bản này đối chiếu router hiện hành. API đổi khóa và xem trước đổi lịch chưa được mount. API ghi điểm danh buổi (`PUT /classes/sessions/:id/attendance`) đã được mount; API ghi nhận xét từng buổi chưa được mount. Chặng B dùng lịch sử đã chuẩn bị. Chặng A kết thúc khi thanh toán hoàn tất.

## Trình tự trình bày 30 phút

| Phút | Người thao tác | Thao tác và kết quả cần chỉ ra |
| --- | --- | --- |
| 00–04 | Nhóm | Giới thiệu mô hình. A là khóa tiếp theo, B là khóa đang học và C là khóa đã kết thúc của cùng hội viên M. |
| 04–07 | Quản lý và M | Trong **Lớp học và lịch tập**, quản lý tạo A bằng dữ liệu trong manifest. M cập nhật mục tiêu trong hồ sơ và bật chia sẻ cho HLV. Mở danh sách lớp đang nhận đăng ký để xác nhận A xuất hiện. |
| 07–12 | M và lễ tân | M mua A online và ghi lại mã hóa đơn vừa tạo là I. Trên môi trường demo, dùng `npm run demo:webhook -- <MA_HOA_DON_I> <TONG_TIEN_HOA_DON>` để mô phỏng xác nhận. Lễ tân xem đúng I đã `PAID`; đăng ký A thành `BOOKED`. Giữ mã I để đối chiếu báo cáo. |
| 12–16 | HLV và M | HLV dùng phiên của mình để xem mục tiêu M đã chia sẻ qua `GET /coach/members/:id`. M mở **Điểm danh & nhận xét**, chọn B và đối chiếu buổi đã kết thúc có bản ghi điểm danh với buổi chưa có bản ghi. |
| 16–21 | HLV, M và quản lý | HLV mở **Tổng kết khóa học**, chọn C, kiểm tra đủ kết quả và tiến bộ rồi công bố. M mở kết quả, tải PDF và gửi một đánh giá. Quản lý lọc báo cáo doanh thu theo A/M trong ngày thanh toán I, xem thêm báo cáo tổng kết C và xuất Excel. |
| 21–27 | Nhóm | Chạy các tình huống ngoại lệ bên dưới bằng lớp đối chứng. |
| 27–30 | Quản lý và nhóm | So khớp mã I giữa hóa đơn và báo cáo doanh thu, trạng thái C giữa tổng kết và báo cáo Excel, rồi giải đáp câu hỏi. |

### Đối chiếu API khi trình bày

Các đường dẫn dưới đây dùng với tiền tố API của môi trường, mặc định `/api/v1`. Đăng nhập bằng tài khoản có quyền tương ứng. Dùng màn hình hiện hành khi demo; gọi API trực tiếp để kiểm tra dữ liệu và đối chiếu phản hồi.

| Cần chứng minh | API và cách kiểm tra |
| --- | --- |
| Kết quả đã công bố của M | `GET /me/course-results` với phiên M. Lấy ID của mục kết quả C trong phản hồi để gọi `GET /me/course-results/:id/pdf`. ID ở đây là ID mục kết quả, khác ID lớp C. |
| Đánh giá của M | Gọi `POST /classes/:id/ratings` bằng ID lớp C với phiên M. Gửi `courseStars`, `coachStars` và `comment`, sau đó đọc lại ở `GET /classes/:id/ratings/me`. |
| Tỷ lệ công bố tổng kết | Với phiên quản lý, gọi `GET /reports/course-summaries?from=YYYY-MM-DD&to=YYYY-MM-DD`. Chọn kỳ chứa ngày của buổi cuối không hủy của C theo giờ Việt Nam. Có thể thêm `coachId` và `subjectId`. Dùng đúng bộ lọc cho `GET /reports/course-summaries/export` và đối chiếu trang **Tình trạng công bố**. |
| Hội viên và đăng ký theo kỳ | Gọi `GET /reports/members` với `from`, `to` và `groupBy=day`. Để minh họa lấp đầy, chọn kỳ có buổi học của B và lọc bằng `classId` của B. Để minh họa lượt đăng ký A, chọn ngày M đã mua A. Sức chứa được ghi nhận ở kỳ có buổi học, còn đăng ký/hủy được ghi ở kỳ phát sinh sự kiện. Dùng cùng bộ lọc ở `GET /reports/members/export`. |
| Khoản thu của I | Gọi `GET /reports/revenue`, chọn ngày thanh toán và lọc theo `classId` của A cùng `memberId` của M. So khoản thu của I với chỉ số thu trước hoàn. |

### Tình huống ngoại lệ

| Dữ liệu | Thao tác | Kết quả mong đợi |
| --- | --- | --- |
| FULL | M thử đặt mua khóa FULL đã đủ số chỗ. | Hệ thống từ chối tạo lượt giữ chỗ và hóa đơn mới. |
| I | Phát lại chính giao dịch của I theo [hướng dẫn demo hội đồng](demo-hoi-dong.md). | Callback cùng ID cho kết quả `DUPLICATE` và số bản ghi thanh toán của I giữ nguyên. |
| Buổi chưa điểm danh của B | M mở chi tiết B và đối chiếu với buổi đã điểm danh. | API trả `attendance: null` cho buổi chưa có bản ghi. Chưa có bản ghi là trạng thái khác với vắng mặt. |
| C_BAD | Dùng HLV đối chứng thử công bố tổng kết thiếu kết quả hoặc mức tiến bộ. | Tổng kết C_BAD vẫn là `DRAFT`. Kết quả đã công bố của C vẫn hiển thị cho M. |

[Bộ kiểm tra demo hội đồng cũ](../../scripts/council-demo-checks.mjs) còn gọi các route đổi khóa và nhận xét từng buổi chưa được mount; vì vậy [script xác minh](../../scripts/verify-council-demo.mjs) không thể hoàn tất với router hiện hành và không phải bằng chứng kiểm thử hợp lệ. API ghi điểm danh đã được mount nhưng nhận xét từng buổi thì chưa. Cập nhật script và kiểm tra [router hiện hành](../../core/be/src/routes.js) trước khi dùng lại.
