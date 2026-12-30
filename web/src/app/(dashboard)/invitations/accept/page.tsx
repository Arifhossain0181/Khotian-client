"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api-error";
import { acceptInvitation, rejectInvitation } from "@/services/workspaces";
import { toastError, toastSuccess } from "@/store/toast-store";

export default function AcceptInvitationPage() {
  const search = useSearchParams();
  const router = useRouter();
  const initialToken = search.get("token") ?? "";
  const [token, setToken] = useState(initialToken);
  const [busy, setBusy] = useState<"accept" | "reject" | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function onAction(action: "accept" | "reject") {
    const t = token.trim();
    if (!t) {
      toastError("Invitation token is required.");
      return;
    }
    setBusy(action);
    setResult(null);
    try {
      if (action === "accept") {
        const res = await acceptInvitation(t);
        toastSuccess(`Invitation accepted. Workspace: ${res.workspace.name}`);
        setResult(`Accepted. You joined "${res.workspace.name}" as ${res.role}.`);
        router.push(`/workspaces/${res.workspace.id}`);
        return;
      } else {
        await rejectInvitation(t);
        toastSuccess("Invitation rejected.");
        setResult("Invitation rejected.");
      }
    } catch (err) {
      const msg = getApiErrorMessage(err, `Could not ${action} invitation.`);
      toastError(msg);
      setResult(msg);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
          <Link href="/workspaces" className="hover:text-[var(--forest)] hover:underline">Workspaces</Link>
          <span>/</span>
          <span className="text-[var(--ink)]">Invitation</span>
        </div>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">Workspace invitation</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
          Accept or reject a workspace invitation. You must be logged in with the invited email address.
        </p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Invitation token</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">Paste the token you received from a workspace owner/admin.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="invite-token">Token</Label>
            <Input
              id="invite-token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste invitation token"
              autoComplete="off"
            />
          </div>

          {result && (
            <div className="rounded-xl border border-[var(--line)] bg-[var(--paper-warm)] px-4 py-3 text-sm text-[var(--ink)]">
              {result}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button onClick={() => void onAction("accept")} disabled={busy !== null}>
              {busy === "accept" ? "Accepting..." : "Accept invitation"}
            </Button>
            <Button variant="secondary" onClick={() => void onAction("reject")} disabled={busy !== null}>
              {busy === "reject" ? "Rejecting..." : "Reject invitation"}
            </Button>
          </div>

          <p className="text-xs leading-6 text-[var(--ink-muted)]">
            Security note: invitations are single-use, expire automatically, and can only be accepted by the invited email account.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
