import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/store/auth-context";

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
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
