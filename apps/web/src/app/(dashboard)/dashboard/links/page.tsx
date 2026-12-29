'use client';

import type { LinkListStateContract, LinkSummary } from '@linkforge/contracts';
import { hasWorkspacePermission } from '@linkforge/contracts';
import Link from 'next/link';
import { useDeferredValue, useState } from 'react';
import { PageHeader } from '@/components/dashboard/page-header';
import { ActionLink } from '@/components/marketing/action-link';
import { LinkIcon, SearchIcon, SpinnerIcon } from '@/components/marketing/icons';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CopyLinkButton } from '@/features/links/copy-link-button';
import { destinationHost, formatDate, formatDateTime } from '@/features/links/format';
import { LinkStatusBadge } from '@/features/links/link-status-badge';
import { useDeleteLink, useLinks, useUpdateLink } from '@/features/links/queries';
import { useActiveWorkspace } from '@/features/workspaces/queries';
import { ApiClientError } from '@/lib/api-client';
import { staggerDelay } from '@/lib/motion';

const PAGE_SIZE = 20;

const STATE_OPTIONS: Array<{ value: LinkListStateContract; label: string }> = [
  { value: 'all', label: 'All states' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'disabled', label: 'Disabled' },
  { value: 'expired', label: 'Expired' },
];

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'The link list could not be loaded. Refresh and try again.';
}

