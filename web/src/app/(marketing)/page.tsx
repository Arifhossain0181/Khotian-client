import Link from "next/link";

function LandMark() {
  return (
    <svg viewBox="0 0 320 320" className="h-full w-full" aria-hidden="true">
      <defs>
        <pattern id="mgrid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="320" height="320" fill="url(#mgrid)" />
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
    </svg>
  );
}

export default function MarketingPage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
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

      <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6">
        <div className="inline-flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--forest)] text-[var(--paper)] shadow-sm">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 7.5 12 3l9 4.5-9 4.5-9-4.5Z" />
              <path d="M7 9.7V14c0 1.7 2.2 3 5 3s5-1.3 5-3V9.7" />
              <path d="M12 12v8" />
            </svg>
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-[var(--forest-dark)]">খতিয়ান দলিল</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--ink)] hover:bg-white/60">লগইন</Link>
          <Link href="/register" className="rounded-lg bg-[var(--forest)] px-4 py-2 text-sm font-medium text-[#f7f4ee] shadow-sm hover:bg-[var(--forest-dark)]">শুরু করুন</Link>
        </div>
      </header>

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-6 pb-16 pt-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/70 px-3 py-1 text-xs tracking-[0.16em] text-[var(--moss)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
            LAND RECORD MANAGEMENT
          </p>
          <h1 className="font-display mt-8 text-4xl font-semibold leading-[1.2] text-[var(--ink)] sm:text-5xl lg:text-6xl">
            জমির খতিয়ান ও দলিল,
            <span className="mt-2 block text-[var(--forest)]">এক জায়গায় গুছিয়ে রাখুন।</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--ink-muted)]">
            দলিল সংরক্ষণ, তুলনা এবং রিপোর্ট তৈরি করুন নিরাপদ ও সহজভাবে। আপনার ভূমি নথির জন্য একটি আধুনিক ডিজিটাল ঠিকানা।
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-[var(--forest)] px-7 py-3.5 text-base font-semibold text-[#f7f4ee] shadow-[0_10px_24px_rgba(31,77,58,0.2)] transition hover:-translate-y-0.5 hover:bg-[var(--forest-dark)]"
            >
              বিনামূল্যে শুরু করুন
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-[var(--line)] bg-white/70 px-7 py-3.5 text-base font-semibold text-[var(--ink)] transition hover:bg-white"
            >
              অ্যাকাউন্টে লগইন
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--moss)]" />নিরাপদ সংরক্ষণ</span>
            <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--moss)]" />সহজ তুলনা</span>
            <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--moss)]" />স্পষ্ট রিপোর্ট</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="absolute -inset-4 rounded-[2.5rem] bg-[var(--forest)]/5 blur-2xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[2rem] border border-[#d6cabb] bg-[var(--forest)] p-8 text-[#f3eee4] shadow-[0_24px_70px_rgba(24,38,29,0.18)]">
            <div className="absolute -right-8 -top-8 h-56 w-56 opacity-[0.18] text-[#f3eee4]" aria-hidden="true"><LandMark /></div>
            <p className="text-xs tracking-[0.2em] text-[#d8ceba]">আপনার ডিজিটাল দলিল ঘর</p>
            <div className="mt-8 space-y-4">
              {[
                ["খতিয়ান রেকর্ড", "সংগঠিত ও অনুসন্ধানযোগ্য"],
                ["দলিল তুলনা", "পার্থক্য এক নজরে"],
                ["রিপোর্ট", "প্রয়োজনে সঙ্গে সঙ্গে"],
              ].map(([title, sub], i) => (
                <div key={title} className="flex items-center gap-4 rounded-2xl border border-[#f3eee4]/10 bg-[#f3eee4]/5 p-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f3eee4]/10 font-display text-[#eadfbe]">{i + 1}</span>
                  <div>
                    <p className="font-medium text-[#f7f3ea]">{title}</p>
                    <p className="text-sm text-[#cdc6b6]">{sub}</p>
                  </div>
                  <span className="ml-auto h-2 w-2 rounded-full bg-[var(--gold)]" />
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-2xl border border-[#f3eee4]/10 bg-[#102f23]/40 p-5">
              <p className="font-display text-2xl text-[#f6f1e7]">নিরাপদ। সহজ। বিশ্বাসযোগ্য।</p>
              <p className="mt-2 text-sm leading-6 text-[#cdc6b6]">ভূমি নথি ব্যবস্থাপনার জন্য তৈরি একটি আধুনিক সমাধান।</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
