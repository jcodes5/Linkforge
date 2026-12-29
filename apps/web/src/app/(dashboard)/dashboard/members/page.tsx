'use client';

import {
  createWorkspaceInvitationSchema,
  hasWorkspacePermission,
  type WorkspaceInvitation,
  type WorkspaceInvitationCreated,
  type WorkspaceInvitationRole,
  type WorkspaceInvitationStatus,
  type WorkspaceMember,
  type WorkspaceSummary,
} from '@linkforge/contracts';
import { useEffect, useState, type FormEvent } from 'react';
import { PageHeader } from '@/components/dashboard/page-header';
import { CheckIcon, SpinnerIcon } from '@/components/marketing/icons';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatDateTime } from '@/features/links/format';
import {
  useAccount,
  useActiveWorkspace,
  useCreateWorkspaceInvitation,
  useRemoveWorkspaceMember,
  useRevokeWorkspaceInvitation,
  useUpdateWorkspaceMember,
  useWorkspaceInvitations,
  useWorkspaceMembers,
} from '@/features/workspaces/queries';
import { ApiClientError } from '@/lib/api-client';
import { copyText } from '@/lib/clipboard';
import { staggerDelay } from '@/lib/motion';

type Role = WorkspaceSummary['role'];

const ROLE_RANK: Record<Role, number> = {
  owner: 40,
  admin: 30,
  editor: 20,
  viewer: 10,
};

const ROLE_LABELS: Record<Role, string> = {
  owner: 'Owner',
  admin: 'Admin',
  editor: 'Editor',
  viewer: 'Viewer',
};

const INVITABLE_ROLES: WorkspaceInvitationRole[] = ['admin', 'editor', 'viewer'];

const INVITATION_STATUS_LABELS: Record<WorkspaceInvitationStatus, string> = {
  pending: 'Pending',
  expired: 'Expired',
  accepted: 'Accepted',
  revoked: 'Revoked',
};

function assignableRoles(actorRole: Role): WorkspaceInvitationRole[] {
  return INVITABLE_ROLES.filter((role) => ROLE_RANK[actorRole] > ROLE_RANK[role]);
}

function canManageMember(actorRole: Role, target: WorkspaceMember): boolean {
  return target.role !== 'owner' && ROLE_RANK[actorRole] > ROLE_RANK[target.role];
}

function roleTone(role: Role): 'accent' | 'success' | 'neutral' {
  if (role === 'owner' || role === 'admin') {
    return 'accent';
  }

  if (role === 'editor') {
    return 'success';
  }

  return 'neutral';
}

function invitationStatusTone(
  status: WorkspaceInvitationStatus,
): 'accent' | 'success' | 'warning' | 'neutral' {
  if (status === 'pending') {
    return 'accent';
  }

  if (status === 'expired') {
    return 'warning';
  }

  if (status === 'accepted') {
    return 'success';
  }

  return 'neutral';
}

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'The request could not be completed. Refresh and try again.';
}

