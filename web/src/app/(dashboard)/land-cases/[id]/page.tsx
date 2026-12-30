"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api-error";
import { can, ROLE_LABELS } from "@/lib/workspace-permissions";
import { archiveLandCase, deleteLandCase, fetchLandCase, fetchLandCaseActivity, restoreLandCase } from "@/services/land-cases";
import { fetchWorkspace } from "@/services/workspaces";
import { useAuth } from "@/store/auth-context";
import { toastError, toastSuccess } from "@/store/toast-store";
import type { LandCaseStatus } from "@/types/land-case";

function statusTone(status: LandCaseStatus) {
  switch (status) {
    case "OPEN": return "info" as const;
    case "IN_PROGRESS": return "warning" as const;
    case "UNDER_REVIEW": return "neutral" as const;
    case "COMPLETED": return "success" as const;
    case "ARCHIVED": return "neutral" as const;
    default: return "neutral" as const;
  }
}
function statusLabel(status: LandCaseStatus) {
  return ({ OPEN: "Open", IN_PROGRESS: "In progress", UNDER_REVIEW: "Under review", COMPLETED: "Completed", ARCHIVED: "Archived" } as const)[status];
}

function fmtDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

function actionLabel(action: string) {
  const map: Record<string, string> = {
    LAND_CASE_CREATED: "Case created",
    LAND_CASE_UPDATED: "Case updated",
    LAND_CASE_ARCHIVED: "Case archived",
    LAND_CASE_DELETED: "Case deleted",
  };
  return map[action] ?? action.replace(/_/g, " ").toLowerCase();
}

