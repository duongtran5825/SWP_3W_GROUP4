# Kiểm tra thanh toán SePay không hoàn tất

Chạy từ thư mục gốc: `node scripts/check-sepay.mjs`. Lệnh chỉ đọc và báo máy chủ có truy cập được không, cấu hình đã có hay chưa và thời điểm log webhook mới nhất. Không in API key hoặc tài khoản nhận tiền.

Trong **Cấu hình hệ thống → Thanh toán**, nhập mã ngân hàng và số tài khoản đã liên kết trong SePay. Tên chủ tài khoản là tùy chọn. Giá trị mới có hiệu lực khi backend tạo QR tiếp theo. Backend chỉ cấp QR khi có tài khoản nhận hợp lệ và ít nhất một trong hai kênh webhook hoặc đồng bộ REST đã được cấu hình. Để tự động xác nhận, hãy cấu hình webhook. Mã QR và dòng nội dung chuyển khoản cùng bỏ dấu `-` và `_` trong tiền tố theo [quy tắc VietQR](https://developer.sepay.vn/vi/tien-ich-khac/tao-qr-code).

Với [VA tĩnh BIDV cá nhân](https://docs.sepay.vn/ket-noi-bidv.html), nhập `BIDV` và **số VA** bắt đầu bằng `96247` vào phần Thanh toán. Chọn đúng VA trong cấu hình webhook. Để đồng bộ REST, đặt `SEPAY_BIDV_PARENT_ACCOUNT` trong `core/be/.env` bằng số tài khoản chính liên kết với VA. API v1 lọc theo tài khoản chính rồi ứng dụng kiểm tra `sub_account`. Webhook dùng `subAccount` cho cùng mã VA. Khi đổi tài khoản chính, cập nhật biến này rồi khởi động lại backend.

Callback của ứng dụng là `POST <public-backend-origin><API_PREFIX>/payments/sepay/webhook`, mặc định phần đường dẫn `/api/v1/payments/sepay/webhook`. QR tạo nội dung chuyển khoản; QR không tự tạo kết nối webhook từ SePay về backend. URL frontend, localhost hoặc URL chỉ tạo ảnh QR không thay thế URL callback công khai.

Trong tài khoản SePay cần đối chiếu tài khoản ngân hàng đang theo dõi với tài khoản trong QR, webhook đang bật, URL công khai hiện hành và phương thức xác thực API Key. Header mà backend nhận là `Authorization: Apikey <SEPAY_WEBHOOK_API_KEY>`. Không dán giá trị khóa vào tài liệu/Git. Sau khi đổi cấu hình môi trường, khởi động lại BE.

Dùng JSON mặc định của SePay. Backend kiểm tra `gateway` và `accountNumber` so với cấu hình hiện hành. Giao dịch tiền ra hoặc khác tài khoản được ghi `IGNORED`. Khi chưa có khóa webhook hoặc thiếu cấu hình nhận tiền vào, backend trả 503 để SePay có thể gửi lại.

## Kiểm tra thời điểm giao dịch

Khi webhook đã đến nhưng hóa đơn vẫn chờ, đối chiếu thời điểm tạo hóa đơn, giờ giao dịch và đồng hồ máy chủ. Với `transactionDate` có giá trị, [hàm kiểm tra thời gian](../../core/be/src/modules/payment/sepay-time.js) đọc định dạng `YYYY-MM-DD HH:mm:ss` theo UTC+7.

- Thời gian sai định dạng, sớm hơn giây tạo hóa đơn hoặc vượt quá 60 giây về tương lai so với lúc xử lý đều khiến giao dịch cần đối soát.
- Giao dịch từ thời điểm hết hạn trở đi cũng cần đối soát. Kiểm tra thêm [điều kiện giữ chỗ và thời hạn](../../core/be/src/modules/payment/sepay-course-policy.service.js).
- Nếu tài khoản đã bị trừ tiền, kiểm tra mã giao dịch, sao kê và phiếu đối soát trước khi xử lý tiếp. Tránh chuyển thêm tiền cho cùng hóa đơn.

## Đối chiếu sự kiện mô phỏng trên môi trường thử nghiệm

1. Có giao dịch trong ngân hàng/SePay nhưng không có lịch sử gửi callback: kiểm tra liên kết tài khoản và cấu hình webhook.
2. Có lịch sử gửi nhưng không vào BE: kiểm tra URL, tunnel/reverse proxy và tiến trình BE. HTTP 404 thường cần kiểm tra tiền tố/đường dẫn; 401 cần đối chiếu xác thực; 400 cần đọc lỗi payload; 5xx cần xem lỗi backend và retry. Không chỉ dựa vào ảnh QR.
3. Callback trả HTTP 200 với `success: true`: xem trạng thái log. PROCESSED là đã áp dụng, NEEDS_REVIEW cần mở đối soát; DUPLICATE không cộng tiền lần nữa. Không dùng log thành công gửi HTTP để suy ra mọi hóa đơn đều PAID.
4. Đúng mã, đúng tổng tiền, còn hạn và chỗ/lịch hợp lệ mới PAID/BOOKED. Thiếu/thừa, sai mã, nhiều mã, trễ hoặc mất giữ chỗ phải xử lý đối soát. Giao dịch chênh lệch đổi khóa còn cần quyền nguồn và chỗ đích hợp lệ.

Nếu SePay gửi lại cùng ID giao dịch, API trả `DUPLICATE`. Một khoản tiền vào có ID mới trỏ tới hóa đơn đã `PAID` sẽ mở phiếu `DUPLICATE_TRANSFER` để quản lý xử lý. Callback đầu tiên khớp khoản đã xác nhận thủ công được ghi nhận là `DUPLICATE` vì tiền đã được ghi trước đó.

`SEPAY_API_TOKEN` phục vụ đồng bộ REST, khác `SEPAY_WEBHOOK_API_KEY`; thiếu token đồng bộ không tự chứng minh webhook hỏng. `npm run demo:webhook -- <CODE> <TOTAL>` là công cụ mô phỏng, không phải chứng cứ kết nối ngân hàng thật. Không đánh dấu hóa đơn thật thành PAID bằng SQL để xử lý lỗi.

Đồng bộ thủ công qua `POST /api/v1/reconciliations/sync` dùng Bearer token và [API giao dịch v1](https://developer.sepay.vn/vi/sepay-api/v1/api-giao-dich). Giữ `SEPAY_API_BASE_URL=https://my.sepay.vn/userapi` cho tích hợp này. [API v2](https://developer.sepay.vn/vi/sepay-api/v2/nang-cap-tu-v1) dùng UUID và định dạng khác. Chỉ đổi URL sẽ làm sai đường dẫn và không còn khớp ID số của webhook.

Tài liệu giao thức chính thức: [Tích hợp webhook](https://developer.sepay.vn/en/sepay-webhooks/tich-hop-webhook), [Xác thực webhook](https://developer.sepay.vn/en/sepay-webhooks/xac-thuc). SePay gửi `transactionDate` theo giờ Việt Nam; backend đọc timestamp này khi xét tiền về đúng hạn và chống gửi lặp theo ID giao dịch.
