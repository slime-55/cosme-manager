import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "COSME NOTE — マイコレクション",
  description: "お気に入りのコスメと、その使用期限を記録するコスメノート。",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
