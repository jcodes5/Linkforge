'use client';

import { hasWorkspacePermission } from '@linkforge/contracts';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/page-header';
import { ActionLink } from '@/components/marketing/action-link';
import { CheckIcon, LinkIcon } from '@/components/marketing/icons';
import { Alert } from '@/components/ui/alert';
import { WorkspaceAnalytics } from '@/features/analytics/workspace-analytics';
import { formatDate } from '@/features/links/format';
import { LinkStatusBadge } from '@/features/links/link-status-badge';
import { useLinks } from '@/features/links/queries';
import { useAccount, useActiveWorkspace, useWorkspace } from '@/features/workspaces/queries';
import { ApiClientError } from '@/lib/api-client';
import { staggerDelay } from '@/lib/motion';

function roleLabel(role: string): string {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'The dashboard could not be loaded. Refresh and try again.';
}

export default function DashboardPage() {
  const account = useAccount();
  const activeWorkspace = useActiveWorkspace();
  const workspace = activeWorkspace.workspace;
  const detail = useWorkspace(workspace?.id);
  const links = useLinks(workspace?.id, { limit: 5 });
  const error = account.error ?? activeWorkspace.error ?? detail.error;

  if (account.isPending || activeWorkspace.isPending) {
    return (
      <div className="space-y-8">
        <h1 className="sr-only">Dashboard</h1>
        <div className="space-y-3">
          <div className="h-3 w-36 animate-pulse rounded bg-line" />
          <div className="h-10 w-72 max-w-full animate-pulse rounded-lg bg-line" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded bg-line/70" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-2xl bg-line/70" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Workspace overview"
          title="Dashboard"
          description="We could not load your workspace summary."
        />
        <Alert tone="error">{errorMessage(error)}</Alert>
      </div>
    );
  }

  const user = account.data?.user;
  const memberCount = detail.data?.memberCount ?? 1;
  const totalLinks = links.data?.meta.total ?? 0;
  const recentLinks = links.data?.data ?? [];
  const canCreate = workspace ? hasWorkspacePermission(workspace.role, 'links:create') : false;

  const checklist = [
    {
      title: 'Verify your email',
      description: 'Your verified session protects privileged workspace actions.',
      complete: Boolean(user?.emailVerified),
    },
    {
      title: 'Personal workspace provisioned',
      description: 'An owner membership and free subscription are created automatically.',
      complete: Boolean(workspace),
    },
    {
      title: 'Create your first short link',
      description: 'Add a destination, alias, expiry and click limit in one flow.',
      complete: totalLinks > 0,
    },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      <PageHeader
        eyebrow="Workspace overview"
        title={`Welcome, ${user?.name ?? 'there'}.`}
        description="Create, organise and control every short link in your workspace."
        actions={
          <>
            <ActionLink href="/dashboard/links" variant="secondary">
              View links
            </ActionLink>
            {canCreate ? (
              <ActionLink href="/dashboard/links/new" withArrow>
                Create short link
              </ActionLink>
            ) : null}
          </>
        }
      />

      <section
        aria-label="Workspace summary"
        className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4"
      >
        <article data-reveal="" className="bg-panel p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Workspace</p>
          <p className="mt-3 truncate text-xl font-semibold tracking-[-0.03em]">
            {workspace?.name ?? 'Provisioning'}
          </p>
          <p className="mt-1.5 font-mono text-xs text-muted">/{workspace?.slug ?? 'pending'}</p>
        </article>
        <article data-reveal="" style={staggerDelay(1, 60)} className="bg-panel p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Links</p>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums tracking-[-0.04em]">
            {links.isPending ? '…' : totalLinks}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-muted">
            {totalLinks === 1 ? 'Short link' : 'Short links'} in this workspace
          </p>
        </article>
        <article data-reveal="" style={staggerDelay(2, 60)} className="bg-panel p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Your role</p>
          <p className="mt-3 text-xl font-semibold tracking-[-0.03em]">
            {workspace ? roleLabel(workspace.role) : '-'}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-muted">Server-enforced permissions</p>
        </article>
        <article data-reveal="" style={staggerDelay(3, 60)} className="bg-panel p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Plan</p>
          <p className="mt-3 text-xl font-semibold tracking-[-0.03em]">
            {workspace?.plan ?? 'Free'}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-muted">
            {memberCount} member{memberCount === 1 ? '' : 's'}
          </p>
        </article>
      </section>

      <WorkspaceAnalytics workspaceId={workspace?.id} />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <article
          data-reveal=""
          className="min-w-0 overflow-hidden rounded-2xl border border-line bg-panel shadow-panel"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                Latest activity
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">Recent links</h2>
              <p className="mt-1 text-sm text-muted">The five newest links in this workspace.</p>
            </div>
            <Link
              href="/dashboard/links"
              className="shrink-0 rounded-md text-sm font-semibold text-accent transition-colors hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              View all
            </Link>
          </div>

          {links.error ? (
            <div className="p-6">
              <Alert tone="error">{errorMessage(links.error)}</Alert>
            </div>
          ) : links.isPending ? (
            <div className="space-y-3 p-6">
              {[0, 1, 2].map((row) => (
                <div key={row} className="h-12 animate-pulse rounded-lg bg-line/60" />
              ))}
            </div>
          ) : recentLinks.length === 0 ? (
            <div className="motion-pop px-6 py-12 text-center">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
                <LinkIcon className="h-[18px] w-[18px]" />
              </span>
              <p className="mt-4 font-medium">No links yet</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                {canCreate
                  ? 'Create a short link to see it here with its status and click count.'
                  : 'Links created by workspace editors will appear here.'}
              </p>
              {canCreate ? (
                <div className="mt-5 flex justify-center">
                  <ActionLink href="/dashboard/links/new" size="sm">
                    Create short link
                  </ActionLink>
                </div>
              ) : null}
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {recentLinks.map((link, index) => (
                <li
                  key={link.id}
                  data-reveal=""
                  style={staggerDelay(index, 45)}
                  className="flex items-center gap-3 px-5 py-4 sm:gap-4 sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/links/${link.id}`}
                      className="block truncate text-sm font-medium transition-colors hover:text-accent"
                    >
                      {link.title ?? link.shortCode}
                    </Link>
                    <p className="mt-1 truncate font-mono text-xs text-muted">{link.shortUrl}</p>
                  </div>
                  <LinkStatusBadge link={link} />
                  <div className="hidden w-20 text-right sm:block">
                    <p className="font-mono text-sm font-medium tabular-nums">{link.clickCount}</p>
                    <p className="text-xs text-muted">
                      {link.clickCount === 1 ? 'click' : 'clicks'}
                    </p>
                  </div>
                  <p className="hidden w-24 text-right text-xs text-muted md:block">
                    {formatDate(link.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article
          data-reveal=""
          style={staggerDelay(1, 80)}
          className="min-w-0 rounded-2xl border border-line bg-panel p-5 shadow-panel sm:p-6"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">Setup</p>
          <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">Onboarding checklist</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Your account and workspace are ready for the core link workflow.
          </p>

          <ol className="mt-5 space-y-4">
            {checklist.map((item, index) => (
              <li
                key={item.title}
                style={staggerDelay(index, 60)}
                className="stagger-item flex gap-3"
              >
                <span
                  aria-hidden="true"
                  className={
                    item.complete
                      ? 'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-success/25 bg-success/[0.06] text-success'
                      : 'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent-soft font-mono text-[10px] font-semibold text-accent'
                  }
                >
                  {item.complete ? <CheckIcon className="h-3 w-3" /> : index + 1}
                </span>
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-0.5 text-sm leading-6 text-muted">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 border-t border-line pt-5">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Email</dt>
                <dd
                  className={
                    user?.emailVerified ? 'font-medium text-success' : 'font-medium text-warning'
                  }
                >
                  {user?.emailVerified ? 'Verified' : 'Pending'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Workspace</dt>
                <dd className="font-mono text-xs">{workspace?.id.slice(0, 8) ?? 'pending'}…</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Plan status</dt>
                <dd className="font-medium">{workspace?.planStatus ?? 'active'}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-5 text-muted">
              Link reads and writes are scoped to your workspace membership. Cross-workspace access
              returns not found.
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
