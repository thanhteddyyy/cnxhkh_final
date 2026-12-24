# DESIGN.md: Web học tập

## Nguyên tắc chung
- 1 màu nhấn, còn lại là màu trung tính. Không gradient tím/xanh.
- Tối đa 2 font, phải hỗ trợ đủ dấu tiếng Việt (mặc định: Be Vietnam Pro).
- Khoảng cách theo bội số 4px. Chỉ dùng 1–2 mức bo góc.
- Không dùng emoji làm icon; dùng một bộ SVG duy nhất (Lucide).
- Không bọc mọi thứ trong card, không mặc định hàng 3 card giống nhau.
- Không fade-in từng section khi cuộn.
- Không bịa số liệu, testimonial hay câu marketing sáo rỗng.
- Mỗi màn hình có 1 hành động chính; đủ trạng thái loading/empty/error.
- Dùng tốt ở cả 375px và 1440px.

## Không hiển thị nguồn
- Không hiện số trang, số slide, tên file gốc, link "Xem nguồn" hay chú thích trích dẫn
  ở các màn Lý thuyết, Làm bài và Kết quả.

## Chọn chương và bộ đề
- Màn vào chính của ứng dụng (không phải landing page): cho phép chọn nhanh giữa đọc Lý thuyết (7 chương) và Làm bài trắc nghiệm (theo từng chương hoặc đề thi thử tổng hợp).
- Trình bày gọn, dễ quét (không mặc định lưới 3 card); hiển thị tiến độ lưu cục bộ (chương đã đọc, kết quả gần nhất, số câu sai cần ôn nếu có).
- Bấm chọn chương hoặc bộ đề để vào thẳng màn Lý thuyết hoặc Làm bài.

## Lý thuyết
- Máy tính: mục lục bên trái, nội dung bên phải. Điện thoại: mục lục thu gọn.
- Nội dung rộng tối đa khoảng 70 ký tự mỗi dòng, chia theo tiêu đề rõ ràng.

## Làm bài
- Mỗi lần 1 câu, không sidebar; chỉ có tiến độ, thời gian và nút thoát.
- Thời gian là một thanh mảnh kèm số giây; đổi màu ở 5 giây cuối, không nhấp nháy.
- Đáp án là nút lớn (cao ≥ 56px), bấm được bằng phím 1–4.
- Đúng/sai thể hiện bằng màu + icon + chữ, không chỉ bằng màu.
- Màu tươi chỉ dùng cho đáp án và phản hồi; phần còn lại trung tính.
- Bố cục không bị nhảy khi hiện đúng/sai hoặc khi tự chuyển câu.
- Hiệu ứng ≤ 200ms; chỉ ăn mừng khi xong bài.

## Kết quả và ôn lại
- Hiện điểm, số câu đúng, sai, bỏ trống.
- Nút chính: "Ôn lại câu sai". Nút phụ: "Làm lại từ đầu".
- Khi ôn lại: hiện đáp án đúng và giải thích (nếu có) ngay dưới câu hỏi.
