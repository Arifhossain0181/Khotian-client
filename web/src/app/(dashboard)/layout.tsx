"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/store/auth-context";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-600">
        লোড হচ্ছে...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link href="/documents" className="text-lg font-semibold text-emerald-800">
              খতিয়ান দলিল
            </Link>
            <nav aria-label="ড্যাশবোর্ড" className="flex items-center gap-4 text-sm text-slate-700">
              <Link href="/documents" className="hover:text-emerald-700">দলিল</Link>
              <Link href="/comparisons" className="hover:text-emerald-700">তুলনা</Link>
              <Link href="/reports" className="hover:text-emerald-700">রিপোর্ট</Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:inline">{user.name}</span>
            <button
              type="button"
              onClick={() => void logout().then(() => router.replace("/login"))}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
            >
              লগআউট
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
