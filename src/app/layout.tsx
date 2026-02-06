import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "智能股票出场计算器",
  description: "Apple 风格的高级金融计算器",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh">
      <body>
        <div className="bg-glow" />
        {children}
      </body>
    </html>
  );
}
