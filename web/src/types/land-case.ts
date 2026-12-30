export type LandCaseStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "UNDER_REVIEW"
  | "COMPLETED"
  | "ARCHIVED";

export type LandCaseAssignee = {
  id: string;
  name: string;
  email: string;
  assignedAt: string;
};

export type LandCase = {
  id: string;
  workspaceId: string;
  title: string;
  description: string | null;
  district: string | null;
  upazila: string | null;
  mouza: string | null;
  status: LandCaseStatus;
  note: string | null;
  createdBy: { id: string; name: string; email: string } | null;
  assignees: LandCaseAssignee[];
  documentsCount: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type LandCaseListResponse = {
  items: LandCase[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pageCount: number;
    sort: string;
  };
};

export type LandCaseActivity = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  actor: { id: string; name: string; email: string } | null;
};
