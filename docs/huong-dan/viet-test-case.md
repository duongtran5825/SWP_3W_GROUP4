# Ghi nhận kiểm thử và nghiệm thu

Trong checkout hiện tại không có thư mục `docs/kiem-thu`, workbook `SWP391_TestCase.xlsx` hoặc các log/kết quả chạy từng được lưu ở đó. Vì vậy không dùng các trạng thái hay kết quả cũ làm bằng chứng nghiệm thu. Test thực thi hiện nằm trong `core/be/src`, `core/be/tests`, `core/fe/src` và `tests/e2e`.

Các lệnh có trong dự án:

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

`npm test` chạy script test của các workspace; backend dùng Vitest và cần cấu hình MySQL trong `core/be/.env`. Playwright cần browser được cài và cấu hình trong `playwright.config.mjs`; kiểm tra cấu hình trước khi chạy E2E. `npm run build` ở thư mục gốc chỉ build frontend. Chỉ chạy kiểm thử có thể thay dữ liệu trên cơ sở dữ liệu thử nghiệm.

Khi ghi kết quả, lưu commit, ngày giờ, phiên bản môi trường, lệnh và exit code/log; phân biệt BE, FE và từng file E2E. Giao dịch mô phỏng không được mô tả là đã chuyển khoản/hoàn tiền thật. Một file test có tên phù hợp chưa tự chứng minh mọi ngoại lệ của use case đã có assertion.

Các nhóm cần kiểm tra: mua giữa khóa, tranh chỗ/bấm lặp, FIFO, chuyển thiếu/thừa/lặp/trễ, thu quầy sát hạn, hủy và mã hoàn, xin nghỉ/điểm danh/nhận xét, phạm vi hồ sơ, tổng kết và báo cáo.
