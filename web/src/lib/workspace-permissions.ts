import type { WorkspaceRole } from "@/types/workspace";

export type WorkspacePermission =
  | "workspace:update"
  | "workspace:delete"
  | "workspace:manage_members"
  | "workspace:manage_roles"
  | "case:create"
  | "case:update"
  | "case:archive"
  | "case:delete";

const ROLE_PERMS: Record<WorkspaceRole, readonly WorkspacePermission[]> = {
  OWNER: [
    "workspace:update",
    "workspace:delete",
    "workspace:manage_members",
    "workspace:manage_roles",
    "case:create",
    "case:update",
    "case:archive",
    "case:delete",
  ],
  ADMIN: [
    "workspace:update",
    "workspace:manage_members",
    "case:create",
    "case:update",
    "case:archive",
    "case:delete",
  ],
  REVIEWER: ["case:create", "case:update"],
  MEMBER: ["case:create", "case:update"],
  VIEWER: [],
};

export function can(role: WorkspaceRole | undefined | null, permission: WorkspacePermission): boolean {
  if (!role) return false;
  return ROLE_PERMS[role].includes(permission);
}

export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  REVIEWER: "Reviewer",
  MEMBER: "Member",
  VIEWER: "Viewer",
};

export const ROLE_LABELS_BN: Record<WorkspaceRole, string> = {
  OWNER: "ওনার",
  ADMIN: "অ্যাডমিন",
  REVIEWER: "রিভিউয়ার",
  MEMBER: "মেম্বার",
  VIEWER: "ভিউয়ার",
};
