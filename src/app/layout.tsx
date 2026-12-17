import type { Metadata } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import 'katex/dist/katex.min.css';
import { Navbar } from '@/components/Navbar';
import './globals.css';

const sansFont = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans-vn',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '600', '700'],
  variable: '--font-mono-code',
});

export const metadata: Metadata = {
  title: 'Ôn Thi Toán 10 & Vật lí 10 — Kết nối tri thức HK1',
  description:
    'Hệ thống đề gốc từ các trường THPT / Sở GD và bộ đề tự luyện chuẩn cấu trúc 2025 (Giữa HK1 & Cuối HK1) kèm bài tập theo chương Toán 10 & Vật lí 10 KNTT, chấm điểm tự động và lời giải chi tiết.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${sansFont.variable} ${monoFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="no-print border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <div className="mx-auto max-w-6xl px-4">
            <p>
              Hệ thống luyện đề Toán 10 &amp; Vật lí 10 (SGK Kết nối tri thức với cuộc sống — Học kì 1).
              Chấm điểm phía máy chủ · Bảo mật dữ liệu Firebase.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
