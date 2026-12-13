# Dữ liệu demo lớp học, điểm danh và tổng kết

Các lệnh sau chạy từ thư mục gốc trên database demo đã migrate và có tài khoản mẫu. Có thể chạy `npm run db:seed` với `SEED_MOCK_DATA=true` để chuẩn bị dữ liệu nền.

| Lệnh | Dữ liệu tạo thêm |
| --- | --- |
| `npm run db:import:open-classes` | Năm lớp mở đăng ký, nhắm khoảng 60% sức chứa. Lớp có học phí giữ chỗ bằng hóa đơn tại quầy đang chờ thanh toán. Lớp miễn phí đăng ký trực tiếp. |
| `npm run db:seed:attendance-demo` | Hai lớp đã học xong và một lớp có buổi cuối lúc 14:00–17:00 ngày mai. Dùng HLV và hội viên demo đã có. |
| `npm run db:seed:yoga-summary-demo` | Một lớp Yoga đã hoàn thành, có điểm danh và bản tổng kết nháp cho hội viên `member1@scms.local`. |

Các lệnh chỉ dành cho development hoặc test và có thể chạy lại trong cùng ngày. Hai lệnh điểm danh và Yoga cần `SEED_ADMIN_EMAIL`. Với buổi cuối, lệnh chỉ mở sẵn điểm danh khi thời hạn cấu hình đủ đến hết buổi. Quản lý vẫn có thể mở hạn điểm danh gần giờ học qua chức năng hiện có.
