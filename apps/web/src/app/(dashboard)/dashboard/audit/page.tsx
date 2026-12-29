'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { hasWorkspacePermission } from '@linkforge/contracts';
import { useState } from 'react';
import { PageHeader } from '@/components/dashboard/page-header';
import { ClockIcon, SpinnerIcon } from '@/components/marketing/icons';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { formatDateTime } from '@/features/links/format';
import { useWorkspaces } from '@/features/workspaces/queries';
import { ApiClientError, getAuditLogs, type AuditLogListFilters } from '@/lib/api-client';
import { staggerDelay } from '@/lib/motion';

const ACTION_OPTIONS = [
  { value: 'all', label: 'All actions' },
  { value: 'link.created', label: 'Link created' },
  { value: 'link.updated', label: 'Link updated' },
  { value: 'link.deleted', label: 'Link deleted' },
  { value: 'workspace.updated', label: 'Workspace updated' },
  { value: 'abuse_report.submitted', label: 'Abuse report submitted' },
  { value: 'abuse_report.status_changed', label: 'Abuse report moderated' },
];

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'Audit events could not be loaded. Refresh and try again.';
}

function shortId(value: string | null): string {
  if (!value) {
    return '-';
  }

  return value.length > 10 ? `${value.slice(0, 8)}…` : value;
}

function actionTone(action: string): 'neutral' | 'accent' | 'warning' | 'danger' {
  if (action === 'link.deleted') {
    return 'danger';
  }

  if (action.startsWith('abuse_report.')) {
    return 'warning';
  }

  if (action === 'link.created') {
    return 'accent';
  }

  return 'neutral';
}

function metadataLabel(metadata: Record<string, unknown>): string {
  return Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : '-';
}

