import type { UserRole } from "@/types/auth";

export function dashboardPathForRole(role: UserRole): string {
  return role === "ADMIN" ? "/dashboard/admin" : "/dashboard/user";
}

export function isAdmin(role: UserRole | undefined | null): boolean {
  return role === "ADMIN";
}
