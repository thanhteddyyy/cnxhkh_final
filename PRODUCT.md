# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Người dùng chính:** Sinh viên ôn thi cuối kỳ môn Chủ nghĩa xã hội khoa học (CNXHKH).
- **Bối cảnh & nhu cầu:** Cần ôn nhanh lý thuyết trọng tâm 7 chương và luyện trắc nghiệm dưới áp lực thời gian trên cả điện thoại và máy tính; phát hiện nhanh câu sai và ôn lại ngay trong giai đoạn nước rút trước kỳ thi.

## Product Purpose
- Ứng dụng web học tập (product, không phải landing page) phục vụ ôn thi cuối kỳ môn Chủ nghĩa xã hội khoa học.
- Kết hợp hai luồng cốt lõi: đọc lý thuyết 7 chương có cấu trúc rõ ràng và làm trắc nghiệm có đếm giờ theo từng câu kèm vòng lặp ôn lại câu sai.
- Thành công khi sinh viên mở web lên là chọn ngay chương/bộ đề để học hoặc làm bài, nắm rõ kết quả đúng/sai và duy trì được tiến độ học cũng như danh sách câu sai qua các phiên trên cùng trình duyệt.

## Positioning
- Công cụ ôn thi tĩnh, đóng gói sẵn dữ liệu JSON cho môn CNXHKH: vào học ngay không cần đăng nhập, không tải file thủ công, không phụ thuộc máy chủ hay kết nối realtime.
- Tối ưu cho nhịp ôn thi tập trung: đếm ngược từng câu, chọn nhanh bằng phím 1–4, ôn trực tiếp câu sai và ẩn hoàn toàn dấu vết nguồn tài liệu gốc.

## Operating Context
- Toàn bộ mã nguồn web, `DESIGN.md`, `PRODUCT.md` và các lệnh `npm` đặt tại `quiz-web/`.
- Các thư mục `exam/`, `quiz/`, `slide/` ở thư mục cha (`review_final/`) là kho tài liệu nguồn **chỉ đọc** — không sửa, xóa hay di chuyển.
- Sinh viên dùng trực tiếp trên trình duyệt máy tính (1440px) và điện thoại (375px); dữ liệu tiến độ được lưu cục bộ trên trình duyệt qua `localStorage`.

## Capabilities and Constraints
- **Đã xác nhận:**
  - Dự án web hiện có tại `quiz-web/` sử dụng Next.js 16.5.3, React 19.3.1, Tailwind CSS 4 và TypeScript 5.
  - Dữ liệu là JSON tĩnh đóng gói sẵn; không có tính năng tải/upload file, không có đăng nhập/tài khoản, không có realtime hay backend.
  - **Màn chọn chương hoặc bộ đề:** chọn đọc lý thuyết theo từng chương (7 chương) hoặc chọn làm trắc nghiệm theo từng chương (7 chương) và đề thi thử tổng hợp.
  - **Lý thuyết 7 chương:** trình bày kiến thức theo 7 chương kèm mục lục điều hướng rõ ràng.
  - **Trắc nghiệm có đếm giờ:** hiển thị từng câu một, đếm ngược theo từng câu (đổi màu cảnh báo ở 5 giây cuối), hỗ trợ phím tắt 1–4, phản hồi đúng/sai rõ ràng, màn kết quả (điểm, đúng, sai, bỏ trống) và chế độ ôn lại câu sai kèm đáp án đúng + giải thích (nếu có).
  - **Lưu cục bộ (`localStorage`):** lưu tiến độ chương đã đọc, kết quả gần nhất và danh sách câu sai để ôn lại khi mở lại trình duyệt.
  - **Ẩn nguồn tài liệu:** tuyệt đối không hiển thị số trang, số slide, tên file gốc, link "Xem nguồn" hay chú thích trích dẫn ở các màn Lý thuyết, Làm bài và Kết quả.
- **Quyết định mở (chưa chốt):**
  - Chi tiết cấu hình đề thi thử tổng hợp (số câu mỗi đề, số giây mặc định cho mỗi câu, quy tắc trộn câu hỏi/đáp án).
  - Cấu trúc schema JSON cụ thể cho dữ liệu 7 chương lý thuyết và ngân hàng câu hỏi (chưa được chuyển đổi từ tài liệu nguồn sang JSON trong `quiz-web/`).
  - Tên chính thức của ứng dụng (chưa chốt; tạm gọi theo mục đích "Ôn thi CNXHKH").

## Evidence on Hand
- Kho tài liệu nguồn chỉ đọc tại thư mục cha `review_final/` (chưa chuyển sang JSON trong `quiz-web/`):
  - `slide/`: 7 bộ slide chương 1–7 (`BK_CNXHKH_Chương 1 (1).pptx` đến `BK_CNXHKH_Chương 7.pptx`).
  - `quiz/`: `Bài kiểm tra trắc nghiệm số 1/2/3_ Attempt review.pdf` và `ussh_mcq.pdf`.
  - `exam/mcq/`: `215-cau-hoi-va-dap-an-trac-nghiem-chu-nghia-xa-hoi-khoa-hoc.pdf`, `chu_nghia_xa_hoi_khoa_hoc_bo_cau_hoi_trac_nghiem_va_tu_luan.docx`.
  - `exam/old_exam/`: `CNXHKH_CuoiKi_HK202.pdf`, `CNXHKH_CuoiKi_HK203.pdf`, `CNXHKH_CuoiKi_HK211_7h.pdf`, `CNXHKH_CuoiKi_HK211_9h.pdf`, `Đáp án tham khảo CNXHKH - HK203 & HK211.pdf`.
- `quiz-web/DESIGN.md`: tài liệu quy tắc thiết kế đã xác nhận cho dự án.
- **Không có sẵn (không được bịa đặt):** số liệu người dùng, testimonial, nhận xét sinh viên hay các tuyên bố tiếp thị.

## Product Principles
- **Vào thẳng việc học:** không landing page quảng bá, không đăng nhập, không bước tải file; mở web là chọn chương hoặc bộ đề ngay.
- **Sạch dấu vết nguồn:** nội dung ôn tập tự nhiên, mạch lạc; không để lộ tên file, số slide, số trang hay trích dẫn gốc trên giao diện.
- **Lấy ôn câu sai làm đòn bẩy:** mỗi lượt làm bài dẫn thẳng tới việc xem lỗi sai, hiểu đáp án đúng và luyện lại ngay các câu chưa vững.
- **Tĩnh và bền vững tại thiết bị:** dữ liệu JSON tĩnh giúp tải nhanh, kết hợp `localStorage` để giữ tiến độ và danh sách câu sai mà không cần tài khoản.

## Accessibility & Inclusion
- Hỗ trợ đầy đủ tiếng Việt có dấu rõ ràng.
- Sử dụng tốt trên cả màn hình điện thoại (375px) và máy tính (1440px).
- Phản hồi đúng/sai kết hợp màu sắc, biểu tượng và chữ (không chỉ dùng màu); hỗ trợ chọn đáp án bằng bàn phím (phím 1–4) và vùng bấm đáp án đủ lớn (cao ≥ 56px).
