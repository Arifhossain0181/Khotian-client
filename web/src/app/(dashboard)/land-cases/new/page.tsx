"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import { getApiErrorMessage } from "@/lib/api-error";
import { can } from "@/lib/workspace-permissions";
import { createLandCase } from "@/services/land-cases";
import { fetchWorkspaceMembers } from "@/services/workspaces";
import { toastError, toastSuccess } from "@/store/toast-store";
import type { LandCaseStatus } from "@/types/land-case";

const STATUS_OPTIONS: { value: LandCaseStatus; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

export default function NewLandCasePage() {
  const router = useRouter();
  const search = useSearchParams();
  const qc = useQueryClient();
  const { workspaces, activeWorkspaceId, activeRole, setActiveWorkspaceId } = useActiveWorkspace();

  const requestedWs = search.get("workspaceId");
  const [workspaceId, setWorkspaceId] = useState(requestedWs || activeWorkspaceId || "");
  useEffect(() => {
    if (requestedWs) setWorkspaceId(requestedWs);
    else if (!workspaceId && activeWorkspaceId) setWorkspaceId(activeWorkspaceId);
  }, [requestedWs, activeWorkspaceId, workspaceId]);

  useEffect(() => {
    if (workspaceId) setActiveWorkspaceId(workspaceId);
  }, [workspaceId, setActiveWorkspaceId]);

  const membersQuery = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => fetchWorkspaceMembers(workspaceId),
    enabled: Boolean(workspaceId),
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [mouza, setMouza] = useState("");
  const [status, setStatus] = useState<LandCaseStatus>("OPEN");
  const [assigneeUserIds, setAssigneeUserIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      createLandCase({
        workspaceId,
        title: title.trim(),
        description: description.trim() || undefined,
        district: district.trim() || undefined,
        upazila: upazila.trim() || undefined,
        mouza: mouza.trim() || undefined,
        status,
        assigneeUserIds,
      }),
    onSuccess: async (created) => {
      toastSuccess("Land case created.");
      await qc.invalidateQueries({ queryKey: ["land-cases"] });
      router.push(`/land-cases/${created.id}`);
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, "Could not create land case.");
      setFormError(msg);
      toastError(msg);
    },
  });

  const selectedWorkspaceRole = workspaces.find((w) => w.id === workspaceId)?.role ?? activeRole;
  const canCreate = can(selectedWorkspaceRole, "case:create");

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
          <Link href="/land-cases" className="hover:text-[var(--forest)] hover:underline">Land cases</Link>
          <span>/</span>
          <span className="text-[var(--ink)]">New</span>
        </div>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">Create land case</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">Register a new land verification case in a workspace.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Case details</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">Fields marked with * are required.</p>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              setFormError(null);
              if (!workspaceId) return setFormError("Select a workspace.");
              if (title.trim().length < 2) return setFormError("Title must be at least 2 characters.");
              if (!canCreate) return setFormError("You do not have permission to create cases in this workspace.");
              mutation.mutate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="workspace">Workspace *</Label>
                <Select id="workspace" value={workspaceId} onChange={(e) => setWorkspaceId(e.target.value)} required>
                  <option value="">Select a workspace</option>
                  {workspaces.map((ws) => (
                    <option key={ws.id} value={ws.id}>{ws.name} ({ws.role})</option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="title">Case title *</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} placeholder="e.g. Plot dispute - Mouza X, Dag 123" required />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={5000} placeholder="Background, parties, known issues..." />
              </div>
              <div>
                <Label htmlFor="district">District</Label>
                <Input id="district" value={district} onChange={(e) => setDistrict(e.target.value)} maxLength={120} placeholder="e.g. Dhaka" />
              </div>
              <div>
                <Label htmlFor="upazila">Upazila</Label>
                <Input id="upazila" value={upazila} onChange={(e) => setUpazila(e.target.value)} maxLength={120} placeholder="e.g. Savar" />
              </div>
              <div>
                <Label htmlFor="mouza">Mouza</Label>
                <Input id="mouza" value={mouza} onChange={(e) => setMouza(e.target.value)} maxLength={120} placeholder="e.g. Aminbazar" />
              </div>
              <div>
                <Label htmlFor="status">Initial status</Label>
                <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as LandCaseStatus)}>
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label>Assign members (optional)</Label>
                <div className="rounded-xl border border-[var(--line)] bg-[#fffdfa] p-3">
                  {!workspaceId ? (
                    <p className="text-sm text-[var(--ink-muted)]">Select a workspace to load members.</p>
                  ) : membersQuery.isLoading ? (
                    <p className="text-sm text-[var(--ink-muted)]">Loading members...</p>
                  ) : membersQuery.error ? (
                    <p className="text-sm text-[#8f2f24]">{getApiErrorMessage(membersQuery.error, "Failed to load members.")}</p>
                  ) : (membersQuery.data ?? []).length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)]">No members found.</p>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(membersQuery.data ?? []).map((m) => {
                        const checked = assigneeUserIds.includes(m.user.id);
                        return (
                          <label key={m.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-[var(--paper-warm)]">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                setAssigneeUserIds((prev) =>
                                  e.target.checked ? [...prev, m.user.id] : prev.filter((id) => id !== m.user.id),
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
                <p className="mt-1 text-xs text-[var(--ink-muted)]">Members can only view/update cases they created or are assigned to.</p>
              </div>
            </div>

            {formError && <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">{formError}</div>}
            {!canCreate && workspaceId && (
              <div className="rounded-xl border border-[#efe1b8] bg-[#fbf6ea] px-4 py-3 text-sm text-[#7a5b1a]">
                You have read-only access in this workspace.
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <Link href="/land-cases"><Button type="button" variant="secondary">Cancel</Button></Link>
              <Button type="submit" disabled={mutation.isPending || !canCreate}>
                {mutation.isPending ? "Creating..." : "Create land case"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
