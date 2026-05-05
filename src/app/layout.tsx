import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Code Collab Editor",
  description: "多人在线代码协作编辑器",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
