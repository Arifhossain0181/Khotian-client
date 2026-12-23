"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footerPrompt: string;
  footerLinkLabel: string;
  footerHref: string;
};

const HIGHLIGHTS = [
  {
    title: "নিরাপদ সংরক্ষণ",
    text: "আপনার দলিল ও খতিয়ানের তথ্য সুরক্ষিতভাবে এক জায়গায় থাকে।",
  },
  {
    title: "সহজ তুলনা",
    text: "নথির পার্থক্য দ্রুত বুঝুন, সিদ্ধান্ত নিন আত্মবিশ্বাসের সাথে।",
  },
  {
    title: "স্পষ্ট রিপোর্ট",
    text: "প্রয়োজনের সময় সুগঠিত রিপোর্ট তৈরি ও শেয়ার করুন।",
  },
];

function LandMark() {
  return (
    <svg viewBox="0 0 320 320" className="h-full w-full" aria-hidden="true">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="320" height="320" fill="url(#grid)" />
      <g fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M40 250 L140 150 L200 200 L280 120" />
        <path d="M280 120 L280 250 L40 250" />
        <path d="M140 150 L140 250" />
        <path d="M200 200 L200 250" />
        <circle cx="140" cy="150" r="4" fill="currentColor" />
        <circle cx="200" cy="200" r="4" fill="currentColor" />
        <circle cx="280" cy="120" r="4" fill="currentColor" />
        <circle cx="40" cy="250" r="4" fill="currentColor" />
      </g>
      <g stroke="currentColor" strokeWidth="0.8" opacity="0.7">
        <path d="M70 90 L70 130 M50 110 L90 110" />
        <path d="M240 60 L240 100 M220 80 L260 80" />
        <path d="M95 60 L95 84 M83 72 L107 72" />
      </g>
      <path
        d="M165 270 C165 240 185 225 210 225 C210 250 195 270 165 270 Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M165 270 C165 245 150 235 130 232 C128 252 140 268 165 270 Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footerPrompt,
  footerLinkLabel,
  footerHref,
}: AuthShellProps) {
  const pathname = usePathname();
  const uid = useId();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(900px 500px at -10% -10%, rgba(46,107,82,0.16), transparent 60%), radial-gradient(700px 420px at 100% 10%, rgba(201,164,92,0.18), transparent 60%), linear-gradient(180deg, #faf8f3 0%, #f3ede2 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(var(--ink) 1px, transparent 1px), linear-gradient(90deg, var(--ink) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between py-2">
          <Link href="/" className="group inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--forest)] text-[var(--paper)] shadow-sm">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 7.5 12 3l9 4.5-9 4.5-9-4.5Z" />
                <path d="M7 9.7V14c0 1.7 2.2 3 5 3s5-1.3 5-3V9.7" />
                <path d="M12 12v8" />
              </svg>
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-[var(--forest-dark)]">
              খতিয়ান দলিল
            </span>
          </Link>
          <p className="hidden text-sm text-[var(--ink-muted)] sm:block">ভূমি নথি ব্যবস্থাপনার বিশ্বস্ত সঙ্গী</p>
        </header>

        <div className="grid flex-1 items-stretch gap-6 py-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-10">
          <section className="relative hidden overflow-hidden rounded-[2rem] border border-[#d6cabb] bg-[var(--forest)] p-10 text-[#f3eee4] lg:flex lg:flex-col lg:justify-between">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage:
                  "linear-gradient(#f3eee4 1px, transparent 1px), linear-gradient(90deg, #f3eee4 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />
            <div aria-hidden="true" className="absolute -right-10 -top-10 h-56 w-56 text-[#f3eee4] opacity-[0.18]">
              <LandMark />
            </div>
            <div aria-hidden="true" className="absolute -bottom-8 left-10 h-64 w-64 text-[#f3eee4] opacity-[0.10]">
              <LandMark />
            </div>

            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#f3eee4]/25 bg-[#f3eee4]/5 px-3 py-1 text-xs tracking-[0.18em] text-[#e9e1d2]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
                LAND RECORD MANAGEMENT
              </p>
              <h2 className="font-display mt-8 max-w-md text-4xl leading-[1.25] font-semibold text-[#fbf8f2]">
                জমির নথি,
                <span className="block text-[#d8cba8]">এখন গুছানো ও নিরাপদ।</span>
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-[#d9d3c6]">
                খতিয়ান ও দলিল সংরক্ষণ, তুলনা এবং রিপোর্ট তৈরি করুন একটি আধুনিক, বিশ্বাসযোগ্য প্ল্যাটফর্মে।
              </p>
            </div>

            <div className="relative mt-12 space-y-5">
              {HIGHLIGHTS.map((item, index) => (
                <div key={item.title} className="flex gap-4">
                  <span className="mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-full border border-[#f3eee4]/25 bg-[#f3eee4]/5 font-display text-sm text-[#eadfbe]">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-[#f6f1e7]">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-[#cdc6b6]">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="relative mt-10 border-t border-[#f3eee4]/15 pt-5 text-xs tracking-wide text-[#cfc7b5]">
              নিরাপদ প্রবেশাধিকার • সংগঠিত তথ্য • দ্রুত সিদ্ধান্ত
            </p>
          </section>

          <section className="flex items-center justify-center">
            <div className="auth-rise w-full max-w-[540px] rounded-[2rem] border border-[var(--line)] bg-[#fffdf9]/90 p-7 shadow-[0_20px_60px_rgba(24,38,29,0.08)] backdrop-blur-sm sm:p-10">
              <div className="mb-8">
                <div className="mb-5 inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[var(--moss)]">
                  <span className="h-px w-6 bg-[var(--moss)]/50" />
                  {eyebrow}
                </div>
                <h1 className="font-display text-3xl leading-tight font-semibold text-[var(--ink)] sm:text-[2.1rem]">
                  {title}
                </h1>
                <p className="mt-3 text-[15px] leading-7 text-[var(--ink-muted)]">{description}</p>
              </div>

              <div className="mb-7 flex items-center gap-2 rounded-xl bg-[var(--paper-warm)] p-1.5">
                <Link
                  href="/login"
                  className={`flex-1 rounded-lg px-4 py-2.5 text-center text-sm font-medium transition-all ${
                    pathname === "/login"
                      ? "bg-white text-[var(--forest)] shadow-sm"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  লগইন
                </Link>
                <Link
                  href="/register"
                  className={`flex-1 rounded-lg px-4 py-2.5 text-center text-sm font-medium transition-all ${
                    pathname === "/register"
                      ? "bg-white text-[var(--forest)] shadow-sm"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  রেজিস্ট্রেশন
                </Link>
              </div>

              {children}

              <p className="mt-8 text-center text-sm text-[var(--ink-muted)]">
                {footerPrompt}{" "}
                <Link href={footerHref} className="font-semibold text-[var(--forest)] underline decoration-[var(--gold)] decoration-2 underline-offset-4 hover:text-[var(--forest-dark)]">
                  {footerLinkLabel}
                </Link>
              </p>
            </div>
          </section>
        </div>

        <footer className="py-4 text-center text-xs text-[#7a857d]">
          © {new Date().getFullYear()} খতিয়ান দলিল • ভূমি নথি ব্যবস্থাপনা
        </footer>
      </div>
      <span className="sr-only" id={uid} />
    </div>
  );
}
