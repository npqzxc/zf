import './globals.css';
import { Toaster } from 'react-hot-toast';
import type { Metadata } from 'next';
import AuthInitializer from '@/components/auth/AuthInitializer';

export const metadata: Metadata = {
  title: '🏠 租房信息发布与查询平台',
  description: '面向大学生租房场景的 Web 平台',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <AuthInitializer />
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
