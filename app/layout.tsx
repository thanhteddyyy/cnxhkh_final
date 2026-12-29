import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ôn thi CNXHKH — Trắc nghiệm & Đề kiểm tra",
  description:
    "Luyện tập trắc nghiệm Chủ nghĩa xã hội khoa học theo chương và đề kiểm tra với ba chế độ Thi, Quiz có bấm giờ và Quiz không bấm giờ.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="min-h-full bg-[var(--background)] text-[var(--foreground)] font-sans flex flex-col">
        {children}
      </body>
    </html>
  );
}
