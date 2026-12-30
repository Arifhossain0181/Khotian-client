"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api-error";
import { can } from "@/lib/workspace-permissions";
import { archiveLandCase, deleteLandCase, fetchLandCase, restoreLandCase, updateLandCase } from "@/services/land-cases";
import { fetchWorkspace, fetchWorkspaceMembers } from "@/services/workspaces";
import { useAuth } from "@/store/auth-context";
import { toastError, toastSuccess } from "@/store/toast-store";
import type { LandCaseStatus } from "@/types/land-case";

const STATUS_OPTIONS: { value: LandCaseStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

export default function LandCaseSettingsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useAuth();

  const caseQuery = useQuery({ queryKey: ["land-case", id], queryFn: () => fetchLandCase(id), enabled: Boolean(id) });
  const wsQuery = useQuery({
    queryKey: ["workspace", caseQuery.data?.workspaceId],
    queryFn: () => fetchWorkspace(caseQuery.data!.workspaceId),
    enabled: Boolean(caseQuery.data?.workspaceId),
  });
  const membersQuery = useQuery({
    queryKey: ["workspace-members", caseQuery.data?.workspaceId],
    queryFn: () => fetchWorkspaceMembers(caseQuery.data!.workspaceId),
    enabled: Boolean(caseQuery.data?.workspaceId),
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [mouza, setMouza] = useState("");
  const [status, setStatus] = useState<LandCaseStatus>("OPEN");
  const [assigneeUserIds, setAssigneeUserIds] = useState<string[]>([]);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const c = caseQuery.data;
    if (!c) return;
    setTitle(c.title);
    setDescription(c.description ?? "");
    setDistrict(c.district ?? "");
    setUpazila(c.upazila ?? "");
    setMouza(c.mouza ?? "");
    setStatus(c.status);
    setAssigneeUserIds(c.assignees.map((a) => a.id));
  }, [caseQuery.data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateLandCase(id, {
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        district: district.trim() ? district.trim() : null,
        upazila: upazila.trim() ? upazila.trim() : null,
        mouza: mouza.trim() ? mouza.trim() : null,
        status,
        assigneeUserIds,
      }),
    onSuccess: async () => {
      toastSuccess("Case updated.");
      await qc.invalidateQueries({ queryKey: ["land-case", id] });
      await qc.invalidateQueries({ queryKey: ["land-case-activity", id] });
      await qc.invalidateQueries({ queryKey: ["land-cases"] });
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not update case.")),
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
  const isMemberScoped = role === "MEMBER";
  const isAssignedOrCreator = !!landCase && !!user && (landCase.createdBy?.id === user.id || landCase.assignees.some((a) => a.id === user.id));
  const canEditThis = can(role, "case:update") && (!isMemberScoped || isAssignedOrCreator);
  const canArchiveThis = can(role, "case:archive") && (!isMemberScoped || isAssignedOrCreator);
  const canDeleteThis = can(role, "case:delete") && (!isMemberScoped || isAssignedOrCreator);

  if (caseQuery.isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64 w-full" /></div>;
  if (caseQuery.error || !landCase) {
    return <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">{getApiErrorMessage(caseQuery.error, "Land case not found or access denied.")}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
          <Link href="/land-cases" className="hover:text-[var(--forest)] hover:underline">Land cases</Link>
          <span>/</span>
          <Link href={`/land-cases/${id}`} className="hover:text-[var(--forest)] hover:underline">{landCase.title}</Link>
          <span>/</span>
          <span className="text-[var(--ink)]">Settings</span>
        </div>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">Case settings</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">Update case information, assignments, and lifecycle.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Case details</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">Changes are saved to the server and audited.</p>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canEditThis) return;
              if (title.trim().length < 2) {
                toastError("Title must be at least 2 characters.");
                return;
              }
              saveMutation.mutate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="title">Title *</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} required disabled={!canEditThis} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={5000} disabled={!canEditThis} />
              </div>
              <div>
                <Label htmlFor="district">District</Label>
                <Input id="district" value={district} onChange={(e) => setDistrict(e.target.value)} maxLength={120} disabled={!canEditThis} />
              </div>
              <div>
                <Label htmlFor="upazila">Upazila</Label>
                <Input id="upazila" value={upazila} onChange={(e) => setUpazila(e.target.value)} maxLength={120} disabled={!canEditThis} />
              </div>
              <div>
                <Label htmlFor="mouza">Mouza</Label>
                <Input id="mouza" value={mouza} onChange={(e) => setMouza(e.target.value)} maxLength={120} disabled={!canEditThis} />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as LandCaseStatus)} disabled={!canEditThis}>
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label>Assigned members</Label>
                <div className="rounded-xl border border-[var(--line)] bg-[#fffdfa] p-3">
                  {membersQuery.isLoading ? (
                    <p className="text-sm text-[var(--ink-muted)]">Loading members...</p>
                  ) : membersQuery.error ? (
                    <p className="text-sm text-[#8f2f24]">{getApiErrorMessage(membersQuery.error, "Failed to load members.")}</p>
                  ) : (membersQuery.data ?? []).length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)]">No workspace members found.</p>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(membersQuery.data ?? []).map((m) => {
                        const checked = assigneeUserIds.includes(m.user.id);
                        return (
                          <label key={m.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-[var(--paper-warm)]">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={!canEditThis}
                              onChange={(e) => {
                                setAssigneeUserIds((prev) =>
                                  e.target.checked ? [...prev, m.user.id] : prev.filter((uid) => uid !== m.user.id),
                                );
                              }}
                              className="h-4 w-4 rounded border-[var(--line)]"
                            />
                            <span className="min-w-0 truncate text-[var(--ink)]">{m.user.name}</span>
                            <span className="truncate text-xs text-[var(--ink-muted)]">({m.role})</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {!canEditThis && (
              <div className="rounded-xl border border-[#efe1b8] bg-[#fbf6ea] px-4 py-3 text-sm text-[#7a5b1a]">
                You do not have permission to modify this case.
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <Link href={`/land-cases/${id}`}><Button type="button" variant="secondary">Back</Button></Link>
              {canEditThis && (
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save changes"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Lifecycle</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">Archive or delete this case. Actions are permission-guarded and audited.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-3 rounded-xl border border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-[var(--ink)]">Archive case</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Marks the case as archived; it can be found via archived filter.</p>
            </div>
            <Button variant="secondary" disabled={!canArchiveThis || landCase.status === "ARCHIVED"} onClick={() => setConfirmArchive(true)}>
              {landCase.status === "ARCHIVED" ? "Already archived" : "Archive case"}
            </Button>
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-[#efcfc9] bg-[#fffaf9] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-[var(--ink)]">Delete case</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Soft-deletes the case and removes it from normal lists.</p>
            </div>
            {landCase.deletedAt ? (
              <Button variant="secondary" disabled={!canDeleteThis || restoreMutation.isPending} onClick={() => restoreMutation.mutate()}>
                {restoreMutation.isPending ? "Restoring..." : "Restore case"}
              </Button>
            ) : (
              <Button variant="danger" disabled={!canDeleteThis} onClick={() => setConfirmDelete(true)}>Delete case</Button>
            )}
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmArchive}
        title="Archive this case?"
        description="This will mark the case as ARCHIVED."
        confirmLabel="Archive case"
        busy={archiveMutation.isPending}
        onCancel={() => setConfirmArchive(false)}
        onConfirm={() => archiveMutation.mutate()}
      />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this case?"
        description="This will soft-delete the case. It will no longer appear in normal case lists."
        confirmLabel="Delete case"
        tone="danger"
        busy={deleteMutation.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
