export type WorkspaceRole = "OWNER" | "ADMIN" | "REVIEWER" | "MEMBER" | "VIEWER";

export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logoUrl?: string | null;
  role: WorkspaceRole;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type WorkspaceDetail = WorkspaceSummary & {
  memberCount: number;
  landCaseCount: number;
};

export type WorkspaceMember = {
  id: string;
  role: WorkspaceRole;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

export type WorkspaceInvitationStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED"
  | "CANCELLED";

export type WorkspaceInvitation = {
  id: string;
  email: string;
  role: WorkspaceRole;
  status: WorkspaceInvitationStatus;
  expiresAt: string;
  respondedAt: string | null;
  createdAt: string;
  invitedBy: { id: string; name: string; email: string };
  acceptedBy: { id: string; name: string; email: string } | null;
  token?: string; // returned only on creation
};
