import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "খতিয়ান দলিল",
  description: "খতিয়ান ও দলিল ব্যবস্থাপনা",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
