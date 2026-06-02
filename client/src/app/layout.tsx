import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'IELTS Master - 雅思智能学习平台',
  description: '一站式雅思备考系统，测—学—练—考—改—析完整学习闭环',
  keywords: '雅思, IELTS, 英语学习, 在线教育, 模考',
  openGraph: {
    title: 'IELTS Master - 雅思智能学习平台',
    description: '一站式雅思备考系统，AI驱动的个性化学习体验',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
