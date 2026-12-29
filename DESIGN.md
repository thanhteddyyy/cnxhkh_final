# DESIGN.md: Web ôn thi CNXHKH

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
  ở các màn Trang chọn bài, Làm bài, Kết quả và Làm lại câu sai.

## Trang chọn bài
- Màn vào chính của ứng dụng (không phải landing page): ba nhóm **Ôn theo chương**, **Đề kiểm tra** và **Ngân hàng câu hỏi**.
- Mỗi mục hiển thị rõ số câu hợp lệ và số câu sai đang lưu trong `localStorage` (kèm lối tắt ôn lại câu sai nếu có).
- **Ôn theo chương:** cho phép chọn `10`, `20`, `40` hoặc `Tất cả`; lấy ngẫu nhiên câu hỏi, ẩn mức vượt quá số câu hiện có.
- **Đề kiểm tra:** luôn đủ câu và giữ đúng thứ tự đề gốc.
- **Ngân hàng câu hỏi:** cho phép chọn `10`, `20`, `40` (lấy ngẫu nhiên câu hỏi) hoặc `Tất cả` (giữ đúng thứ tự gốc).
- Chọn một trong ba chế độ dùng chung cho cả ba nhóm: **Thi**, **Quiz có bấm giờ**, **Quiz không bấm giờ** (`Từng câu` hoặc `Xem toàn bộ`).
- Trình bày gọn, dễ quét (không mặc định lưới 3 card); có nút **Làm lại câu sai** ngay trên trang chọn bài khi có câu sai đã lưu.

## Làm bài
- **Chung cho mọi chế độ:**
  - Không đảo thứ tự lựa chọn (`options[]`) để giữ đúng các câu kiểu "Cả A và B đều đúng".
  - Bỏ qua từng câu thiếu đáp án (`answer = null`) hoặc lỗi định dạng; một câu lỗi không làm hỏng cả bộ.
  - Đáp án là nút lớn (cao ≥ 56px), bấm được bằng chuột, chạm và phím 1–4.
  - Đúng/sai thể hiện bằng màu + icon + chữ, không chỉ bằng màu.
  - Màu tươi chỉ dùng cho đáp án và phản hồi; phần còn lại trung tính.
  - Hiệu ứng ≤ 200ms; không nhấp nháy cảnh báo thời gian; chỉ ăn mừng nhẹ khi xong bài.
- **Chế độ Thi:**
  - Đếm giờ cho cả bài (mặc định 1 phút mỗi câu, chỉnh được); thanh thời gian đổi màu ở 60 giây cuối, không nhấp nháy.
  - Có bảng số câu (bên phải trên máy tính, thu gọn trên điện thoại); chuyển câu và đổi đáp án tự do.
  - Không hiện đúng/sai khi đang làm; hỏi xác nhận khi nộp mà còn câu trống; nộp bài hoặc hết giờ chấm toàn bộ một lần.
- **Chế độ Quiz có bấm giờ:**
  - Mỗi lần 1 câu, không sidebar; chỉ có tiến độ, thời gian và nút thoát.
  - Mặc định 30 giây mỗi câu (chỉnh được), tính theo deadline; đổi màu ở 5 giây cuối, không nhấp nháy.
  - Chọn đáp án là khóa, hiện đúng/sai 1,5 giây rồi tự sang câu kế; bố cục không nhảy khi hiện đúng/sai hoặc đổi câu.
- **Chế độ Quiz không bấm giờ:**
  - Chọn bố cục **Từng câu** hoặc **Xem toàn bộ**.
  - Chọn đáp án là khóa câu đó và hiện đúng/sai ngay; ở chế độ **Từng câu** phải bấm nút mới sang câu kế.

## Kết quả và làm lại câu sai
- Hiện điểm (thang 10), số câu đúng, sai, bỏ trống và chi tiết từng câu (hiển thị đáp án đúng và giải thích ngắn gọn nếu câu hỏi có sẵn).
- Nút chính: **Làm lại câu sai** (gồm cả câu sai và bỏ trống). Nút phụ: **Làm lại từ đầu** và **Về trang chọn bài**.
- Lưu id câu sai và câu bỏ trống vào `localStorage`; tắt web mở lại vẫn còn.
- Khi làm lại câu sai: không giới hạn giờ, hiện đáp án đúng và giải thích (nếu có). Trả lời đúng thì xóa khỏi danh sách đã lưu, sai thì giữ lại; bấm nút mới sang câu kế.

## Câu cần kiểm tra lại
- Câu có `needsReview = true` hiện nhãn nhỏ "Cần kiểm tra lại" (icon + chữ, màu trung tính, không giống màu đúng/sai) ngay cạnh số câu ở cả ba chế độ làm bài, màn Kết quả và màn Làm lại câu sai.
- Vẫn chấm điểm bình thường; khi đổi `needsReview` thành `false`, nhãn tự biến mất.
