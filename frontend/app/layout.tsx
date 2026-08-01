import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forge IDE",
  description: "Browser development workspace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full bg-[#0b0b0b] font-mono text-[#e5e5e5]">{children}</body>
    </html>
  );
}
