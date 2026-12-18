# AI AGENT CENTER V10.0
Cổng PWA trợ lý giáo dục tiếng Việt. Không cần Python, máy chủ riêng, API key hoặc thư viện bên ngoài.

## Sử dụng
1. Mở trang GitHub Pages (hoặc chạy web tĩnh).
2. Chọn Tự động, Một Agent, Phối hợp (ít nhất 2 chuyên môn), hoặc Kiểm định.
3. Nhập yêu cầu và bối cảnh đã ẩn danh; chọn định dạng.
4. Sao chép yêu cầu rồi mở ChatGPT, dán và gửi. ChatGPT xử lý; ứng dụng **không** gọi AI trực tiếp hoặc tự điều phối các tiến trình chạy ngầm.
5. Dán kết quả trở lại để lưu, tải Markdown hoặc tạo câu lệnh kiểm định.
6. Cài đặt liên kết dự án ChatGPT chung hoặc riêng theo Agent nếu cần.
7. Lịch sử được lưu cục bộ, tối đa 80 công việc, có sao lưu/khôi phục JSON và xóa. Không nhập dữ liệu nhạy cảm. File Word/Excel/PDF được yêu cầu qua prompt, không được website trực tiếp tạo.

## Agent
Điều phối; Soạn giáo án; Tạo đề thi; Lập trình; Lập kế hoạch; Video bài giảng; eDoc – SMAS (chỉ chuẩn bị dữ liệu); Kiểm định chất lượng.

## Triển khai
Đưa các tệp tĩnh lên thư mục gốc GitHub Pages. Giữ logo PNG và manifest. Mở lại ứng dụng khi trực tuyến để cập nhật Service Worker. Android/iOS: dùng trình duyệt hỗ trợ thêm vào màn hình chính. PWA soạn yêu cầu/lịch sử ngoại tuyến sau khi cài cache thành công; ChatGPT cần Internet.

## Kiểm thử
`node --test tests/*.test.js` — kiểm thử bộ định nghĩa, chế độ, kiểm định, liên kết và luồng giao diện bằng DOM mô phỏng.
Kiểm thử tùy chọn trên Chromium: cài Playwright và trình duyệt tương thích, chạy `node tests/browser-check.cjs`. Có thể đặt biến môi trường `CHROMIUM_PATH` để dùng trình duyệt đã cài.
Mã nguồn không chứa khóa hoặc thư viện AI. Không cam kết chất lượng của lời đáp ChatGPT; người dùng cần rà soát.

## Thay đổi
- 8 hướng dẫn chuyên sâu, 16 mẫu nhiệm vụ, 4 chế độ.
- Định dạng sản phẩm, bối cảnh, câu lệnh kiểm định bổ sung.
- Lịch sử, sao lưu/khôi phục, tải kết quả và hướng dẫn Agent.
- Liên kết dự án riêng, giữ các lối tắt Drive/eDoc/SMAS cũ.
- Giao diện đáp ứng, cache ngoại tuyến nâng cấp.
