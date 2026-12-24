import { api } from "@/lib/axios";
import type { AuthUser, UserRole } from "@/types/auth";

export type AdminStats = {
  total: number;
  admins: number;
  users: number;
  recent: Array<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
  }>;
};

export async function fetchAdminStats(): Promise<AdminStats> {
  const { data } = await api.get<AdminStats>("/users/stats");
  return data;
}

export async function fetchUsers(): Promise<AuthUser[]> {
  const { data } = await api.get<{ users: AuthUser[] }>("/users");
  return data.users;
}

export async function updateUserRole(id: string, role: UserRole): Promise<AuthUser> {
  const { data } = await api.patch<{ user: AuthUser }>(`/users/${id}/role`, { role });
  return data.user;
}
