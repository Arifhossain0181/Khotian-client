import { api } from "@/lib/axios";
import type {
  WorkspaceDetail,
  WorkspaceInvitation,
  WorkspaceMember,
  WorkspaceRole,
  WorkspaceSummary,
} from "@/types/workspace";

export async function fetchWorkspaces(): Promise<WorkspaceSummary[]> {
  const { data } = await api.get<{ workspaces: WorkspaceSummary[] }>("/workspaces");
  return data.workspaces;
}

export async function createWorkspace(payload: {
  name: string;
  slug: string;
  description?: string;
}): Promise<WorkspaceSummary> {
  const { data } = await api.post<{ workspace: WorkspaceSummary }>("/workspaces", payload);
  return data.workspace;
}

export async function fetchWorkspace(workspaceId: string): Promise<WorkspaceDetail> {
  const { data } = await api.get<{ workspace: WorkspaceDetail }>(`/workspaces/${workspaceId}`);
  return data.workspace;
}

export async function updateWorkspace(
  workspaceId: string,
  payload: { name?: string; slug?: string; description?: string | null; logoUrl?: string | null },
): Promise<WorkspaceDetail> {
  const { data } = await api.patch<{ workspace: WorkspaceDetail }>(
    `/workspaces/${workspaceId}`,
    payload,
  );
  return data.workspace;
}

export async function deleteWorkspace(workspaceId: string): Promise<void> {
  await api.delete(`/workspaces/${workspaceId}`);
}

export async function restoreWorkspace(workspaceId: string): Promise<void> {
  await api.post(`/workspaces/${workspaceId}/restore`, {});
}

export async function fetchWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  const { data } = await api.get<{ members: WorkspaceMember[] }>(
    `/workspaces/${workspaceId}/members`,
  );
  return data.members;
}

export async function fetchWorkspaceInvitations(
  workspaceId: string,
): Promise<WorkspaceInvitation[]> {
  const { data } = await api.get<{ invitations: WorkspaceInvitation[] }>(
    `/workspaces/${workspaceId}/invitations`,
  );
  return data.invitations;
}

export async function createInvitation(
  workspaceId: string,
  payload: { email: string; role: WorkspaceRole },
): Promise<WorkspaceInvitation> {
  const { data } = await api.post<{ invitation: WorkspaceInvitation }>(
    `/workspaces/${workspaceId}/invitations`,
    payload,
  );
  return data.invitation;
}

export async function updateMemberRole(
  workspaceId: string,
  memberId: string,
  role: WorkspaceRole,
): Promise<WorkspaceMember> {
  const { data } = await api.patch<{ member: WorkspaceMember }>(
    `/workspaces/${workspaceId}/members/${memberId}`,
    { role },
  );
  return data.member;
}

export async function removeMember(workspaceId: string, memberId: string): Promise<void> {
  await api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
}

export async function acceptInvitation(token: string): Promise<{ ok: boolean; workspace: { id: string; name: string; slug: string }; role: WorkspaceRole }> {
  const { data } = await api.post(`/invitations/${encodeURIComponent(token)}/accept`, {});
  return data;
}

export async function rejectInvitation(token: string): Promise<{ ok: boolean }> {
  const { data } = await api.post(`/invitations/${encodeURIComponent(token)}/reject`, {});
  return data;
}
