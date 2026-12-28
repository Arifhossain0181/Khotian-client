import { api } from "@/lib/axios";
import type { WorkspaceSummary } from "@/types/workspace";

export async function fetchWorkspaces(): Promise<WorkspaceSummary[]> {
  const { data } = await api.get<{ workspaces: WorkspaceSummary[] }>("/workspaces");
  return data.workspaces;
}

export async function createWorkspace(name: string): Promise<WorkspaceSummary> {
  const { data } = await api.post<{ workspace: WorkspaceSummary }>("/workspaces", { name });
  return data.workspace;
}