export default function AuditLogPage() {
  const workspaces = useWorkspaces();
  const workspace = workspaces.data?.[0];
  const canReadAudit = workspace ? hasWorkspacePermission(workspace.role, 'audit:read') : false;
  const [actionFilter, setActionFilter] = useState('all');
  const [cursorStack, setCursorStack] = useState<string[]>([]);
  const cursor = cursorStack[cursorStack.length - 1];
  const filters: AuditLogListFilters = {
    action: actionFilter === 'all' ? undefined : actionFilter,
    cursor,
    limit: 25,
  };
  const logs = useQuery({
    queryKey: [
      'workspaces',
      workspace?.id ?? 'none',
      'audit-logs',
      actionFilter,
      cursor ?? 'first',
    ],
    queryFn: () => getAuditLogs(workspace?.id as string, filters),
    enabled: Boolean(workspace && canReadAudit),
    placeholderData: keepPreviousData,
  });

  function handleFilterChange(nextAction: string) {
    setActionFilter(nextAction);
    setCursorStack([]);
  }

  if (workspaces.isPending) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">Audit log</h1>
        <div className="space-y-3">
          <div className="h-3 w-40 animate-pulse rounded bg-line" />
          <div className="h-10 w-56 animate-pulse rounded-lg bg-line" />
        </div>
        <div className="h-80 w-full animate-pulse rounded-2xl bg-line/60" />
      </div>
    );
  }

  if (workspaces.error) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Security and accountability" title="Audit log" />
        <Alert tone="error">{errorMessage(workspaces.error)}</Alert>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Security and accountability" title="Audit log" />
        <Alert tone="error">No workspace is available for this account.</Alert>
      </div>
    );
  }

  if (!canReadAudit) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Security and accountability"
          title="Audit log"
          description={`Changes to links, workspace settings, and matched abuse reports in ${workspace.name}.`}
        />
        <Alert tone="error">
          Only workspace owners and admins can view audit events. Your role is {workspace.role}.
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security and accountability"
        title="Audit log"
        description={`Changes to links, workspace settings, and matched abuse reports in ${workspace.name}. IP addresses are stored only as keyed hashes.`}
        actions={
          <div className="flex w-full flex-wrap items-end gap-3 sm:w-auto">
            <div className="min-w-44 flex-1 sm:flex-none">
              <Field label="Action filter" htmlFor="audit-action-filter">
                <Select
                  id="audit-action-filter"
                  value={actionFilter}
                  onChange={(event) => handleFilterChange(event.target.value)}
                >
                  {ACTION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Button
              variant="secondary"
              onClick={() => void logs.refetch()}
              disabled={logs.isFetching}
              className="h-[38px]"
            >
              {logs.isFetching ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
              {logs.isFetching ? 'Refreshing…' : 'Refresh'}
            </Button>
          </div>
        }
      />

      {logs.error ? (
        <Alert tone="error">{errorMessage(logs.error)}</Alert>
      ) : logs.isPending ? (
        <div className="h-80 w-full animate-pulse rounded-2xl bg-line/60" />
      ) : logs.data.data.length === 0 ? (
        <div className="motion-pop rounded-2xl border border-line bg-panel px-6 py-12 text-center shadow-panel">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
            <ClockIcon className="h-[18px] w-[18px]" />
          </span>
          <p className="mt-4 font-medium">No audit events in this view</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            Link and workspace changes made by members will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            <p>{logs.data.meta.total} matching events</p>
            <p>Page {cursorStack.length + 1}</p>
          </div>

          <div
            data-reveal=""
            className="overflow-hidden rounded-2xl border border-line bg-panel shadow-panel"
          >
            <ul className="divide-y divide-line xl:hidden">
              {logs.data.data.map((entry, index) => (
                <li
                  key={entry.id}
                  data-reveal=""
                  style={staggerDelay(index, 30)}
                  className="space-y-3 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={actionTone(entry.action)}>{entry.action}</Badge>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                        Resource
                      </dt>
                      <dd className="mt-1">
                        <p className="font-medium text-ink">{entry.resourceType}</p>
                        <p className="font-mono text-muted">{shortId(entry.resourceId)}</p>
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                        Actor
                      </dt>
                      <dd className="mt-1">
                        <p title={entry.actorUserId ?? undefined} className="text-ink">
                          {entry.actorUserId ? shortId(entry.actorUserId) : 'Public / system'}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          IP {entry.ipHash ? `${entry.ipHash.slice(0, 12)}…` : 'not recorded'}
                        </p>
                      </dd>
                    </div>
                  </dl>
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                      Metadata
                    </p>
                    <code className="mt-1 block break-all rounded-lg border border-line bg-canvas px-2.5 py-2 font-mono text-[11px] leading-5 text-muted">
                      {metadataLabel(entry.metadata)}
                    </code>
                  </div>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-line bg-canvas/60 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">
                      Time
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Action
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Resource
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Actor
                    </th>
                    <th scope="col" className="px-5 py-3 font-medium">
                      Metadata
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {logs.data.data.map((entry) => (
                    <tr key={entry.id} className="align-top transition-colors hover:bg-canvas/40">
                      <td className="whitespace-nowrap px-5 py-3 font-mono text-[11px] text-muted">
                        {formatDateTime(entry.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={actionTone(entry.action)}>{entry.action}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{entry.resourceType}</p>
                        <p className="mt-1 font-mono text-xs text-muted">
                          {shortId(entry.resourceId)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p title={entry.actorUserId ?? undefined}>
                          {entry.actorUserId ? shortId(entry.actorUserId) : 'Public / system'}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-muted">
                          IP {entry.ipHash ? `${entry.ipHash.slice(0, 12)}…` : 'not recorded'}
                        </p>
                      </td>
                      <td className="max-w-xs px-5 py-3">
                        <code className="block break-all rounded-lg border border-line bg-canvas px-2 py-1.5 font-mono text-[11px] leading-5 text-muted">
                          {metadataLabel(entry.metadata)}
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="secondary"
              onClick={() => setCursorStack((stack) => stack.slice(0, -1))}
              disabled={cursorStack.length === 0 || logs.isFetching}
            >
              Previous page
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                const nextCursor = logs.data.meta.nextCursor;

                if (nextCursor) {
                  setCursorStack((stack) => [...stack, nextCursor]);
                }
              }}
              disabled={!logs.data.meta.nextCursor || logs.isFetching}
            >
              Next page
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
