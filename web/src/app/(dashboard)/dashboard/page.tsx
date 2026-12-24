"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth-context";
import { dashboardPathForRole } from "@/lib/rbac";

export default function DashboardIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    router.replace(dashboardPathForRole(user.role));
  }, [loading, user, router]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center text-slate-600">
      ড্যাশবোর্ড লোড হচ্ছে...
    </div>
  );
}
