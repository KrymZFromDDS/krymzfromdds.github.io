# Random Audio Test Generator

Ứng dụng web tạo bài kiểm tra ngẫu nhiên từ các file audio trong folder T1S1.

## Tính năng

1. **Tự động cắt audio**: Chia file audio T1S1.m4a thành các phần nhỏ theo cấu hình
2. **Tạo bài test ngẫu nhiên**: Tạo các loại câu hỏi khác nhau dựa trên các phần audio
3. **Các loại bài test**:
   - Nhận diện audio
   - Sắp xếp trình tự
   - Điền vào chỗ trống
   - Ghép cặp
4. **Giao diện trực quan**: Dễ sử dụng với tiến trình xử lý rõ ràng
5. **Xuất bài test**: Tải về bài test dưới dạng file text

## Hướng dẫn sử dụng

1. Mở file `index.html` trong trình duyệt web
2. Cấu hình bài test:
   - Chọn loại bài test
   - Điều chỉnh số phần cắt audio
   - Thiết lập độ dài mỗi phần
   - Chọn số câu hỏi
3. Nhấn nút "Tạo bài test"
4. Chờ quá trình xử lý hoàn tất
5. Làm bài test trực tiếp trên web hoặc tải về

## Cấu trúc dự án

- `index.html`: Giao diện chính
- `style.css`: Kiểu dáng và giao diện
- `script.js`: Logic chính của ứng dụng
- `audio-processor.js`: Xử lý audio (mô phỏng)
- `test-generator.js`: Tạo bài test ngẫu nhiên

## Lưu ý

- Ứng dụng hiện đang mô phỏng quá trình xử lý audio do hạn chế truy cập trực tiếp file từ Google Drive
- Để tích hợp thực tế với Google Drive API, cần thêm xác thực OAuth và xử lý file thực tế
- Ứng dụng sử dụng Web Audio API để xử lý audio trong trình duyệt

## Tích hợp với Google Drive thực tế

Để ứng dụng có thể truy cập thực sự vào folder Google Drive:

1. Thiết lập Google Cloud Project với Google Drive API
2. Thêm xác thực OAuth 2.0
3. Sử dụng Google Drive API để:
   - Liệt kê file trong folder
   - Tải file audio về
   - Xử lý bằng Web Audio API

## Yêu cầu kỹ thuật

- Trình duyệt hỗ trợ Web Audio API
- JavaScript ES6+
- Không cần server backend cho phiên bản mô phỏng