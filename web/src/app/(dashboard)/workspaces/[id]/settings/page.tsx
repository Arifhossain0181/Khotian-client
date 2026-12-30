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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api-error";
import { can } from "@/lib/workspace-permissions";
import { deleteWorkspace, fetchWorkspace, restoreWorkspace, updateWorkspace } from "@/services/workspaces";
import { useWorkspaceStore } from "@/store/workspace-store";
import { toastError, toastSuccess } from "@/store/toast-store";

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function WorkspaceSettingsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const qc = useQueryClient();
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useWorkspaceStore((s) => s.setActiveWorkspaceId);

  const { data: ws, isLoading, error } = useQuery({
    queryKey: ["workspace", id],
    queryFn: () => fetchWorkspace(id),
    enabled: Boolean(id),
  });

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!ws) return;
    setName(ws.name);
    setSlug(ws.slug);
    setDescription(ws.description ?? "");
    setLogoUrl(ws.logoUrl ?? "");
  }, [ws]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateWorkspace(id, {
        name: name.trim(),
        slug: slugify(slug),
        description: description.trim() ? description.trim() : null,
        logoUrl: logoUrl.trim() ? logoUrl.trim() : null,
      }),
    onSuccess: async (updated) => {
      toastSuccess("Workspace updated.");
      await qc.invalidateQueries({ queryKey: ["workspace", id] });
      await qc.invalidateQueries({ queryKey: ["workspaces"] });
      if (updated.slug !== id) {
        // slug changed doesn't change id; nothing to do
      }
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not update workspace.")),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteWorkspace(id),
    onSuccess: async () => {
      toastSuccess("Workspace deleted.");
      if (activeWorkspaceId === id) setActiveWorkspaceId(null);
      await qc.invalidateQueries({ queryKey: ["workspaces"] });
      await qc.invalidateQueries({ queryKey: ["workspace", id] });
      router.push("/workspaces");
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not delete workspace.")),
  });

  const restoreMutation = useMutation({
    mutationFn: () => restoreWorkspace(id),
    onSuccess: async () => {
      toastSuccess("Workspace restored.");
      await qc.invalidateQueries({ queryKey: ["workspaces"] });
      await qc.invalidateQueries({ queryKey: ["workspace", id] });
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not restore workspace.")),
  });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64 w-full" /></div>;
  if (error || !ws) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
          {getApiErrorMessage(error, "Workspace not found or access denied.")}
        </div>
        <Button variant="secondary" onClick={() => router.push("/workspaces")}>Back</Button>
      </div>
    );
  }

  const canUpdate = can(ws.role, "workspace:update");
  const canDelete = can(ws.role, "workspace:delete");

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
          <Link href="/workspaces" className="hover:text-[var(--forest)] hover:underline">Workspaces</Link>
          <span>/</span>
          <Link href={`/workspaces/${id}`} className="hover:text-[var(--forest)] hover:underline">{ws.name}</Link>
          <span>/</span>
          <span className="text-[var(--ink)]">Settings</span>
        </div>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">Workspace settings</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">Manage workspace profile and lifecycle.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Profile</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">These details are visible to workspace members.</p>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canUpdate) return;
              saveMutation.mutate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="ws-name">Name</Label>
                <Input id="ws-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required disabled={!canUpdate} />
              </div>
              <div>
                <Label htmlFor="ws-slug">Slug</Label>
                <Input id="ws-slug" value={slug} onChange={(e) => setSlug(e.target.value)} onBlur={() => setSlug(slugify(slug))} maxLength={60} required disabled={!canUpdate} />
              </div>
            </div>
            <div>
              <Label htmlFor="ws-desc">Description</Label>
              <Textarea id="ws-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={500} disabled={!canUpdate} />
            </div>
            <div>
              <Label htmlFor="ws-logo">Logo URL (optional)</Label>
              <Input id="ws-logo" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} maxLength={500} placeholder="https://..." disabled={!canUpdate} />
              <p className="mt-1 text-xs text-[var(--ink-muted)]">Use a trusted image URL. File upload can be added in a later phase.</p>
            </div>
            {!canUpdate && (
              <p className="text-sm text-[var(--ink-muted)]">You do not have permission to update this workspace.</p>
            )}
            {canUpdate && (
              <div className="flex justify-end">
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save changes"}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Danger zone</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">Destructive actions are permanent and permission-guarded.</p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 rounded-xl border border-[#efcfc9] bg-[#fffaf9] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-[var(--ink)]">Delete workspace</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Soft-deletes this workspace. Members will lose access. Only owners can perform this action.
              </p>
            </div>
            {ws.deletedAt ? (
              <Button variant="secondary" disabled={!canDelete || restoreMutation.isPending} onClick={() => restoreMutation.mutate()}>
                {restoreMutation.isPending ? "Restoring..." : "Restore workspace"}
              </Button>
            ) : (
              <Button variant="danger" disabled={!canDelete} onClick={() => setConfirmDelete(true)}>
                Delete workspace
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete workspace?"
        description={`This will delete "${ws.name}" and remove access for members. This action is intended to be permanent for normal use.`}
        confirmLabel="Delete workspace"
        tone="danger"
        busy={deleteMutation.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