export default function MembersPage() {
  const workspaceQuery = useActiveWorkspace();
  const workspace = workspaceQuery.workspace;
  const account = useAccount(Boolean(workspace));
  const canManage = workspace ? hasWorkspacePermission(workspace.role, 'members:manage') : false;
  const membersQuery = useWorkspaceMembers(workspace?.id, canManage);
  const invitationsQuery = useWorkspaceInvitations(workspace?.id, canManage);
  const createInvitation = useCreateWorkspaceInvitation(workspace?.id);
  const revokeInvitation = useRevokeWorkspaceInvitation(workspace?.id);
  const updateMember = useUpdateWorkspaceMember(workspace?.id);
  const removeMember = useRemoveWorkspaceMember(workspace?.id);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceInvitationRole>('viewer');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [createdInvitation, setCreatedInvitation] = useState<WorkspaceInvitationCreated | null>(
    null,
  );
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [busyInvitationId, setBusyInvitationId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setInviteRole('viewer');
    setCreatedInvitation(null);
    setInviteError(null);
    setActionError(null);
    setCopiedUrl(null);
  }, [workspace?.id]);

  const roles = workspace ? assignableRoles(workspace.role) : [];
  const members = membersQuery.data ?? [];
  const invitations = invitationsQuery.data ?? [];
  const currentUserId = account.data?.user.id;

  async function handleCopyInvite(url: string) {
    try {
      await copyText(url);
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      setActionError('Could not copy the invitation link. Select and copy it manually.');
    }
  }

  function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInviteError(null);
    setActionError(null);
    setCreatedInvitation(null);

    const parsed = createWorkspaceInvitationSchema.safeParse({
      email: inviteEmail,
      role: inviteRole,
    });

    if (!parsed.success) {
      setInviteError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
      return;
    }

    if (!roles.includes(parsed.data.role)) {
      setInviteError('Your workspace role cannot assign that role.');
      return;
    }

    createInvitation.mutate(parsed.data, {
      onSuccess: (created) => {
        setCreatedInvitation(created);
        setInviteEmail('');
      },
      onError: (error) => {
        setInviteError(errorMessage(error));
      },
    });
  }

  function handleRoleChange(member: WorkspaceMember, nextRole: WorkspaceInvitationRole) {
    if (nextRole === member.role) {
      return;
    }

    setActionError(null);
    setBusyMemberId(member.userId);
    updateMember.mutate(
      {
        userId: member.userId,
        input: { role: nextRole },
      },
      {
        onError: (error) => setActionError(errorMessage(error)),
        onSettled: () => setBusyMemberId(null),
      },
    );
  }

  function handleRemoveMember(member: WorkspaceMember) {
    const confirmed = window.confirm(
      `Remove ${member.name} (${member.email}) from ${workspace?.name ?? 'this workspace'}?`,
    );

    if (!confirmed) {
      return;
    }

    setActionError(null);
    setBusyMemberId(member.userId);
    removeMember.mutate(member.userId, {
      onError: (error) => setActionError(errorMessage(error)),
      onSettled: () => setBusyMemberId(null),
    });
  }

  function handleRevokeInvitation(invitation: WorkspaceInvitation) {
    const confirmed = window.confirm(`Revoke the invitation for ${invitation.email}?`);

    if (!confirmed) {
      return;
    }

    setActionError(null);
    setBusyInvitationId(invitation.id);
    revokeInvitation.mutate(invitation.id, {
      onError: (error) => setActionError(errorMessage(error)),
      onSettled: () => setBusyInvitationId(null),
    });
  }

  if (workspaceQuery.isPending) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">Team access</h1>
        <div className="space-y-3">
          <div className="h-3 w-24 animate-pulse rounded bg-line" />
          <div className="h-10 w-64 animate-pulse rounded-lg bg-line" />
        </div>
        <div className="h-48 animate-pulse rounded-2xl bg-line/70" />
        <div className="h-64 animate-pulse rounded-2xl bg-line/60" />
      </div>
    );
  }

  if (workspaceQuery.error || !workspace) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Members"
          title="Team access"
          description="Invite teammates, assign workspace roles, and remove access when it is no longer needed."
        />
        <Alert tone="error">{errorMessage(workspaceQuery.error)}</Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Members"
        title="Team access"
        description={`Invite teammates to ${workspace.name}, assign workspace roles, and remove access when it is no longer needed.`}
      />

      {!canManage ? (
        <Alert tone="info">
          Only workspace owners and admins can manage members and invitations. Your current role is{' '}
          {ROLE_LABELS[workspace.role]}.
        </Alert>
      ) : (
        <>
          {actionError ? <Alert tone="error">{actionError}</Alert> : null}

          <section className="rounded-2xl border border-line bg-panel p-5 shadow-panel sm:p-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                Invitations
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">
                Invite a teammate
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Create a single-use invitation link that expires in seven days. Share the link with
                the invitee so they can accept it while signed in with the matching email address.
              </p>
            </div>

            <form
              className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_190px_auto] md:items-end"
              onSubmit={handleInvite}
            >
              <Field label="Email address" htmlFor="invite-email">
                <Input
                  id="invite-email"
                  name="email"
                  type="email"
                  autoComplete="off"
                  placeholder="teammate@example.com"
                  required
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                />
              </Field>

              <Field label="Workspace role" htmlFor="invite-role">
                <Select
                  id="invite-role"
                  name="role"
                  value={inviteRole}
                  onChange={(event) => setInviteRole(event.target.value as WorkspaceInvitationRole)}
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </Select>
              </Field>

              <Button type="submit" className="md:h-[38px]" disabled={createInvitation.isPending}>
                {createInvitation.isPending ? (
                  <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                {createInvitation.isPending ? 'Sending...' : 'Create invitation'}
              </Button>
            </form>

            {inviteError ? (
              <div className="mt-4">
                <Alert tone="error">{inviteError}</Alert>
              </div>
            ) : null}

            {createdInvitation ? (
              <div className="motion-pop mt-5 rounded-xl border border-contrast bg-contrast p-4 text-on-contrast sm:p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-on-contrast/50">
                  Single-use invitation
                </p>
                <p className="mt-1 text-sm font-semibold text-on-contrast">
                  Invitation created for {createdInvitation.invitation.email}
                </p>
                <p className="mt-1 text-xs leading-5 text-on-contrast/65">
                  Share this link with the invitee. It expires{' '}
                  {formatDateTime(createdInvitation.invitation.expiresAt)}.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <code className="min-w-0 flex-1 break-all rounded-lg border border-on-contrast/15 bg-on-contrast/[0.06] px-3 py-2 font-mono text-xs text-on-contrast">
                    {createdInvitation.acceptUrl}
                  </code>
                  <Button
                    variant="secondary"
                    className="px-3 py-1.5 text-xs"
                    onClick={() => handleCopyInvite(createdInvitation.acceptUrl)}
                  >
                    <span
                      key={copiedUrl === createdInvitation.acceptUrl ? 'copied' : 'idle'}
                      className={
                        copiedUrl === createdInvitation.acceptUrl
                          ? 'badge-pop inline-flex items-center gap-1.5'
                          : 'inline-flex items-center gap-1.5'
                      }
                    >
                      {copiedUrl === createdInvitation.acceptUrl ? (
                        <CheckIcon className="h-3.5 w-3.5" />
                      ) : null}
                      {copiedUrl === createdInvitation.acceptUrl ? 'Copied' : 'Copy link'}
                    </span>
                  </Button>
                </div>
              </div>
            ) : null}
          </section>

          <section
            data-reveal=""
            className="overflow-hidden rounded-2xl border border-line bg-panel shadow-panel"
          >
            <div className="border-b border-line px-4 py-3.5 sm:px-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                Directory
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">
                Workspace members
              </h2>
              <p className="mt-1 text-sm text-muted">
                {members.length} member{members.length === 1 ? '' : 's'} with access to{' '}
                {workspace.name}
              </p>
            </div>

            {membersQuery.isPending ? (
              <div className="space-y-3 p-4 sm:p-5">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="h-14 animate-pulse rounded-xl bg-line/60" />
                ))}
              </div>
            ) : membersQuery.error ? (
              <div className="p-4 sm:p-5">
                <Alert tone="error">{errorMessage(membersQuery.error)}</Alert>
              </div>
            ) : members.length === 0 ? (
              <p className="motion-soft-in px-6 py-10 text-center text-sm text-muted">
                No members found.
              </p>
            ) : (
              <>
                <ul className="divide-y divide-line lg:hidden">
                  {members.map((member, index) => {
                    const isSelf = member.userId === currentUserId;
                    const manageable = canManageMember(workspace.role, member);
                    const canEdit = manageable && !isSelf;
                    const busy = busyMemberId === member.userId;

                    return (
                      <li
                        key={member.userId}
                        data-reveal=""
                        style={staggerDelay(index, 40)}
                        className="space-y-4 p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium text-ink">{member.name}</p>
                              {isSelf ? <Badge tone="neutral">You</Badge> : null}
                            </div>
                            <p className="mt-1 break-all text-xs text-muted">{member.email}</p>
                          </div>
                          {canEdit ? (
                            <Select
                              aria-label={`Role for ${member.name}`}
                              className="w-36"
                              value={member.role}
                              disabled={busy}
                              onChange={(event) =>
                                handleRoleChange(
                                  member,
                                  event.target.value as WorkspaceInvitationRole,
                                )
                              }
                            >
                              {roles.map((role) => (
                                <option key={role} value={role}>
                                  {ROLE_LABELS[role]}
                                </option>
                              ))}
                            </Select>
                          ) : (
                            <Badge tone={roleTone(member.role)}>{ROLE_LABELS[member.role]}</Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs text-muted">
                            Joined {formatDateTime(member.joinedAt)}
                          </p>
                          {canEdit ? (
                            <Button
                              variant="danger"
                              className="px-3 py-1.5 text-xs"
                              disabled={busy}
                              onClick={() => handleRemoveMember(member)}
                            >
                              {busy ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
                              {busy ? 'Working...' : 'Remove'}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted">
                              {member.role === 'owner' ? 'Protected' : 'No actions'}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="border-b border-line bg-canvas/60 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      <tr>
                        <th scope="col" className="px-5 py-3 font-medium">
                          Member
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Role
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Joined
                        </th>
                        <th scope="col" className="px-5 py-3 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {members.map((member) => {
                        const isSelf = member.userId === currentUserId;
                        const manageable = canManageMember(workspace.role, member);
                        const canEdit = manageable && !isSelf;
                        const busy = busyMemberId === member.userId;

                        return (
                          <tr
                            key={member.userId}
                            className="align-middle transition-colors hover:bg-canvas/40"
                          >
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-medium text-ink">{member.name}</p>
                                {isSelf ? <Badge tone="neutral">You</Badge> : null}
                              </div>
                              <p className="mt-1 break-all text-xs text-muted">{member.email}</p>
                            </td>
                            <td className="px-4 py-4">
                              {canEdit ? (
                                <Select
                                  aria-label={`Role for ${member.name}`}
                                  className="w-36 text-xs"
                                  value={member.role}
                                  disabled={busy}
                                  onChange={(event) =>
                                    handleRoleChange(
                                      member,
                                      event.target.value as WorkspaceInvitationRole,
                                    )
                                  }
                                >
                                  {roles.map((role) => (
                                    <option key={role} value={role}>
                                      {ROLE_LABELS[role]}
                                    </option>
                                  ))}
                                </Select>
                              ) : (
                                <Badge tone={roleTone(member.role)}>
                                  {ROLE_LABELS[member.role]}
                                </Badge>
                              )}
                            </td>
                            <td className="px-4 py-4 text-xs text-muted">
                              {formatDateTime(member.joinedAt)}
                            </td>
                            <td className="px-5 py-4 text-right">
                              {canEdit ? (
                                <Button
                                  variant="danger"
                                  className="px-3 py-1.5 text-xs"
                                  disabled={busy}
                                  onClick={() => handleRemoveMember(member)}
                                >
                                  {busy ? (
                                    <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />
                                  ) : null}
                                  {busy ? 'Working...' : 'Remove'}
                                </Button>
                              ) : (
                                <span className="text-xs text-muted">
                                  {member.role === 'owner' ? 'Protected' : 'No actions'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <section
            data-reveal=""
            style={staggerDelay(1, 80)}
            className="overflow-hidden rounded-2xl border border-line bg-panel shadow-panel"
          >
            <div className="border-b border-line px-4 py-3.5 sm:px-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                Pending access
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">Invitations</h2>
              <p className="mt-1 text-sm text-muted">
                Pending and expired invitations for {workspace.name}
              </p>
            </div>

            {invitationsQuery.isPending ? (
              <div className="space-y-3 p-4 sm:p-5">
                {[0, 1].map((row) => (
                  <div key={row} className="h-14 animate-pulse rounded-xl bg-line/60" />
                ))}
              </div>
            ) : invitationsQuery.error ? (
              <div className="p-4 sm:p-5">
                <Alert tone="error">{errorMessage(invitationsQuery.error)}</Alert>
              </div>
            ) : invitations.length === 0 ? (
              <p className="motion-soft-in px-6 py-10 text-center text-sm text-muted">
                No pending invitations.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {invitations.map((invitation, index) => {
                  const busy = busyInvitationId === invitation.id;

                  return (
                    <li
                      key={invitation.id}
                      data-reveal=""
                      style={staggerDelay(index, 40)}
                      className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="break-all font-medium text-ink">{invitation.email}</p>
                          <Badge tone={roleTone(invitation.role)}>
                            {ROLE_LABELS[invitation.role]}
                          </Badge>
                          <Badge tone={invitationStatusTone(invitation.status)}>
                            {INVITATION_STATUS_LABELS[invitation.status]}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-muted">
                          {invitation.invitedBy
                            ? `Invited by ${invitation.invitedBy.name}`
                            : 'Invited by a former member'}
                          {' · '}
                          {invitation.status === 'expired' ? 'Expired' : 'Expires'}{' '}
                          {formatDateTime(invitation.expiresAt)}
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        className="px-3 py-1.5 text-xs"
                        disabled={busy}
                        onClick={() => handleRevokeInvitation(invitation)}
                      >
                        {busy ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
                        {busy ? 'Revoking...' : 'Revoke'}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
