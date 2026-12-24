"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth-context";
import { fetchUsers, updateUserRole } from "@/services/users";
import type { AuthUser, UserRole } from "@/types/auth";

function roleLabel(role: UserRole) {
  return role === "ADMIN" ? "অ্যাডমিন" : "ব্যবহারকারী";
}

export default function AdminUsersPage() {
  const { user, loading, refreshMe } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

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
    fetchUsers()
      .then((list) => {
        if (alive) setUsers(list);
      })
      .catch(() => {
        if (alive) setError("ব্যবহারকারী তালিকা লোড করা যায়নি।");
      })
      .finally(() => {
        if (alive) setBusy(false);
      });
    return () => {
      alive = false;
    };
  }, [loading, user, router]);

  async function onChangeRole(target: AuthUser, role: UserRole) {
    if (target.role === role) return;
    setSavingId(target.id);
    setError(null);
    try {
      const updated = await updateUserRole(target.id, role);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...u, role: updated.role } : u)));
      if (user && target.id === user.id) {
        await refreshMe();
      }
    } catch (err: unknown) {
      const msg =
        typeof err === "object" && err !== null && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(typeof msg === "string" ? msg : "ভূমিকা পরিবর্তন করা যায়নি।");
    } finally {
      setSavingId(null);
    }
  }

  if (loading || !user || user.role !== "ADMIN") {
    return <div className="py-10 text-center text-[var(--ink-muted)]">লোড হচ্ছে...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[var(--moss)]">
          <span className="h-px w-5 bg-[var(--moss)]/50" />
          অ্যাডমিন
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">ব্যবহারকারী ব্যবস্থাপনা</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">ব্যবহারকারীদের ভূমিকা (ADMIN/USER) নির্ধারণ করুন।</p>
      </div>

      {error && (
        <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">{error}</div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-[0_8px_24px_rgba(24,38,29,0.04)]">
        <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_160px_180px] gap-4 border-b border-[var(--line-light)] px-6 py-3 text-xs font-medium tracking-wide text-[var(--ink-muted)] md:grid">
          <span>নাম</span>
          <span>ইমেইল</span>
          <span>বর্তমান ভূমিকা</span>
          <span className="text-right">পরিবর্তন</span>
        </div>
        <ul className="divide-y divide-[var(--line-light)]">
          {users.map((u) => {
            const isSelf = u.id === user.id;
            return (
              <li key={u.id} className="grid gap-3 px-5 py-4 sm:px-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_160px_180px] md:items-center">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--ink)]">
                    {u.name} {isSelf && <span className="ml-2 text-xs font-normal text-[var(--moss)]">(আপনি)</span>}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-[var(--ink-muted)] md:hidden">{u.email}</p>
                </div>
                <p className="hidden truncate text-sm text-[var(--ink-muted)] md:block">{u.email}</p>
                <div>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                      u.role === "ADMIN"
                        ? "border-[#cfe3d8] bg-[#edf6f1] text-[var(--forest)]"
                        : "border-[#e3ddd2] bg-[#f8f6f1] text-[#6a6254]"
                    }`}
                  >
                    {roleLabel(u.role)}
                  </span>
                </div>
                <div className="md:text-right">
                  <label className="sr-only" htmlFor={`role-${u.id}`}>ভূমিকা</label>
                  <select
                    id={`role-${u.id}`}
                    value={u.role}
                    disabled={savingId === u.id}
                    onChange={(e) => void onChangeRole(u, e.target.value as UserRole)}
                    className="w-full rounded-lg border border-[var(--line)] bg-[#fffdfa] px-3 py-2 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--moss)] focus:ring-4 focus:ring-[rgba(46,107,82,0.08)] disabled:opacity-60 md:w-auto"
                  >
                    <option value="USER">ব্যবহারকারী (USER)</option>
                    <option value="ADMIN">অ্যাডমিন (ADMIN)</option>
                  </select>
                </div>
              </li>
            );
          })}
          {!busy && users.length === 0 && (
            <li className="px-6 py-10 text-center text-sm text-[var(--ink-muted)]">কোনো ব্যবহারকারী পাওয়া যায়নি।</li>
          )}
          {busy && <li className="px-6 py-10 text-center text-sm text-[var(--ink-muted)]">লোড হচ্ছে...</li>}
        </ul>
      </div>

      <p className="text-xs text-[var(--ink-muted)]">
        নোট: নিজের ভূমিকা পরিবর্তন করলে আপনার প্রবেশাধিকার সাথে সাথে বদলে যাবে।
      </p>
    </div>
  );
}
