export type WorkspaceRole = "OWNER" | "ADMIN" | "REVIEWER" | "MEMBER" | "VIEWER";

export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  role: WorkspaceRole;
  createdAt: string;
  updatedAt: string;
};
