"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchWorkspaces } from "@/services/workspaces";
import { useAuth } from "@/store/auth-context";
import { useWorkspaceStore } from "@/store/workspace-store";

export function useActiveWorkspace() {
  const { user } = useAuth();
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useWorkspaceStore((s) => s.setActiveWorkspaceId);

  const query = useQuery({
    queryKey: ["workspaces", user?.id],
    queryFn: fetchWorkspaces,
    enabled: Boolean(user),
  });

  const workspaces = query.data ?? [];
  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0] ?? null;

  return {
    ...query,
    workspaces,
    activeWorkspace,
    activeWorkspaceId: activeWorkspace?.id ?? null,
    activeRole: activeWorkspace?.role ?? null,
    setActiveWorkspaceId,
  };
}
