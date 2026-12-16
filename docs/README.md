# Tài liệu báo cáo cuối kỳ

Hệ thống quản lý trung tâm thể thao · SWP391 · Dự án Sports Center Management System.

## Thay đổi ngày 16/12/2026

Để chạy và trình diễn bản `f053b89`, xem [hướng dẫn cập nhật và kiểm tra nghiệp vụ](huong-dan/cap-nhat-2026-12-16.md). **Trước khi tạo lớp, hãy đặt số buổi mỗi khóa cho bộ môn.** Migration thêm cột cho phép để trống nên bộ môn đã có dữ liệu vẫn cần được kiểm tra.

- [Khởi động với database hiện có](huong-dan/onboarding.md) và [kiểm tra webhook SePay](huong-dan/sepay-webhook.md)
- [Danh mục route backend](huong-dan/api-hien-hanh.md) và [thử API qua Swagger](tai-lieu-swagger/README.md)
- [Quyền xem báo cáo và định dạng xuất](huong-dan/s3-13-dac-ta-ho-so-tong-ket-va-bao-cao.md)

## Hồ sơ báo cáo và nghiệm thu

Bộ báo cáo tập trung vào khóa học theo lịch buổi và bốn vai trò **Hội viên, Huấn luyện viên, Quản lý trung tâm, Lễ tân**. Các bản Word, PDF, bảng tính và kết quả kiểm thử lưu theo đợt phản ánh thời điểm lập báo cáo. Khi triển khai bản mới, dùng hướng dẫn cập nhật ở trên.

| Phần | Tài liệu |
| --- | --- |
| Báo cáo tổng hợp | [Word](bao-cao/SWP391_BaoCaoCuoiKy.docx) · [PDF](bao-cao/SWP391_BaoCaoCuoiKy.pdf) |
| Thuyết trình | [PowerPoint 5 slide](bao-cao/SWP391_ThuyetTrinh.pptx) · [PDF](bao-cao/SWP391_ThuyetTrinh.pdf) |
| Demo | [Kịch bản 30 phút](bao-cao/SWP391_KichBanDemo.docx) · [Lời thuyết trình 4 người](bao-cao/SWP391_BaiThuyetTrinh4Nguoi.docx) · [Bộ dữ liệu thực theo ngày](bao-cao/SWP391_DemoData.xlsx) |
| Góp ý giảng viên 06/11 | [Bổ sung nghiệp vụ và hội đồng](bao-cao/SWP391_BoSungTheoGopYGiangVien.docx) · [Kết quả kiểm thử](kiem-thu/ket-qua-bo-sung-2026-11-06.json) · [Kiểm tra SePay](huong-dan/sepay-webhook.md) |
| Chức năng | Sơ đồ UML và đặc tả đầy đủ trong báo cáo; [bản tra cứu Use Case](yeu-cau/01_Use_Case_Tong_Hop.docx) · [Đối chiếu UC–code](yeu-cau/SWP391_DoiChieuUseCaseCode.xlsx) |
| Luồng và trạng thái | [Đặc tả sơ đồ](yeu-cau/02_Flow_Va_StateChart.docx) · [Nguồn và ảnh sơ đồ](so-do/) |
| Dữ liệu | [Conceptual model và ERD](yeu-cau/03_Mo_Hinh_Du_Lieu.docx) · [Từ điển dữ liệu](yeu-cau/SWP391_TuDienDuLieu.xlsx) · [ERD vật lý đầy đủ](so-do/erd-vat-ly-day-du.pdf) |
| Business Rules | [Func / Rule](yeu-cau/07_Business_Rules.docx) |
| Sprint 4 | [Hồ sơ, tổng kết, đánh giá, báo cáo](yeu-cau/08_Sprint4_UseCases_BusinessRules.docx) |
| Kế hoạch và phân công | [Bảng phân chia công việc SWP391 3W](ke-hoach/SWP391_3W_Phân_Chia_Công%20Việc.xlsx) |
| Kiểm thử | [Test case](kiem-thu/SWP391_TestCase.xlsx) · [Quy ước ghi kết quả](huong-dan/viet-test-case.md) |
| Chạy local | [Khởi động](huong-dan/onboarding.md) · [Dữ liệu demo khóa học](huong-dan/refresh-course-data.md) · [Hồ sơ, kết quả và doanh thu demo](huong-dan/du-lieu-demo-ho-so-khoa-hoc-doanh-thu.md) |
| Kỹ thuật | [Cấu trúc](huong-dan/cau-truc-du-an.md) · [Phân quyền](huong-dan/rbac-dong.md) · [API](huong-dan/api-convention.md) |

Sơ đồ được dựng bằng **PlantUML + Graphviz**, có nguồn `.puml` và bản SVG/PNG. Toàn bộ chữ bên trong sơ đồ dùng tiếng Anh: UML Use Case/Activity/State và ERD Information Engineering (Crow's Foot). Báo cáo chọn trang ngang hoặc dọc theo tỷ lệ hình. Các sơ đồ miền tập trung vào những FK được nêu trong chú giải; ERD vật lý đầy đủ giữ tất cả FK trong schema.


Bảng phân công ghi nhận kế hoạch của nhóm. Khi xác nhận một tính năng đã hoàn thành, đối chiếu thêm commit và kết quả kiểm thử tương ứng.

`kiem-tra-tai-lieu.json` ghi kết quả kiểm tra cấu trúc, nguồn tham chiếu và các artifact. Nó không phải kết quả chạy test ứng dụng. Bộ sinh ở `scripts/reporting/build.py`; không sử dụng hoặc tái tạo thư mục `outputs/bao-cao-cuoi-ky`.
