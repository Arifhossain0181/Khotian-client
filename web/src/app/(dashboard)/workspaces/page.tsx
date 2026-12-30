"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api-error";
import { ROLE_LABELS } from "@/lib/workspace-permissions";
import { createWorkspace, fetchWorkspaces, restoreWorkspace } from "@/services/workspaces";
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

export default function WorkspacesPage() {
  const router = useRouter();
  const setActiveWorkspaceId = useWorkspaceStore((s) => s.setActiveWorkspaceId);
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["workspaces"],
    queryFn: fetchWorkspaces,
  });
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const workspaces = data ?? [];

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const cleanName = name.trim();
    const cleanSlug = slugify(slug);
    if (cleanName.length < 2) {
      setFormError("Workspace name must be at least 2 characters.");
      return;
    }
    if (cleanSlug.length < 2) {
      setFormError("A valid slug is required (letters, numbers, hyphens).");
      return;
    }
    setSubmitting(true);
    try {
      const ws = await createWorkspace({
        name: cleanName,
        slug: cleanSlug,
        description: description.trim() || undefined,
      });
      toastSuccess("Workspace created.");
      setActiveWorkspaceId(ws.id);
      setName("");
      setSlug("");
      setDescription("");
      setSlugTouched(false);
      await refetch();
      router.push(`/workspaces/${ws.id}`);
    } catch (err) {
      const msg = getApiErrorMessage(err, "Could not create workspace.");
      setFormError(msg);
      toastError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-[var(--moss)]">PHASE 1</p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">Workspaces</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
            Workspaces isolate land cases, members, and documents. Switch the active workspace from the header.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Your workspaces</h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">Workspaces you own or belong to.</p>
              </div>
              {isRefetching && <span className="text-xs text-[var(--ink-muted)]">Refreshing...</span>}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
                {getApiErrorMessage(error, "Failed to load workspaces.")}
              </div>
            )}
            {!isLoading && !error && workspaces.length === 0 && (
              <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--paper-warm)] px-6 py-10 text-center">
                <p className="font-medium text-[var(--ink)]">No workspaces yet</p>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">Create your first workspace to start managing land cases.</p>
              </div>
            )}
            <ul className="space-y-3">
              {workspaces.map((ws) => (
                <li key={ws.id} className="rounded-xl border border-[var(--line-light)] bg-white p-4 transition hover:border-[#c9d8ce]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Link href={`/workspaces/${ws.id}`} className="font-medium text-[var(--ink)] hover:text-[var(--forest)] hover:underline">
                          {ws.name}
                        </Link>
                        <Badge tone={ws.role === "OWNER" ? "success" : ws.role === "ADMIN" ? "info" : "neutral"}>
                          {ROLE_LABELS[ws.role]}
                        </Badge>
                        {ws.deletedAt && <Badge tone="danger">Deleted</Badge>}
                      </div>
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">/{ws.slug}</p>
                      {ws.description && <p className="mt-2 text-sm text-[var(--ink-muted)]">{ws.description}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      {ws.deletedAt ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={async () => {
                            try {
                              await restoreWorkspace(ws.id);
                              toastSuccess("Workspace restored.");
                              await refetch();
                            } catch (err) {
                              toastError(getApiErrorMessage(err, "Could not restore workspace."));
                            }
                          }}
                        >
                          Restore
                        </Button>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setActiveWorkspaceId(ws.id);
                            toastSuccess(`Active workspace set to "${ws.name}".`);
                          }}
                        >
                          Set active
                        </Button>
                      )}
                      <Link href={`/workspaces/${ws.id}`}>
                        <Button size="sm">Open</Button>
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Create workspace</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">A workspace groups cases, members, and permissions.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={onCreate} className="space-y-4">
              <div>
                <Label htmlFor="ws-name">Workspace name</Label>
                <Input
                  id="ws-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slugTouched) setSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g. Dhaka Land Office"
                  maxLength={80}
                  required
                />
              </div>
              <div>
                <Label htmlFor="ws-slug">Slug</Label>
                <Input
                  id="ws-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  onBlur={() => setSlug(slugify(slug))}
                  placeholder="dhaka-land-office"
                  maxLength={60}
                  required
                />
                <p className="mt-1 text-xs text-[var(--ink-muted)]">Lowercase letters, numbers, and hyphens. Must be unique.</p>
              </div>
              <div>
                <Label htmlFor="ws-desc">Description (optional)</Label>
                <Textarea
                  id="ws-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What this workspace is used for..."
                  rows={3}
                  maxLength={500}
                />
              </div>
              {formError && (
                <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
                  {formError}
                </div>
              )}
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Creating..." : "Create workspace"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
