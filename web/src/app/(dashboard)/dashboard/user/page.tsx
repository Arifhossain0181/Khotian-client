"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth-context";

function ActionCard({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_6px_20px_rgba(24,38,29,0.04)] transition hover:-translate-y-0.5 hover:border-[#c9d8ce] hover:shadow-[0_10px_28px_rgba(24,38,29,0.08)]"
    >
      <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[#eef5f1] text-[var(--forest)] ring-1 ring-[#dbe8e1]">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-medium text-[var(--ink)]">{title}</p>
        <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{description}</p>
      </div>
      <span aria-hidden="true" className="ml-auto pt-1 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--forest)]">→</span>
    </Link>
  );
}

export default function UserDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role === "ADMIN") {
      router.replace("/dashboard/admin");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="py-10 text-center text-[var(--ink-muted)]">লোড হচ্ছে...</div>;
  }

  if (user.role === "ADMIN") {
    return <div className="py-10 text-center text-[var(--ink-muted)]">রিডাইরেক্ট হচ্ছে...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[var(--moss)]">
            <span className="h-px w-5 bg-[var(--moss)]/50" />
            আমার কাজের জায়গা
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">
            স্বাগতম, {user.name}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
            আপনার দলিল, তুলনা ও রিপোর্ট এক জায়গা থেকে পরিচালনা করুন।
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full border border-[#e3ddd2] bg-[#f8f6f1] px-3 py-1.5 text-xs font-semibold text-[#6a6254]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9a9488]" />
          ভূমিকা: ব্যবহারকারী
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_6px_20px_rgba(24,38,29,0.04)]">
          <p className="text-sm text-[var(--ink-muted)]">অ্যাকাউন্ট</p>
          <p className="mt-2 truncate font-medium text-[var(--ink)]">{user.email}</p>
          <p className="mt-2 text-xs text-[var(--ink-muted)]">সক্রিয় সেশন</p>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_6px_20px_rgba(24,38,29,0.04)]">
          <p className="text-sm text-[var(--ink-muted)]">প্রবেশাধিকার</p>
          <p className="font-display mt-2 text-2xl font-semibold text-[var(--forest)]">স্ট্যান্ডার্ড</p>
          <p className="mt-2 text-xs text-[var(--ink-muted)]">নিজস্ব দলিল ও রিপোর্ট</p>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_6px_20px_rgba(24,38,29,0.04)]">
          <p className="text-sm text-[var(--ink-muted)]">নিরাপত্তা</p>
          <p className="font-display mt-2 text-2xl font-semibold text-[var(--ink)]">সুরক্ষিত</p>
          <p className="mt-2 text-xs text-[var(--ink-muted)]">JWT + রিফ্রেশ সেশন</p>
        </div>
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold text-[var(--ink)]">দ্রুত শুরু করুন</h2>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">আপনার সবচেয়ে ব্যবহৃত কাজগুলো।</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <ActionCard
            href="/documents"
            title="দলিলসমূহ"
            description="আপনার দলিল আপলোড করুন, দেখুন ও পরিচালনা করুন।"
            icon={
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                <path d="M14 3v5h5M9 13h6M9 17h4" />
              </svg>
            }
          />
          <ActionCard
            href="/comparisons"
            title="তুলনা"
            description="দুইটি দলিল বা খতিয়ানের পার্থক্য সহজে বুঝুন।"
            icon={
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M7 7h11l-3-3m3 3-3 3M17 17H6l3-3m-3 3 3 3" />
              </svg>
            }
          />
          <ActionCard
            href="/reports"
            title="রিপোর্ট"
            description="প্রয়োজনীয় রিপোর্ট তৈরি করুন ও ডাউনলোড করুন।"
            icon={
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M4 19h16M7 16V9m5 7V5m5 11v-7" />
              </svg>
            }
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#dbe8e1] bg-[#f3f8f5] p-5">
        <p className="font-medium text-[var(--forest)]">আপনার ডেটা সুরক্ষিত</p>
        <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">
          এই ড্যাশবোর্ড আপনার ভূমিকা অনুযায়ী দেখানো হচ্ছে। প্রশাসনিক সেটিংস কেবল অ্যাডমিনদের জন্য উন্মুক্ত।
        </p>
      </div>
    </div>
  );
}
