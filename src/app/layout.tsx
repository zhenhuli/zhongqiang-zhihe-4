import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '团队文档协作系统',
  description: '支持多人在线编辑、版本管理的文档协作平台',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="h-full">{children}</body>
    </html>
  );
}
