"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import { getApiErrorMessage } from "@/lib/api-error";
import { can } from "@/lib/workspace-permissions";
import { fetchLandCases } from "@/services/land-cases";
import type { LandCaseStatus } from "@/types/land-case";

const STATUS_OPTIONS: Array<{ value: "" | LandCaseStatus; label: string }> = [
  { value: "", label: "All statuses" },
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "updatedAt:desc", label: "Recently updated" },
  { value: "title:asc", label: "Title A–Z" },
  { value: "title:desc", label: "Title Z–A" },
  { value: "status:asc", label: "Status" },
];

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
  return STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status;
}

export default function LandCasesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { workspaces, activeWorkspace, activeWorkspaceId, activeRole, setActiveWorkspaceId } = useActiveWorkspace();

  const requestedWs = searchParams.get("workspaceId");
  const workspaceId = requestedWs || activeWorkspaceId || "";

  useEffect(() => {
    if (requestedWs && requestedWs !== activeWorkspaceId) {
      setActiveWorkspaceId(requestedWs);
    }
  }, [requestedWs, activeWorkspaceId, setActiveWorkspaceId]);

  const [q, setQ] = useState("");
  const [qDebounced, setQDebounced] = useState("");
  const [status, setStatus] = useState<"" | LandCaseStatus>("");
  const [sort, setSort] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    const t = window.setTimeout(() => setQDebounced(q.trim()), 300);
    return () => window.clearTimeout(t);
  }, [q]);

  useEffect(() => { setPage(1); }, [workspaceId, qDebounced, status, sort]);

  const casesQuery = useQuery({
    queryKey: ["land-cases", workspaceId, qDebounced, status, sort, page, limit],
    queryFn: () => fetchLandCases({
      workspaceId,
      q: qDebounced || undefined,
      status: status || undefined,
      sort,
      page,
      limit,
      includeArchived: status === "ARCHIVED",
    }),
    enabled: Boolean(workspaceId),
  });

  const data = casesQuery.data;
  const items = data?.items ?? [];
  const meta = data?.meta;

  const canCreate = can(activeRole, "case:create");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-[var(--moss)]">PHASE 1</p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">Land cases</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
            Manage land verification cases within the active workspace.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canCreate && workspaceId && (
            <Link href={`/land-cases/new?workspaceId=${workspaceId}`}>
              <Button>Create case</Button>
            </Link>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1.2fr)_220px_180px_180px]">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-muted)]">Workspace</label>
              <Select
                value={workspaceId}
                onChange={(e) => {
                  setActiveWorkspaceId(e.target.value);
                  router.push(`/land-cases?workspaceId=${e.target.value}`);
                }}
              >
                {workspaces.length === 0 && <option value="">No workspace</option>}
                {workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>{ws.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-muted)]">Search title</label>
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cases..." />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-muted)]">Status</label>
              <Select value={status} onChange={(e) => setStatus(e.target.value as "" | LandCaseStatus)}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-muted)]">Sort</label>
              <Select value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                {activeWorkspace ? `${activeWorkspace.name} cases` : "Cases"}
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                {meta ? `${meta.total} case(s)` : "Loading..."}
                {activeRole === "MEMBER" ? " · showing cases you created or are assigned to" : ""}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!workspaceId && (
            <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--paper-warm)] px-6 py-10 text-center">
              <p className="font-medium text-[var(--ink)]">No workspace selected</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Create or select a workspace first.</p>
              <Link href="/workspaces" className="mt-4 inline-block"><Button variant="secondary">Go to workspaces</Button></Link>
            </div>
          )}

          {workspaceId && casesQuery.isLoading && (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          )}

          {workspaceId && casesQuery.error && (
            <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
              {getApiErrorMessage(casesQuery.error, "Failed to load land cases.")}
            </div>
          )}

          {workspaceId && !casesQuery.isLoading && !casesQuery.error && items.length === 0 && (
            <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--paper-warm)] px-6 py-10 text-center">
              <p className="font-medium text-[var(--ink)]">No land cases found</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                {qDebounced || status ? "Try adjusting your search or filters." : "Create the first land case for this workspace."}
              </p>
              {canCreate && !qDebounced && !status && (
                <Link href={`/land-cases/new?workspaceId=${workspaceId}`} className="mt-4 inline-block">
                  <Button>Create case</Button>
                </Link>
              )}
            </div>
          )}

          {items.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--line-light)] text-xs tracking-wide text-[var(--ink-muted)]">
                    <th className="px-3 py-3 font-medium">Title</th>
                    <th className="px-3 py-3 font-medium">Location</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Assignees</th>
                    <th className="px-3 py-3 font-medium">Updated</th>
                    <th className="px-3 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-light)]">
                  {items.map((c) => {
                    const location = [c.mouza, c.upazila, c.district].filter(Boolean).join(", ");
                    return (
                      <tr key={c.id} className="hover:bg-[var(--paper-warm)]/50">
                        <td className="px-3 py-3">
                          <Link href={`/land-cases/${c.id}`} className="font-medium text-[var(--ink)] hover:text-[var(--forest)] hover:underline">
                            {c.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                            {c.documentsCount} document(s){c.createdBy ? ` · by ${c.createdBy.name}` : ""}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-[var(--ink-muted)]">{location || <span className="text-[#a39a8b]">—</span>}</td>
                        <td className="px-3 py-3">
                          <Badge tone={statusTone(c.status)}>{statusLabel(c.status)}</Badge>
                        </td>
                        <td className="px-3 py-3 text-[var(--ink-muted)]">
                          {c.assignees.length === 0 ? <span className="text-[#a39a8b]">Unassigned</span> : c.assignees.map((a) => a.name).join(", ")}
                        </td>
                        <td className="px-3 py-3 text-[var(--ink-muted)]">{new Date(c.updatedAt).toLocaleDateString()}</td>
                        <td className="px-3 py-3 text-right">
                          <Link href={`/land-cases/${c.id}`}>
                            <Button variant="secondary" size="sm">Open</Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {meta && meta.pageCount > 1 && (
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--line-light)] pt-4">
              <p className="text-sm text-[var(--ink-muted)]">
                Page {meta.page} of {meta.pageCount} · {meta.total} total
              </p>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  Previous
                </Button>
                <Button variant="secondary" size="sm" disabled={page >= meta.pageCount} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

