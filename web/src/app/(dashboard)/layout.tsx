"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { dashboardPathForRole } from "@/lib/rbac";
import { fetchWorkspaces } from "@/services/workspaces";
import { useAuth } from "@/store/auth-context";
import { useWorkspaceStore } from "@/store/workspace-store";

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
  const tNav = useTranslations("nav");
  const tBrand = useTranslations();
  const { activeWorkspaceId, setActiveWorkspaceId, locale, setLocale } = useWorkspaceStore();

  const { data: workspaces } = useQuery({
    queryKey: ["workspaces", user?.id],
    queryFn: fetchWorkspaces,
    enabled: Boolean(user),
  });

  useEffect(() => {
    if (!workspaces?.length) return;
    const valid = workspaces.some((ws) => ws.id === activeWorkspaceId);
    if (!valid) {
      setActiveWorkspaceId(workspaces[0].id);
    }
  }, [workspaces, activeWorkspaceId, setActiveWorkspaceId]);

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
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-5">
            <Link href={dashboardHref} className="text-lg font-semibold text-emerald-800">
              {tBrand("brand")}
            </Link>
            <nav aria-label={tNav("dashboard")} className="flex flex-wrap items-center gap-1 text-sm">
              <NavLink href={dashboardHref} label={tNav("dashboard")} />
              <NavLink href="/workspaces" label="Workspaces" />
              <NavLink href="/land-cases" label="Land Cases" />
              <NavLink href="/documents" label={tNav("documents")} />
              <NavLink href="/comparisons" label={tNav("comparisons")} />
              <NavLink href="/reports" label={tNav("reports")} />
              {user.role === "ADMIN" && <NavLink href="/dashboard/admin/users" label={tNav("users")} />}
            </nav>
          </div>
          <div className="flex items-center gap-2.5 text-sm">
            {workspaces && workspaces.length > 0 && (
              <select
                aria-label={tBrand("workspace.label")}
                value={activeWorkspaceId ?? workspaces[0].id}
                onChange={(e) => setActiveWorkspaceId(e.target.value)}
                className="hidden max-w-[180px] truncate rounded-md border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1.5 text-xs text-[var(--ink)] sm:inline-block"
              >
                {workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>
                    {ws.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
              className="rounded-md border border-[var(--line)] px-2 py-1 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--paper-warm)]"
            >
              {locale === "bn" ? "EN" : "বাংলা"}
            </button>
            <span className="hidden rounded-full border border-[var(--line)] bg-[var(--paper-warm)] px-2.5 py-1 text-xs text-[var(--ink-muted)] md:inline">
              {user.role === "ADMIN" ? "অ্যাডমিন" : "ব্যবহারকারী"}
            </span>
            <span className="hidden text-slate-600 lg:inline">{user.name}</span>
            <button
              type="button"
              onClick={async () => {
                try {
                  await logout();
                } finally {
                  setActiveWorkspaceId(null);
                  router.replace("/login");
                }
              }}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
            >
              {tNav("logout")}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
