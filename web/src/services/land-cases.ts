import { api } from "@/lib/axios";
import type { LandCase, LandCaseActivity, LandCaseListResponse, LandCaseStatus } from "@/types/land-case";

export type ListLandCasesParams = {
  workspaceId: string;
  q?: string;
  status?: LandCaseStatus | "";
  page?: number;
  limit?: number;
  sort?: string;
  includeArchived?: boolean;
};

export async function fetchLandCases(params: ListLandCasesParams): Promise<LandCaseListResponse> {
  const { data } = await api.get<LandCaseListResponse>("/land-cases", { params });
  return data;
}

export async function fetchLandCase(id: string): Promise<LandCase> {
  const { data } = await api.get<{ landCase: LandCase }>(`/land-cases/${id}`);
  return data.landCase;
}

export async function createLandCase(payload: {
  workspaceId: string;
  title: string;
  description?: string;
  district?: string;
  upazila?: string;
  mouza?: string;
  status?: LandCaseStatus;
  assigneeUserIds?: string[];
}): Promise<LandCase> {
  const { data } = await api.post<{ landCase: LandCase }>("/land-cases", payload);
  return data.landCase;
}

export async function updateLandCase(
  id: string,
  payload: Partial<{
    title: string;
    description: string | null;
    district: string | null;
    upazila: string | null;
    mouza: string | null;
    status: LandCaseStatus;
    assigneeUserIds: string[];
  }>,
): Promise<LandCase> {
  const { data } = await api.patch<{ landCase: LandCase }>(`/land-cases/${id}`, payload);
  return data.landCase;
}

export async function archiveLandCase(id: string): Promise<LandCase> {
  const { data } = await api.patch<{ landCase: LandCase }>(`/land-cases/${id}/archive`, {});
  return data.landCase;
}

export async function deleteLandCase(id: string): Promise<void> {
  await api.delete(`/land-cases/${id}`);
}

export async function restoreLandCase(id: string): Promise<LandCase> {
  const { data } = await api.post<{ landCase: LandCase }>(`/land-cases/${id}/restore`, {});
  return data.landCase;
}

export async function fetchLandCaseActivity(id: string): Promise<LandCaseActivity[]> {
  const { data } = await api.get<{ activity: LandCaseActivity[] }>(`/land-cases/${id}/activity`);
  return data.activity;
}
