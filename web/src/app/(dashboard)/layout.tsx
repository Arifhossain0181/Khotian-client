"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/store/auth-context";
import { dashboardPathForRole } from "@/lib/rbac";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      className={`rounded-md px-2.5 py-1.5 text-sm transition ${
        active
          ? "bg-[#eef5f1] font-medium text-[var(--forest)]"
          : "text-slate-700 hover:bg-slate-50 hover:text-[var(--forest)]"
      }`}
    >
      {label}
    </Link>
  );
}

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

  const dashboardHref = dashboardPathForRole(user.role);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link href={dashboardHref} className="text-lg font-semibold text-emerald-800">
              খতিয়ান দলিল
            </Link>
            <nav aria-label="ড্যাশবোর্ড" className="flex items-center gap-1 text-sm">
              <NavLink href={dashboardHref} label="ড্যাশবোর্ড" />
              <NavLink href="/documents" label="দলিল" />
              <NavLink href="/comparisons" label="তুলনা" />
              <NavLink href="/reports" label="রিপোর্ট" />
              {user.role === "ADMIN" && <NavLink href="/dashboard/admin/users" label="ব্যবহারকারী" />}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden rounded-full border border-[var(--line)] bg-[var(--paper-warm)] px-2.5 py-1 text-xs text-[var(--ink-muted)] sm:inline">
              {user.role === "ADMIN" ? "অ্যাডমিন" : "ব্যবহারকারী"}
            </span>
            <span className="hidden text-slate-600 md:inline">{user.name}</span>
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
