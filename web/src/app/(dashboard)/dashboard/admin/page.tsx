"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth-context";
import { fetchAdminStats, type AdminStats } from "@/services/users";

function StatCard({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_6px_20px_rgba(24,38,29,0.04)]">
      <p className="text-sm text-[var(--ink-muted)]">{label}</p>
      <p className={`font-display mt-2 text-3xl font-semibold tracking-tight ${tone}`}>{value}</p>
      <p className="mt-2 text-xs text-[var(--ink-muted)]">{note}</p>
    </div>
  );
}

function roleLabel(role: "ADMIN" | "USER") {
  return role === "ADMIN" ? "অ্যাডমিন" : "ব্যবহারকারী";
}

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "ADMIN") {
      router.replace("/dashboard/user");
      return;
    }
    let alive = true;
    setBusy(true);
    fetchAdminStats()
      .then((data) => {
        if (alive) setStats(data);
      })
      .catch((err: unknown) => {
        const msg =
          typeof err === "object" && err !== null && "response" in err
            ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
            : null;
        if (alive) setError(typeof msg === "string" ? msg : "ড্যাশবোর্ড ডেটা লোড করা যায়নি।");
      })
      .finally(() => {
        if (alive) setBusy(false);
      });
    return () => {
      alive = false;
    };
  }, [loading, user, router]);

  if (loading || !user || user.role !== "ADMIN") {
    return <div className="py-10 text-center text-[var(--ink-muted)]">লোড হচ্ছে...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[var(--moss)]">
            <span className="h-px w-5 bg-[var(--moss)]/50" />
            অ্যাডমিন নিয়ন্ত্রণ
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">
            অ্যাডমিন ড্যাশবোর্ড
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
            স্বাগতম, {user.name}। এখানে ব্যবহারকারী ও সিস্টেমের সার্বিক অবস্থা দেখুন।
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full border border-[#cfe3d8] bg-[#edf6f1] px-3 py-1.5 text-xs font-semibold text-[var(--forest)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--moss)]" />
          ভূমিকা: অ্যাডমিন
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="মোট ব্যবহারকারী" value={busy ? "—" : String(stats?.total ?? 0)} note="নিবন্ধিত অ্যাকাউন্ট" tone="text-[var(--ink)]" />
        <StatCard label="অ্যাডমিন" value={busy ? "—" : String(stats?.admins ?? 0)} note="প্রশাসনিক প্রবেশাধিকার" tone="text-[var(--forest)]" />
        <StatCard label="সাধারণ ব্যবহারকারী" value={busy ? "—" : String(stats?.users ?? 0)} note="স্ট্যান্ডার্ড প্রবেশাধিকার" tone="text-[#6a6254]" />
        <StatCard label="আপনার ভূমিকা" value="ADMIN" note="পূর্ণ ব্যবস্থাপনা সক্ষম" tone="text-[var(--moss)]" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-[var(--line)] bg-white shadow-[0_8px_24px_rgba(24,38,29,0.04)]">
          <div className="flex items-center justify-between gap-4 border-b border-[var(--line-light)] px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">সাম্প্রতিক ব্যবহারকারী</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">সর্বশেষ নিবন্ধিত অ্যাকাউন্টসমূহ।</p>
            </div>
            <span className="rounded-full bg-[var(--paper-warm)] px-2.5 py-1 text-xs text-[var(--ink-muted)]">
              সর্বশেষ ৫ জন
            </span>
          </div>
          <ul className="divide-y divide-[var(--line-light)]">
            {(stats?.recent ?? []).map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--ink)]">{u.name}</p>
                  <p className="truncate text-sm text-[var(--ink-muted)]">{u.email}</p>
                </div>
                <span
                  className={`inline-flex flex-none rounded-full border px-2.5 py-1 text-xs font-medium ${
                    u.role === "ADMIN"
                      ? "border-[#cfe3d8] bg-[#edf6f1] text-[var(--forest)]"
                      : "border-[#e3ddd2] bg-[#f8f6f1] text-[#6a6254]"
                  }`}
                >
                  {roleLabel(u.role)}
                </span>
              </li>
            ))}
            {!busy && (stats?.recent?.length ?? 0) === 0 && (
              <li className="px-6 py-10 text-center text-sm text-[var(--ink-muted)]">এখনো কোনো ব্যবহারকারী নেই।</li>
            )}
            {busy && <li className="px-6 py-10 text-center text-sm text-[var(--ink-muted)]">লোড হচ্ছে...</li>}
          </ul>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-[0_8px_24px_rgba(24,38,29,0.04)]">
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">দ্রুত অ্যাকশন</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">প্রশাসনিক কাজগুলো এখানে থেকে শুরু করুন।</p>
          <div className="mt-5 space-y-3">
            <Link href="/dashboard/admin/users" className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--paper-warm)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[#efe7d8]">
              <span>ব্যবহারকারী ব্যবস্থাপনা</span>
              <span aria-hidden="true" className="text-[var(--ink-muted)]">→</span>
            </Link>
            <Link href="/documents" className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)]">
              <span>দলিলসমূহ দেখুন</span>
              <span aria-hidden="true" className="text-[var(--ink-muted)]">→</span>
            </Link>
            <Link href="/reports" className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)]">
              <span>রিপোর্ট দেখুন</span>
              <span aria-hidden="true" className="text-[var(--ink-muted)]">→</span>
            </Link>
          </div>
          <div className="mt-6 rounded-xl border border-[#dbe8e1] bg-[#f3f8f5] p-4">
            <p className="text-sm font-medium text-[var(--forest)]">RBAC সক্রিয়</p>
            <p className="mt-1 text-xs leading-6 text-[var(--ink-muted)]">
              এই পেজ ও <code className="rounded bg-white px-1 py-0.5">/users</code> API শুধু ADMIN ভূমিকার জন্য সুরক্ষিত।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
