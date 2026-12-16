# Dữ liệu demo hồ sơ, kết quả khóa học và doanh thu

## Nạp bộ demo

Sau khi cấu hình `.env` và chạy migration, dùng:

```sh
npm run db:seed:sprint4
```

Lệnh này bổ sung dữ liệu có tiền tố `S4 Demo`/tài khoản `s4.*@scms.test`; không xóa DB và từ chối chạy khi `NODE_ENV=production`. Tài khoản demo dùng mật khẩu lấy từ `SEED_MOCK_PASSWORD`; không ghi mật khẩu vào tài liệu hoặc fixture.

## Dữ liệu được tạo

| Nhóm | Nội dung demo | Mã nguồn |
| --- | --- | --- |
| Hồ sơ HLV | Giới thiệu, kinh nghiệm, chứng chỉ và thông tin liên hệ công khai | `core/be/prisma/seed/completion/catalog.demo.js` |
| Hồ sơ hội viên | Mục tiêu, chỉ số cơ thể và ghi chú sức khỏe giả lập; hai hồ sơ đồng ý chia sẻ với HLV, một hồ sơ không chia sẻ | `core/be/prisma/seed/completion/catalog.demo.js` |
| Tổng kết khóa | Một khóa đã công bố, một tổng kết đang chờ HLV và một tổng kết quá hạn | `core/be/prisma/seed/completion/courses.demo.js` |
| Điểm danh, kết quả và đánh giá | Snapshot điểm danh, trạng thái đạt/chưa đạt, nhận xét tiến độ và đánh giá khóa/HLV | `core/be/prisma/seed/completion/courses.demo.js` |
| Doanh thu theo kỳ | 12 tháng; hóa đơn khóa học và điều chỉnh, kênh online/quầy, khoản thu, một số hoàn tiền và mẫu CREDIT | `core/be/prisma/seed/completion/revenue.demo.js` |

Các hồ sơ sức khỏe chỉ là dữ liệu minh họa, không đại diện cho người thật. Hãy dùng tài khoản có quyền tương ứng để kiểm tra quy tắc chia sẻ và phạm vi truy cập.

## Lưu ý khi chạy lại

Seed dùng `upsert` với mã/tên demo cố định để hạn chế tạo trùng. Một số dữ liệu đã tồn tại sẽ được giữ nguyên theo nhánh `update: {}`; nếu cần dựng lại toàn bộ môi trường demo, dùng quy trình refresh dữ liệu đã ghi trong [hướng dẫn nạp dữ liệu khóa học](refresh-course-data.md), sau khi xác nhận đúng database demo.
