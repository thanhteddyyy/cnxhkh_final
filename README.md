# Ôn thi CNXHKH — Quiz Web

Ứng dụng web luyện trắc nghiệm tĩnh phục vụ ôn thi cuối kỳ môn **Chủ nghĩa xã hội khoa học (CNXHKH)**, được xây dựng bằng [Next.js](https://nextjs.org) (16.5.3), React 19, Tailwind CSS 4 và TypeScript.

Dữ liệu câu hỏi được đóng gói sẵn trong thư mục `data/` (`chapters/` và `exams/`), không cần đăng nhập, không cần cơ sở dữ liệu hay cấu hình biến môi trường. Các câu làm sai và cấu hình làm bài được lưu trực tiếp trên `localStorage` của trình duyệt.

## Yêu cầu hệ thống

- [Node.js](https://nodejs.org/) phiên bản **20 trở lên**
- `npm` (đi kèm với Node.js)

## Cách chạy web trên máy (Local)

1. Mở terminal và di chuyển vào thư mục `quiz-web`:

   ```bash
   cd quiz-web
   ```

2. Cài đặt các thư viện phụ thuộc (chỉ cần chạy lần đầu hoặc khi `package.json` thay đổi):

   ```bash
   npm install
   ```

3. Khởi chạy server phát triển (development):

   ```bash
   npm run dev
   ```

4. Mở trình duyệt và truy cập địa chỉ:

   [http://localhost:3000](http://localhost:3000)

## Các lệnh khác

- **Build và chạy bản production trên local:**

  ```bash
  npm run build
  npm run start
  ```

- **Kiểm tra lỗi lint:**

  ```bash
  npm run lint
  ```
