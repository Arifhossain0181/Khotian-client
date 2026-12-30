"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api-error";
import { can, ROLE_LABELS } from "@/lib/workspace-permissions";
import {
  createInvitation,
  fetchWorkspace,
  fetchWorkspaceInvitations,
  fetchWorkspaceMembers,
  removeMember,
  updateMemberRole,
} from "@/services/workspaces";
import { useAuth } from "@/store/auth-context";
import { toastError, toastSuccess } from "@/store/toast-store";
import type { WorkspaceRole } from "@/types/workspace";

const ASSIGNABLE_ROLES: WorkspaceRole[] = ["ADMIN", "REVIEWER", "MEMBER", "VIEWER"];

export default function WorkspaceMembersPage() {
  const params = useParams<{ id: string }>();
  const workspaceId = params.id;
  const { user } = useAuth();
  const qc = useQueryClient();

  const wsQuery = useQuery({
    queryKey: ["workspace", workspaceId],
    queryFn: () => fetchWorkspace(workspaceId),
    enabled: Boolean(workspaceId),
  });
  const membersQuery = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => fetchWorkspaceMembers(workspaceId),
    enabled: Boolean(workspaceId),
  });
  const invitesQuery = useQuery({
    queryKey: ["workspace-invitations", workspaceId],
    queryFn: () => fetchWorkspaceInvitations(workspaceId),
    enabled: Boolean(workspaceId) && Boolean(wsQuery.data && can(wsQuery.data.role, "workspace:manage_members")),
  });

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>("MEMBER");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [lastToken, setLastToken] = useState<string | null>(null);
  const [memberToRemove, setMemberToRemove] = useState<{ id: string; name: string } | null>(null);

  const inviteMutation = useMutation({
    mutationFn: () => createInvitation(workspaceId, { email: inviteEmail.trim().toLowerCase(), role: inviteRole }),
    onSuccess: async (inv) => {
      setInviteError(null);
      setInviteEmail("");
      setInviteRole("MEMBER");
      setLastToken(inv.token ?? null);
      toastSuccess("Invitation created.");
      await qc.invalidateQueries({ queryKey: ["workspace-invitations", workspaceId] });
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, "Could not create invitation.");
      setInviteError(msg);
      toastError(msg);
    },
  });

  const roleMutation = useMutation({
    mutationFn: (payload: { memberId: string; role: WorkspaceRole }) =>
      updateMemberRole(workspaceId, payload.memberId, payload.role),
    onSuccess: async () => {
      toastSuccess("Member role updated.");
      await qc.invalidateQueries({ queryKey: ["workspace-members", workspaceId] });
      await qc.invalidateQueries({ queryKey: ["workspace", workspaceId] });
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not update role.")),
  });

  const removeMutation = useMutation({
    mutationFn: (memberId: string) => removeMember(workspaceId, memberId),
    onSuccess: async () => {
      toastSuccess("Member removed.");
      setMemberToRemove(null);
      await qc.invalidateQueries({ queryKey: ["workspace-members", workspaceId] });
      await qc.invalidateQueries({ queryKey: ["workspace", workspaceId] });
      await qc.invalidateQueries({ queryKey: ["workspaces"] });
    },
    onError: (err) => toastError(getApiErrorMessage(err, "Could not remove member.")),
  });

  const ws = wsQuery.data;
  const members = membersQuery.data ?? [];
  const invitations = invitesQuery.data ?? [];
  const canManageMembers = ws ? can(ws.role, "workspace:manage_members") : false;
  const canManageRoles = ws ? can(ws.role, "workspace:manage_roles") : false;

  if (wsQuery.isLoading) {
    return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64 w-full" /></div>;
  }
  if (wsQuery.error || !ws) {
    return (
      <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
        {getApiErrorMessage(wsQuery.error, "Workspace not found or access denied.")}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
          <Link href="/workspaces" className="hover:text-[var(--forest)] hover:underline">Workspaces</Link>
          <span>/</span>
          <Link href={`/workspaces/${workspaceId}`} className="hover:text-[var(--forest)] hover:underline">{ws.name}</Link>
          <span>/</span>
          <span className="text-[var(--ink)]">Members</span>
        </div>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)]">Members & invitations</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">Manage who can access this workspace and what they can do.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Members</h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">{members.length} member(s) in this workspace.</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {membersQuery.isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : membersQuery.error ? (
              <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
                {getApiErrorMessage(membersQuery.error, "Failed to load members.")}
              </div>
            ) : (
              <ul className="divide-y divide-[var(--line-light)]">
                {members.map((m) => {
                  const isSelf = m.user.id === user?.id;
                  const isOwner = m.role === "OWNER";
                  const canEditThis = canManageRoles && !isOwner;
                  const canRemoveThis = canManageMembers && !isOwner && !(ws.role === "ADMIN" && m.role === "ADMIN" && !isSelf);
                  return (
                    <li key={m.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-medium text-[var(--ink)]">
                            {m.user.name}
                            {isSelf && <span className="ml-2 text-xs font-normal text-[var(--moss)]">(you)</span>}
                          </p>
                          <Badge tone={m.role === "OWNER" ? "success" : m.role === "ADMIN" ? "info" : "neutral"}>
                            {ROLE_LABELS[m.role]}
                          </Badge>
                        </div>
                        <p className="truncate text-sm text-[var(--ink-muted)]">{m.user.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {canEditThis ? (
                          <Select
                            value={m.role}
                            onChange={(e) => roleMutation.mutate({ memberId: m.id, role: e.target.value as WorkspaceRole })}
                            disabled={roleMutation.isPending}
                            className="w-[140px]"
                            aria-label={`Role for ${m.user.name}`}
                          >
                            {ASSIGNABLE_ROLES.map((r) => (
                              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                            ))}
                          </Select>
                        ) : (
                          <span className="text-xs text-[var(--ink-muted)]">{isOwner ? "Owner role protected" : "No role edit access"}</span>
                        )}
                        {canRemoveThis && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-[#8f2f24] hover:bg-[#fbefed]"
                            onClick={() => setMemberToRemove({ id: m.id, name: m.user.name })}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    </li>
                  );
                })}
                {members.length === 0 && <li className="py-8 text-center text-sm text-[var(--ink-muted)]">No members found.</li>}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Invite member</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Send a secure, expiring invitation token.</p>
            </CardHeader>
            <CardContent>
              {!canManageMembers ? (
                <p className="text-sm text-[var(--ink-muted)]">You do not have permission to invite members.</p>
              ) : (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setInviteError(null);
                    inviteMutation.mutate();
                  }}
                >
                  <div>
                    <Label htmlFor="invite-email">Email address</Label>
                    <Input id="invite-email" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="person@example.com" required />
                  </div>
                  <div>
                    <Label htmlFor="invite-role">Role</Label>
                    <Select id="invite-role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}>
                      {ASSIGNABLE_ROLES.filter((r) => (ws.role === "OWNER" ? true : r !== "ADMIN")).map((r) => (
                        <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                      ))}
                    </Select>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">Admins cannot invite/assign Owner.</p>
                  </div>
                  {inviteError && <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">{inviteError}</div>}
                  <Button type="submit" disabled={inviteMutation.isPending} className="w-full">
                    {inviteMutation.isPending ? "Creating invitation..." : "Create invitation"}
                  </Button>
                </form>
              )}
              {lastToken && (
                <div className="mt-4 rounded-xl border border-[#cfe3d8] bg-[#f3f9f6] p-4">
                  <p className="text-sm font-medium text-[var(--forest)]">Invitation token (share securely)</p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">This token is shown once. The recipient can accept via API/client flow.</p>
                  <code className="mt-2 block break-all rounded bg-white px-2 py-2 text-xs text-[var(--ink)]">{lastToken}</code>
                  <p className="mt-2 text-xs text-[var(--ink-muted)]">
                    Share link: <span className="font-mono">/invitations/accept?token={lastToken}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">Invitations</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Pending and historical invitations.</p>
            </CardHeader>
            <CardContent>
              {!canManageMembers ? (
                <p className="text-sm text-[var(--ink-muted)]">Only workspace managers can view invitations.</p>
              ) : invitesQuery.isLoading ? (
                <div className="space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
              ) : invitesQuery.error ? (
                <div className="rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
                  {getApiErrorMessage(invitesQuery.error, "Failed to load invitations.")}
                </div>
              ) : invitations.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">No invitations yet.</p>
              ) : (
                <ul className="space-y-3">
                  {invitations.map((inv) => (
                    <li key={inv.id} className="rounded-xl border border-[var(--line-light)] p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--ink)]">{inv.email}</p>
                          <p className="mt-1 text-xs text-[var(--ink-muted)]">
                            {ROLE_LABELS[inv.role]} · Expires {new Date(inv.expiresAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge tone={inv.status === "PENDING" ? "warning" : inv.status === "ACCEPTED" ? "success" : "neutral"}>
                          {inv.status}
                        </Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(memberToRemove)}
        title="Remove member?"
        description={memberToRemove ? `Remove ${memberToRemove.name} from this workspace? They will lose access immediately.` : ""}
        confirmLabel="Remove member"
        tone="danger"
        busy={removeMutation.isPending}
        onCancel={() => setMemberToRemove(null)}
        onConfirm={() => memberToRemove && removeMutation.mutate(memberToRemove.id)}
      />
    </div>
  );
}