export default function LandCaseDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useAuth();
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const caseQuery = useQuery({
    queryKey: ["land-case", id],
    queryFn: () => fetchLandCase(id),
    enabled: Boolean(id),
  });

  const wsQuery = useQuery({
    queryKey: ["workspace", caseQuery.data?.workspaceId],
    queryFn: () => fetchWorkspace(caseQuery.data!.workspaceId),
    enabled: Boolean(caseQuery.data?.workspaceId),
  });

  const activityQuery = useQuery({
    queryKey: ["land-case-activity", id],
    queryFn: () => fetchLandCaseActivity(id),
    enabled: Boolean(id),
  });

  const archiveMutation = useMutation({
    mutationFn: () => archiveLandCase(id),
    onSuccess: async () => {
      toastSuccess("Case archived.");
      setConfirmArchive(false);
      await qc.invalidateQueries({ queryKey: ["land-case", id] });
      await qc.invalidateQueries({ queryKey: ["land-case-activity", id] });
      await qc.invalidateQueries({ queryKey: ["land-cases"] });
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not archive case.")),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteLandCase(id),
    onSuccess: async () => {
      toastSuccess("Case deleted.");
      await qc.invalidateQueries({ queryKey: ["land-cases"] });
      router.push("/land-cases");
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not delete case.")),
  });

  const restoreMutation = useMutation({
    mutationFn: () => restoreLandCase(id),
    onSuccess: async () => {
      toastSuccess("Case restored.");
      await qc.invalidateQueries({ queryKey: ["land-case", id] });
      await qc.invalidateQueries({ queryKey: ["land-case-activity", id] });
      await qc.invalidateQueries({ queryKey: ["land-cases"] });
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not restore case.")),
  });

  const landCase = caseQuery.data;
  const ws = wsQuery.data;
  const role = ws?.role;
  const canUpdate = can(role, "case:update");
  const canArchive = can(role, "case:archive");
  const canDelete = can(role, "case:delete");

  // MEMBER access is enforced server-side (creator/assignee). Frontend shows actions based on role.
  const isMemberScoped = role === "MEMBER";
  const isAssignedOrCreator =
    !!landCase && !!user && (landCase.createdBy?.id === user.id || landCase.assignees.some((a) => a.id === user.id));
  const canEditThis = canUpdate && (!isMemberScoped || isAssignedOrCreator);
  const canArchiveThis = canArchive && (!isMemberScoped || isAssignedOrCreator);
  const canDeleteThis = canDelete && (!isMemberScoped || isAssignedOrCreator);

  if (caseQuery.isLoading) {
    return <div className="space-y-4"><Skeleton className="h-10 w-72" /><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" /></div>;
  }
  if (caseQuery.error || !landCase) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
          {getApiErrorMessage(caseQuery.error, "Land case not found or access denied.")}
        </div>
        <Button variant="secondary" onClick={() => router.push("/land-cases")}>Back to land cases</Button>
      </div>
    );
  }

  const location = [landCase.mouza, landCase.upazila, landCase.district].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--ink-muted)]">
            <Link href="/land-cases" className="hover:text-[var(--forest)] hover:underline">Land cases</Link>
            <span>/</span>
            <span className="text-[var(--ink)]">{landCase.title}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">{landCase.title}</h1>
            <Badge tone={statusTone(landCase.status)}>{statusLabel(landCase.status)}</Badge>
          </div>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Workspace: {ws ? <Link href={`/workspaces/${ws.id}`} className="text-[var(--forest)] hover:underline">{ws.name}</Link> : landCase.workspaceId}
            {role ? <span> · Your role: {ROLE_LABELS[role]}</span> : null}
          </p>
          {landCase.deletedAt && (
            <div className="mt-3 rounded-xl border border-[#efcfc9] bg-[#fbefed] px-4 py-3 text-sm text-[#8f2f24]">
              This case is soft-deleted. Authorized users can restore it.
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {canEditThis && !landCase.deletedAt && (
            <Link href={`/land-cases/${landCase.id}/settings`}>
              <Button variant="secondary">Edit / Settings</Button>
            </Link>
          )}
          {canArchiveThis && !landCase.deletedAt && landCase.status !== "ARCHIVED" && (
            <Button variant="secondary" onClick={() => setConfirmArchive(true)}>Archive</Button>
          )}
          {canDeleteThis && !landCase.deletedAt && (
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>Delete</Button>
          )}
          {canDeleteThis && landCase.deletedAt && (
            <Button variant="secondary" onClick={() => restoreMutation.mutate()} disabled={restoreMutation.isPending}>
              {restoreMutation.isPending ? "Restoring..." : "Restore case"}
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Overview</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Summary of this land case.</p>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-7 text-[var(--ink)] whitespace-pre-wrap">
                {landCase.description || <span className="text-[var(--ink-muted)]">No description provided.</span>}
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-[var(--paper-warm)] p-4">
                  <p className="text-xs text-[var(--ink-muted)]">Documents</p>
                  <p className="font-display mt-1 text-2xl font-semibold text-[var(--ink)]">{landCase.documentsCount}</p>
                </div>
                <div className="rounded-xl bg-[var(--paper-warm)] p-4">
                  <p className="text-xs text-[var(--ink-muted)]">Assignees</p>
                  <p className="font-display mt-1 text-2xl font-semibold text-[var(--ink)]">{landCase.assignees.length}</p>
                </div>
                <div className="rounded-xl bg-[var(--paper-warm)] p-4">
                  <p className="text-xs text-[var(--ink-muted)]">Status</p>
                  <p className="mt-2"><Badge tone={statusTone(landCase.status)}>{statusLabel(landCase.status)}</Badge></p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Case information</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Land and record metadata.</p>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                <div><dt className="text-[var(--ink-muted)]">Title</dt><dd className="mt-1 font-medium text-[var(--ink)]">{landCase.title}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">Status</dt><dd className="mt-1"><Badge tone={statusTone(landCase.status)}>{statusLabel(landCase.status)}</Badge></dd></div>
                <div><dt className="text-[var(--ink-muted)]">District</dt><dd className="mt-1 text-[var(--ink)]">{landCase.district || "—"}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">Upazila</dt><dd className="mt-1 text-[var(--ink)]">{landCase.upazila || "—"}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">Mouza</dt><dd className="mt-1 text-[var(--ink)]">{landCase.mouza || "—"}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">Location</dt><dd className="mt-1 text-[var(--ink)]">{location || "—"}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">Created by</dt><dd className="mt-1 text-[var(--ink)]">{landCase.createdBy ? `${landCase.createdBy.name} (${landCase.createdBy.email})` : "—"}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">Created at</dt><dd className="mt-1 text-[var(--ink)]">{fmtDate(landCase.createdAt)}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">Last updated</dt><dd className="mt-1 text-[var(--ink)]">{fmtDate(landCase.updatedAt)}</dd></div>
                <div><dt className="text-[var(--ink-muted)]">Case ID</dt><dd className="mt-1 font-mono text-xs text-[var(--ink-muted)]">{landCase.id}</dd></div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Activity timeline</h2>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">Recent actions recorded for this case.</p>
                </div>
                <Link href={`/land-cases/${landCase.id}/activity`} className="text-sm font-medium text-[var(--forest)] hover:underline">View all</Link>
              </div>
            </CardHeader>
            <CardContent>
              {activityQuery.isLoading ? (
                <div className="space-y-3">{[1,2,3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : activityQuery.error ? (
                <p className="text-sm text-[#8f2f24]">{getApiErrorMessage(activityQuery.error, "Failed to load activity.")}</p>
              ) : (activityQuery.data ?? []).length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">No activity recorded yet.</p>
              ) : (
                <ul className="space-y-4">
                  {(activityQuery.data ?? []).slice(0, 8).map((a) => (
                    <li key={a.id} className="flex gap-3">
                      <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-[var(--moss)]" />
                      <div className="min-w-0">
                        <p className="text-sm text-[var(--ink)]">
                          <span className="font-medium">{actionLabel(a.action)}</span>
                          {a.actor ? <span className="text-[var(--ink-muted)]"> by {a.actor.name}</span> : null}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{fmtDate(a.createdAt)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Assigned members</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">People responsible for this case.</p>
            </CardHeader>
            <CardContent>
              {landCase.assignees.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">No assignees.</p>
              ) : (
                <ul className="space-y-3">
                  {landCase.assignees.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line-light)] px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--ink)]">{a.name}</p>
                        <p className="truncate text-xs text-[var(--ink-muted)]">{a.email}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {canEditThis && (
                <div className="mt-4">
                  <Link href={`/land-cases/${landCase.id}/settings`}>
                    <Button variant="secondary" size="sm">Manage assignments</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Documents</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Future module placeholder.</p>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--paper-warm)] p-4 text-sm text-[var(--ink-muted)]">
                Document upload and linking will be available in the next phase. No fake actions are shown here.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Comparisons</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Future module placeholder.</p>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--paper-warm)] p-4 text-sm text-[var(--ink-muted)]">
                Case-level document comparisons will appear here in a future phase.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Reports</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Future module placeholder.</p>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--paper-warm)] p-4 text-sm text-[var(--ink-muted)]">
                Case reports and exports will appear here in a future phase.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Case settings</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Manage case metadata and lifecycle.</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {canEditThis ? (
                <Link href={`/land-cases/${landCase.id}/settings`} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)]">
                  <span>Edit case details</span><span className="text-[var(--ink-muted)]">→</span>
                </Link>
              ) : (
                <p className="text-sm text-[var(--ink-muted)]">You do not have permission to modify this case.</p>
              )}
              <Link href={`/land-cases/${landCase.id}/activity`} className="flex items-center justify-between rounded-xl border border-[var(--line)] px-4 py-3 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--paper-warm)]">
                <span>View full activity</span><span className="text-[var(--ink-muted)]">→</span>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmArchive}
        title="Archive this case?"
        description="Archiving will mark the case as archived. You can still find it by filtering for archived cases."
        confirmLabel="Archive case"
        busy={archiveMutation.isPending}
        onCancel={() => setConfirmArchive(false)}
        onConfirm={() => archiveMutation.mutate()}
      />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this case?"
        description="This will soft-delete the case and hide it from normal lists. This action should be treated as permanent in normal use."
        confirmLabel="Delete case"
        tone="danger"
        busy={deleteMutation.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
