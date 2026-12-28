import type { Metadata } from "next";
import { Inter, Noto_Sans_Bengali, Noto_Serif_Bengali } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const bodyFont = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-body",
  display: "swap",
});

const displayFont = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "খতিয়ান দলিল — ভূমি নথি ব্যবস্থাপনা",
  description:
    "খতিয়ান ও দলিল সংরক্ষণ, তুলনা এবং রিপোর্ট তৈরি করুন নিরাপদ ও সহজভাবে। আপনার ভূমি নথির জন্য একটি আধুনিক ডিজিটাল ঠিকানা।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={`${inter.variable} ${bodyFont.variable} ${displayFont.variable}`}>
      <body className="font-body antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
