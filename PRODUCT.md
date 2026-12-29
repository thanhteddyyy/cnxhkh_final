# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Người dùng chính:** Sinh viên ôn thi cuối kỳ môn Chủ nghĩa xã hội khoa học (CNXHKH).
- **Bối cảnh & nhu cầu:** Cần luyện nhanh trắc nghiệm theo từng chương và thi thử bằng các đề kiểm tra cũ trên cả điện thoại và máy tính; theo dõi các câu làm sai/bỏ trống và luyện lại đến khi nắm chắc trước kỳ thi.

## Product Purpose
- Ứng dụng web luyện trắc nghiệm tĩnh (product, không phải landing page) phục vụ ôn thi cuối kỳ môn Chủ nghĩa xã hội khoa học.
- Tập trung hoàn toàn vào thực hành trắc nghiệm với ba nhóm nội dung (**Ôn theo chương**, **Đề kiểm tra** và **Ngân hàng câu hỏi**), ba chế độ làm bài (**Thi**, **Quiz có bấm giờ**, **Quiz không bấm giờ**), cùng vòng lặp **Làm lại câu sai** lưu bền vững trên trình duyệt.
- Thành công khi sinh viên mở web lên là chọn ngay bộ câu hỏi và chế độ phù hợp, chấm điểm chính xác, thấy rõ đáp án đúng, và giữ nguyên được danh sách câu sai cần ôn lại qua các phiên.

## Positioning
- Công cụ ôn thi tĩnh đóng gói sẵn dữ liệu JSON thật từ các bộ trắc nghiệm và đề thi cũ môn CNXHKH: vào làm ngay không cần đăng nhập, không tải file, không phụ thuộc máy chủ hay realtime.
- Linh hoạt giữa áp lực thi thử cả bài, phản xạ đếm giờ từng câu và học chậm không bấm giờ; giữ nguyên thứ tự đáp án gốc để không làm hỏng các câu tham chiếu chéo ("Cả A và B đều đúng").

## Operating Context
- Toàn bộ mã nguồn web, `DESIGN.md`, `PRODUCT.md`, dữ liệu JSON (`data/`) và các lệnh `npm` đặt tại `quiz-web/`.
- Các thư mục `exam/`, `quiz/`, `slide/` ở thư mục cha (`review_final/`) là kho tài liệu nguồn **chỉ đọc** — không sửa, xóa hay di chuyển.
- Sinh viên dùng trực tiếp trên trình duyệt máy tính (1440px) và điện thoại (375px); danh sách câu sai và cấu hình thời gian được lưu cục bộ qua `localStorage`.

## Capabilities and Constraints
- **Đã xác nhận:**
  - Dự án web sử dụng Next.js 16.5.3, React 19.3.1, Tailwind CSS 4 và TypeScript 5.
  - Dùng dữ liệu JSON tĩnh thật trong `quiz-web/data/chapters/` (8 bộ), `quiz-web/data/exams/` (5 đề) và `quiz-web/data/banks/` (4 bộ); không dùng dữ liệu mẫu, không tải file, không đăng nhập, không realtime.
  - **Trang chọn bài:**
    - Ba nhóm: **Ôn theo chương** (7 chương + Tổng hợp), **Đề kiểm tra** (5 đề HK203 & HK211) và **Ngân hàng câu hỏi** (`Ngân hàng 450 câu (2024)`, `Tuyển tập 150 câu ngân hàng đề`, `Tóm tắt trọng tâm & lưu ý tránh bẫy` và `Quiz Khánh Băng`). Hiển thị số câu và số câu sai đang lưu.
    - Theo chương: chọn `10`, `20`, `40` hoặc `Tất cả`, lấy ngẫu nhiên câu hỏi (ẩn mức vượt quá số câu hiện có).
    - Đề kiểm tra: luôn đủ câu và giữ đúng thứ tự đề gốc.
    - Ngân hàng câu hỏi: chọn `10`, `20`, `40` (lấy ngẫu nhiên câu hỏi) hoặc `Tất cả` (giữ đúng thứ tự gốc), giữ nguyên thứ tự đáp án.
  - **Ba chế độ (dùng cho cả hai nhóm):**
    - **Thi:** đếm giờ cả bài (mặc định 1 phút mỗi câu, chỉnh được), chuyển câu và đổi đáp án tự do, có bảng số câu; không hiện đúng/sai khi đang làm; hỏi lại khi nộp mà còn câu trống; nộp bài hoặc hết giờ chấm toàn bộ một lần.
    - **Quiz có bấm giờ:** từng câu một, mặc định 30 giây (chỉnh được), hiện đúng/sai 1,5 giây rồi tự sang câu kế.
    - **Quiz không bấm giờ:** chọn **Từng câu** hoặc **Xem toàn bộ**; chọn đáp án là hiện đúng/sai ngay; bố cục **Từng câu** bấm nút mới sang câu kế.
  - **Câu sai & bỏ trống (`localStorage`):**
    - Lưu id câu sai và câu bỏ trống bền vững qua các lần tắt/mở web.
    - Nút **Làm lại câu sai** có ở cả trang kết quả và trang chọn bài.
    - Khi làm lại câu sai: trả lời đúng thì xóa khỏi danh sách, sai thì giữ lại; hiện đáp án đúng và giải thích ngắn gọn nếu câu hỏi có sẵn (hiện đã phủ đủ 660 câu phần Ngân hàng câu hỏi).
  - **Độ tin cậy dữ liệu & bảo toàn thứ tự:**
    - Không đảo thứ tự lựa chọn (`options[]`).
    - Bỏ qua các câu `answer = null` hoặc lỗi định dạng; một câu lỗi không làm hỏng cả bộ.
    - Giữ nhãn trung tính **Cần kiểm tra lại** cho câu có `needsReview = true` ở mọi chế độ, màn kết quả và khi làm lại câu sai (vẫn chấm điểm bình thường).
  - **Ẩn nguồn tài liệu:** tuyệt đối không hiển thị `sourceFile`, `sourcePage`, số trang, số slide, tên file gốc hay trích dẫn trên giao diện.
