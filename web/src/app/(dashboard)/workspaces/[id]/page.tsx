"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api-error";
import { can, ROLE_LABELS } from "@/lib/workspace-permissions";
import { fetchWorkspace } from "@/services/workspaces";
import { useWorkspaceStore } from "@/store/workspace-store";
import { toastSuccess } from "@/store/toast-store";

export default function WorkspaceDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const setActiveWorkspaceId = useWorkspaceStore((s) => s.setActiveWorkspaceId);

  const { data: ws, isLoading, error } = useQuery({
    queryKey: ["workspace", id],
    queryFn: () => fetchWorkspace(id),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error || !ws) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
          {getApiErrorMessage(error, "Workspace not found or access denied.")}
        </div>
        <Button variant="secondary" onClick={() => router.push("/workspaces")}>Back to workspaces</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
            <Link href="/workspaces" className="hover:text-[var(--forest)] hover:underline">Workspaces</Link>
            <span>/</span>
            <span className="text-[var(--ink)]">{ws.name}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">{ws.name}</h1>
            <Badge tone={ws.role === "OWNER" ? "success" : ws.role === "ADMIN" ? "info" : "neutral"}>
              {ROLE_LABELS[ws.role]}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">/{ws.slug}{ws.deletedAt ? " · deleted" : ""}</p>
          {ws.deletedAt && (
            <div className="mt-3 rounded-xl border border-[#efcfc9] bg-[#fbefed] px-4 py-3 text-sm text-[#8f2f24]">
              This workspace is deleted. Restore it from the Workspaces list (owner only).
            </div>
          )}
          {ws.description && <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--ink-muted)]">{ws.description}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {!ws.deletedAt && (
            <Button
              variant="secondary"
              onClick={() => {
                setActiveWorkspaceId(ws.id);
                toastSuccess(`Active workspace set to "${ws.name}".`);
              }}
            >
              Set active
            </Button>
          )}
          {can(ws.role, "workspace:update") && !ws.deletedAt && (
            <Link href={`/workspaces/${ws.id}/settings`}>
              <Button variant="secondary">Settings</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--ink-muted)]">Members</p>
            <p className="font-display mt-2 text-3xl font-semibold text-[var(--ink)]">{ws.memberCount}</p>
            <p className="mt-2 text-xs text-[var(--ink-muted)]">People in this workspace</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--ink-muted)]">Land cases</p>
            <p className="font-display mt-2 text-3xl font-semibold text-[var(--forest)]">{ws.landCaseCount}</p>
            <p className="mt-2 text-xs text-[var(--ink-muted)]">Total cases in workspace</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--ink-muted)]">Created</p>
            <p className="mt-2 font-medium text-[var(--ink)]">{new Date(ws.createdAt).toLocaleDateString()}</p>
            <p className="mt-2 text-xs text-[var(--ink-muted)]">Workspace creation date</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Workspace actions</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">Common actions for this workspace.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href={`/land-cases?workspaceId=${ws.id}`} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)]">
              <span>View land cases</span>
              <span className="text-[var(--ink-muted)]">→</span>
            </Link>
            {can(ws.role, "case:create") && (
              <Link href={`/land-cases/new?workspaceId=${ws.id}`} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)]">
                <span>Create land case</span>
                <span className="text-[var(--ink-muted)]">→</span>
              </Link>
            )}
            <Link href={`/workspaces/${ws.id}/members`} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)]">
              <span>Members & invitations</span>
              <span className="text-[var(--ink-muted)]">→</span>
            </Link>
            {can(ws.role, "workspace:update") && (
              <Link href={`/workspaces/${ws.id}/settings`} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)]">
                <span>Workspace settings</span>
                <span className="text-[var(--ink-muted)]">→</span>
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Workspace profile</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">Core information for this workspace.</p>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-[var(--ink-muted)]">Name</dt>
                <dd className="mt-1 font-medium text-[var(--ink)]">{ws.name}</dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">Slug</dt>
                <dd className="mt-1 font-mono text-[13px] text-[var(--ink)]">{ws.slug}</dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">Description</dt>
                <dd className="mt-1 text-[var(--ink)]">{ws.description || <span className="text-[var(--ink-muted)]">No description.</span>}</dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">Your role</dt>
                <dd className="mt-1 text-[var(--ink)]">{ROLE_LABELS[ws.role]}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
