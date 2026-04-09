import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEONPRINT – Shape Character Art Studio",
  description: "Geometric and shape-based ASCII art with a glassmorphism interface.",
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