- **Quyết định mở (chưa chốt):**
  - Tên chính thức của ứng dụng (hiện gọi theo mục đích "Ôn thi CNXHKH").
  - Đợi người dùng duyệt lại 25 câu đang có `needsReview = true` (theo `needs_review.md` và `suspicious_answers.md`).

## Evidence on Hand
- Dữ liệu JSON thật trong `quiz-web/data/`:
  - `quiz-web/data/chapters/`: 8 file (`chuong-1.json` đến `chuong-7.json`, `tong-hop.json`) — **689 câu** duy nhất.
  - `quiz-web/data/exams/`: 5 file (`hk203-ca-13h.json`, `hk203-ca-16h.json`, `hk203-kiem-tra-lai.json`, `hk211-ca-7h.json`, `hk211-ca-9h.json`) — **197 câu**.
  - `quiz-web/data/banks/`: 4 file (`ngan-hang-450.json` — **450 câu**, `tuyen-tap-150.json` — **150 câu**, `tom-tat-trong-tam.json` — **45 câu**, `quiz-khanh-bang.json` — **15 câu**).
- `quiz-web/needs_review.md` và `quiz-web/suspicious_answers.md`: hồ sơ đối chiếu đáp án.
- `quiz-web/DESIGN.md`: tài liệu quy tắc thiết kế đã cập nhật.
- **Không có sẵn (không được bịa đặt):** nội dung lý thuyết đầy đủ, số liệu người dùng, testimonial hay tuyên bố tiếp thị. (Trường `explanation` chỉ được bổ sung cho 660 câu thuộc `quiz-web/data/banks/`.)

## Product Principles
- **Vào thẳng việc luyện đề:** không landing page, không đăng nhập, không bước tải file; mở web là chọn chương hoặc đề và bắt đầu ngay.
- **Trung thực với dữ liệu gốc:** không đảo thứ tự lựa chọn, không tự bịa giải thích, không để lộ nguồn tài liệu, và gắn nhãn minh bạch cho các câu cần kiểm tra lại.
- **Lấy danh sách câu sai làm trọng tâm:** câu sai và bỏ trống được lưu tự động trên thiết bị và xóa dần khi làm lại đúng.
- **Chịu lỗi êm ái:** bỏ qua từng câu lỗi/thiếu đáp án thay vì làm sập cả bộ đề.

## Accessibility & Inclusion
- Hỗ trợ đầy đủ tiếng Việt có dấu rõ ràng (`Be Vietnam Pro`).
- Sử dụng tốt trên cả màn hình điện thoại (375px) và máy tính (1440px).
- Phản hồi đúng/sai kết hợp màu sắc, biểu tượng và chữ (không chỉ dùng màu); nhãn **Cần kiểm tra lại** dùng màu trung tính tách biệt hoàn toàn với màu đúng/sai.
- Hỗ trợ chọn đáp án bằng chuột, chạm và bàn phím (`1–4`), vùng bấm đáp án cao ≥ 56px.
