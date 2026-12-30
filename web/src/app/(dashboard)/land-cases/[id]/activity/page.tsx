"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api-error";
import { fetchLandCase, fetchLandCaseActivity } from "@/services/land-cases";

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

export default function LandCaseActivityPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const caseQuery = useQuery({ queryKey: ["land-case", id], queryFn: () => fetchLandCase(id), enabled: Boolean(id) });
  const activityQuery = useQuery({ queryKey: ["land-case-activity", id], queryFn: () => fetchLandCaseActivity(id), enabled: Boolean(id) });

  const landCase = caseQuery.data;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
          <Link href="/land-cases" className="hover:text-[var(--forest)] hover:underline">Land cases</Link>
          <span>/</span>
          {landCase ? (
            <Link href={`/land-cases/${id}`} className="hover:text-[var(--forest)] hover:underline">{landCase.title}</Link>
          ) : (
            <span>Case</span>
          )}
          <span>/</span>
          <span className="text-[var(--ink)]">Activity</span>
        </div>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">Case activity</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">Audit trail for this land case.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Timeline</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">Most recent actions first.</p>
        </CardHeader>
        <CardContent>
          {activityQuery.isLoading ? (
            <div className="space-y-3">{[1,2,3,4,5].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : activityQuery.error ? (
            <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
              {getApiErrorMessage(activityQuery.error, "Failed to load activity.")}
            </div>
          ) : (activityQuery.data ?? []).length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--paper-warm)] px-6 py-10 text-center text-sm text-[var(--ink-muted)]">
              No activity recorded yet.
            </div>
          ) : (
            <ul className="space-y-4">
              {(activityQuery.data ?? []).map((a) => (
                <li key={a.id} className="flex gap-4 rounded-xl border border-[var(--line-light)] p-4">
                  <span className="mt-1.5 h-2.5 w-2.5 flex-none rounded-full bg-[var(--moss)]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-medium text-[var(--ink)]">{actionLabel(a.action)}</p>
                      <p className="text-xs text-[var(--ink-muted)]">{fmtDate(a.createdAt)}</p>
                    </div>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">
                      {a.actor ? `By ${a.actor.name} (${a.actor.email})` : "System / unknown actor"}
                    </p>
                    {a.metadata && Object.keys(a.metadata).length > 0 && (
                      <pre className="mt-3 overflow-x-auto rounded-lg bg-[var(--paper-warm)] px-3 py-2 text-xs text-[var(--ink-muted)]">
                        {JSON.stringify(a.metadata, null, 2)}
                      </pre>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