export default function LinksPage() {
  const workspaceQuery = useActiveWorkspace();
  const workspace = workspaceQuery.workspace;
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search.trim());
  const [state, setState] = useState<LinkListStateContract>('all');
  const [cursor, setCursor] = useState<string | undefined>();
  const [cursorHistory, setCursorHistory] = useState<Array<string | undefined>>([]);
  const [busyLinkId, setBusyLinkId] = useState<string | null>(null);

  const links = useLinks(workspace?.id, {
    search: deferredSearch || undefined,
    state,
    cursor,
    limit: PAGE_SIZE,
  });
  const updateMutation = useUpdateLink(workspace?.id);
  const deleteMutation = useDeleteLink(workspace?.id);

  const canCreate = workspace ? hasWorkspacePermission(workspace.role, 'links:create') : false;
  const canUpdate = workspace ? hasWorkspacePermission(workspace.role, 'links:update') : false;
  const canDelete = workspace ? hasWorkspacePermission(workspace.role, 'links:delete') : false;
  const hasFilters = deferredSearch.length > 0 || state !== 'all';
  const page = links.data;
  const items = page?.data ?? [];
  const total = page?.meta.total ?? 0;

  function resetPagination() {
    setCursor(undefined);
    setCursorHistory([]);
  }

  function handleNextPage() {
    if (!page?.meta.nextCursor) {
      return;
    }

    setCursorHistory((history) => [...history, cursor]);
    setCursor(page.meta.nextCursor ?? undefined);
  }

  function handlePreviousPage() {
    const previous = cursorHistory[cursorHistory.length - 1];

    setCursorHistory((history) => history.slice(0, -1));
    setCursor(previous);
  }

  function handleToggle(link: LinkSummary) {
    setBusyLinkId(link.id);
    updateMutation.mutate(
      {
        linkId: link.id,
        input: { status: link.status === 'disabled' ? 'active' : 'disabled' },
      },
      { onSettled: () => setBusyLinkId(null) },
    );
  }

  function handleDelete(link: LinkSummary) {
    const confirmed = window.confirm(
      `Delete ${link.shortUrl}? The short code can be reused after deletion.`,
    );

    if (!confirmed) {
      return;
    }

    setBusyLinkId(link.id);
    deleteMutation.mutate(link.id, { onSettled: () => setBusyLinkId(null) });
  }

  if (workspaceQuery.isPending) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">Manage short links</h1>
        <div className="space-y-3">
          <div className="h-3 w-24 animate-pulse rounded bg-line" />
          <div className="h-10 w-64 animate-pulse rounded-lg bg-line" />
        </div>
        <div className="h-24 w-full animate-pulse rounded-2xl bg-line/70" />
        <div className="h-64 w-full animate-pulse rounded-2xl bg-line/60" />
      </div>
    );
  }

  if (workspaceQuery.error || !workspace) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Links"
          title="Manage short links"
          description="Search, audit and control every link in your workspace."
        />
        <Alert tone="error">{errorMessage(workspaceQuery.error)}</Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Links"
        title="Manage short links"
        description={`Search, audit and control every link in ${workspace.name}.`}
        actions={
          canCreate ? (
            <ActionLink href="/dashboard/links/new" withArrow>
              Create short link
            </ActionLink>
          ) : null
        }
      />

      <section
        aria-label="Link filters"
        className="rounded-2xl border border-line bg-panel p-4 shadow-panel sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
          <div>
            <label htmlFor="link-search" className="sr-only">
              Search links
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="link-search"
                type="search"
                placeholder="Search alias, title or destination"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPagination();
                }}
                className="pl-9"
              />
            </div>
          </div>
          <div>
            <label htmlFor="link-state" className="sr-only">
              Filter by link state
            </label>
            <Select
              id="link-state"
              value={state}
              onChange={(event) => {
                setState(event.target.value as LinkListStateContract);
                resetPagination();
              }}
            >
              {STATE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </section>

      {links.error ? <Alert tone="error">{errorMessage(links.error)}</Alert> : null}
      {updateMutation.error ? (
        <Alert tone="error">{errorMessage(updateMutation.error)}</Alert>
      ) : null}
      {deleteMutation.error ? (
        <Alert tone="error">{errorMessage(deleteMutation.error)}</Alert>
      ) : null}

      <section
        data-reveal=""
        className="overflow-hidden rounded-2xl border border-line bg-panel shadow-panel"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {links.isPending ? 'Loading links…' : `${total} link${total === 1 ? '' : 's'}`}
            {hasFilters && !links.isPending ? ' matching filters' : ''}
          </p>
          {links.isFetching && !links.isPending ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              <span aria-hidden="true" className="live-dot h-1.5 w-1.5 rounded-full bg-accent" />
              Refreshing…
            </span>
          ) : null}
        </div>

        {links.isPending ? (
          <div className="space-y-3 p-4 sm:p-5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="h-16 animate-pulse rounded-xl bg-line/60" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="motion-pop px-6 py-16 text-center">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
              {hasFilters ? (
                <SearchIcon className="h-[18px] w-[18px]" />
              ) : (
                <LinkIcon className="h-[18px] w-[18px]" />
              )}
            </span>
            <h2 className="mt-4 text-base font-semibold tracking-[-0.015em]">
              {hasFilters ? 'No links match these filters' : 'No links yet'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              {hasFilters
                ? 'Try a different search term or state filter.'
                : canCreate
                  ? 'Create your first short link and it will appear here with its status and click count.'
                  : 'Links created by workspace editors will appear here.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {hasFilters ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch('');
                    setState('all');
                    resetPagination();
                  }}
                >
                  Clear filters
                </Button>
              ) : null}
              {canCreate && !hasFilters ? (
                <ActionLink href="/dashboard/links/new" size="sm">
                  Create short link
                </ActionLink>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-line xl:hidden">
              {items.map((link, index) => (
                <li
                  key={link.id}
                  data-reveal=""
                  style={staggerDelay(index, 40)}
                  className="space-y-4 p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{link.title ?? link.shortCode}</p>
                      <a
                        href={link.destinationUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-1 block truncate text-xs text-muted transition-colors hover:text-accent"
                        title={link.destinationUrl}
                      >
                        {destinationHost(link.destinationUrl)}
                        {new URL(link.destinationUrl).pathname}
                      </a>
                    </div>
                    <LinkStatusBadge link={link} />
                  </div>

                  <div className="rounded-xl border border-line bg-canvas/50 p-3">
                    <p className="break-all font-mono text-xs text-ink">{link.shortUrl}</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                        {link.clickCount} click{link.clickCount === 1 ? '' : 's'} ·{' '}
                        {formatDate(link.createdAt)}
                      </p>
                      <CopyLinkButton value={link.shortUrl} />
                    </div>
                  </div>

                  {link.expiresAt ? (
                    <p className="text-xs text-muted">Expires {formatDateTime(link.expiresAt)}</p>
                  ) : null}

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/links/${link.id}`}
                      className="inline-flex items-center justify-center rounded-lg border border-line-strong bg-panel px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      View
                    </Link>
                    {canUpdate ? (
                      <Button
                        variant="secondary"
                        className="px-3 py-1.5 text-xs"
                        disabled={busyLinkId === link.id}
                        onClick={() => handleToggle(link)}
                      >
                        {busyLinkId === link.id ? (
                          <SpinnerIcon className="h-3 w-3 animate-spin" />
                        ) : null}
                        {link.status === 'disabled' ? 'Enable' : 'Disable'}
                      </Button>
                    ) : null}
                    {canDelete ? (
                      <Button
                        variant="danger"
                        className="px-3 py-1.5 text-xs"
                        disabled={busyLinkId === link.id}
                        onClick={() => handleDelete(link)}
                      >
                        {busyLinkId === link.id ? (
                          <SpinnerIcon className="h-3 w-3 animate-spin" />
                        ) : null}
                        Delete
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="border-b border-line bg-canvas/60 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">
                      Link
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Short URL
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Clicks
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Created
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((link) => (
                    <tr key={link.id} className="align-top transition-colors hover:bg-canvas/40">
                      <td className="max-w-[230px] px-5 py-4">
                        <p className="truncate font-medium">{link.title ?? link.shortCode}</p>
                        <a
                          href={link.destinationUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="mt-1 block truncate text-xs text-muted transition-colors hover:text-accent"
                          title={link.destinationUrl}
                        >
                          {destinationHost(link.destinationUrl)}
                          {new URL(link.destinationUrl).pathname}
                        </a>
                      </td>
                      <td className="max-w-[230px] px-4 py-4">
                        <p className="truncate font-mono text-xs text-ink" title={link.shortUrl}>
                          {link.shortUrl}
                        </p>
                        <div className="mt-2">
                          <CopyLinkButton value={link.shortUrl} />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <LinkStatusBadge link={link} />
                        {link.expiresAt ? (
                          <p className="mt-2 text-xs text-muted">
                            Expires {formatDateTime(link.expiresAt)}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs tabular-nums">
                        {link.clickCount}
                      </td>
                      <td className="px-4 py-4 text-xs text-muted">{formatDate(link.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Link
                            href={`/dashboard/links/${link.id}`}
                            className="inline-flex items-center justify-center rounded-lg border border-line-strong bg-panel px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            View
                          </Link>
                          {canUpdate ? (
                            <Button
                              variant="secondary"
                              className="px-2.5 py-1.5 text-xs"
                              disabled={busyLinkId === link.id}
                              onClick={() => handleToggle(link)}
                            >
                              {busyLinkId === link.id ? (
                                <SpinnerIcon className="h-3 w-3 animate-spin" />
                              ) : null}
                              {link.status === 'disabled' ? 'Enable' : 'Disable'}
                            </Button>
                          ) : null}
                          {canDelete ? (
                            <Button
                              variant="danger"
                              className="px-2.5 py-1.5 text-xs"
                              disabled={busyLinkId === link.id}
                              onClick={() => handleDelete(link)}
                            >
                              {busyLinkId === link.id ? (
                                <SpinnerIcon className="h-3 w-3 animate-spin" />
                              ) : null}
                              Delete
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/40 px-4 py-3 sm:px-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Page {cursorHistory.length + 1}
            {page?.meta.nextCursor ? '' : ' · last page'}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              disabled={cursorHistory.length === 0 || links.isFetching}
              onClick={handlePreviousPage}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              disabled={!page?.meta.nextCursor || links.isFetching}
              onClick={handleNextPage}
            >
              Next
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
