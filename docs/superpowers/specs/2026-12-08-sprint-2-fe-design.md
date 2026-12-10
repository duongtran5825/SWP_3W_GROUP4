# Thiết kế FE Sprint 2 của Khôi

## Mục tiêu và phạm vi

Hoàn thiện 19 task S2-13, S2-14, S2-27, S2-28, S2-41 và S2-55 đến S2-68 theo hai ghi chú phân công. Đối chiếu code hiện tại trước khi làm từng task và tái sử dụng các phần đã có.

## Phương án

Ưu tiên mở rộng các trang và thành phần React hiện tại, bổ sung trang theo nhóm nghiệp vụ khi chưa có. Dùng API hiện hành, TanStack Query, form Ant Design và quyền từ `@scms/shared`. Phương án dựng lại toàn bộ FE làm tăng thay đổi ngoài phạm vi; mock dữ liệu không phù hợp với giao dịch thật.

## Các luồng

- Lớp và lịch: đăng ký hộ, hủy với xem trước và xác nhận, lịch tập cá nhân và lịch dạy; hiển thị kết quả xếp lớp từ server.
- Tài khoản: đổi email có xác nhận, nhân viên xác minh thủ công và thông tin liên hệ hỗ trợ.
- Điểm danh: check-in và cảnh báo, điểm danh từng buổi, lịch sử đầy đủ của hội viên theo khóa.
- Thanh toán: hiển thị kênh, hạn, số tiền và tác động lên đăng ký; báo đã chuyển; quản lý đối soát, giao dịch lặp, liên hệ và hoàn tiền theo quyền.

## Ràng buộc

Ưu tiên desktop và dùng theme, component, route registry hiện tại. Không tự xác định giá, hạn, quyền hoặc trạng thái thanh toán và đăng ký ở FE. Các hành động tài chính và hủy hiển thị dữ liệu, kết quả và lỗi thực từ API. Nếu endpoint chưa được đăng ký hoặc thiếu hợp đồng, xác định rõ hạn chế và không giả lập thành công. Giữ dữ liệu người dùng và các thay đổi cục bộ.

## Kiểm tra

Đối chiếu từng task với route và hợp đồng BE; kiểm tra trạng thái tải, lỗi, quyền và các luồng có xác nhận. Chạy lint, build và các kiểm tra phù hợp với phần thay đổi. Báo riêng các task phụ thuộc endpoint chưa sẵn sàng.
