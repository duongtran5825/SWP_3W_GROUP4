# Đối chiếu công việc và Git

Workbook [phân chia công việc](<../ke-hoach/SWP391_3W_Phân_Chia_Công Việc.xlsx>) ghi task ID, UC, người được giao, sprint, ngày kế hoạch, trạng thái và nhánh nguồn. Đây là dữ liệu phân công, không phải bằng chứng ai đã viết hoặc nghiệm thu mã. Đối chiếu tác giả, ngày author/committer và thay đổi thực tế riêng bằng Git.

Commit theo mẫu `<type>(<scope>): <short English description>`, dùng type được phép trong `commitlint.config.js`; message phải viết bằng tiếng Anh ASCII và header tối đa 100 ký tự. Hook commit kiểm tra định dạng và chạy `lint-staged`. Không thêm AI co-author hoặc dòng “Generated with ...”.

Khi thực hiện một task, tạo nhánh theo quy ước nhóm đang dùng, commit thay đổi thực tế và ghi ID task trong message nếu phù hợp. Trước khi yêu cầu review, kiểm tra diff và chạy kiểm tra liên quan. Không sửa lịch sử tác giả hoặc tạo commit giả để làm đẹp timeline.

Khi review, mở commit/diff, file triển khai và kết quả kiểm thử. Commit có ID chỉ chứng minh message nhắc task; commit chạm file chỉ chứng minh file đã thay đổi. Không tự đánh dấu Done vì đã merge và không dùng số commit làm tỷ lệ đóng góp.

Workbook hiện có ghi nguồn task sheet tại Git `10e050b` và hướng dẫn đối chiếu với Git HEAD; bảng phân chia UC cũng đánh dấu các task đã loại khỏi phạm vi hiện hành. Không suy ra trạng thái hoàn thành từ workbook hoặc việc task đã được merge.
