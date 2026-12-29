'use client';

import {
  hasWorkspacePermission,
  updateLinkSchema,
  type LinkStatusContract,
  type LinkSummary,
} from '@linkforge/contracts';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { PageHeader } from '@/components/dashboard/page-header';
import { SpinnerIcon } from '@/components/marketing/icons';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { LinkAnalytics } from '@/features/analytics/link-analytics';
import { CopyLinkButton } from '@/features/links/copy-link-button';
import {
  destinationHost,
  formatDateTime,
  fromDateTimeLocal,
  toDateTimeLocal,
} from '@/features/links/format';
import { LinkStatusBadge } from '@/features/links/link-status-badge';
import { useDeleteLink, useLink, useUpdateLink } from '@/features/links/queries';
import { useActiveWorkspace } from '@/features/workspaces/queries';
import { ApiClientError } from '@/lib/api-client';
import { staggerDelay } from '@/lib/motion';

type FieldErrors = Partial<Record<'destinationUrl' | 'title' | 'expiresAt' | 'maxClicks', string>>;

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'The request could not be completed. Try again.';
}

function LinkDetail({ link }: { link: LinkSummary }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const workspaceQuery = useActiveWorkspace();
  const workspace = workspaceQuery.workspace;
  const updateMutation = useUpdateLink(workspace?.id);
  const deleteMutation = useDeleteLink(workspace?.id);
  const [destinationUrl, setDestinationUrl] = useState(link.destinationUrl);
  const [title, setTitle] = useState(link.title ?? '');
  const [status, setStatus] = useState<LinkStatusContract>(link.status);
  const [expiresAt, setExpiresAt] = useState(toDateTimeLocal(link.expiresAt));
  const [maxClicks, setMaxClicks] = useState(link.maxClicks?.toString() ?? '');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [showCreated, setShowCreated] = useState(searchParams.get('created') === '1');

  const canUpdate = workspace ? hasWorkspacePermission(workspace.role, 'links:update') : false;
  const canDelete = workspace ? hasWorkspacePermission(workspace.role, 'links:delete') : false;

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaved(false);

    const parsed = updateLinkSchema.safeParse({
      destinationUrl,
      title: title.trim() ? title.trim() : null,
      status,
      expiresAt: fromDateTimeLocal(expiresAt),
      maxClicks: maxClicks.trim() ? Number(maxClicks) : null,
    });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        destinationUrl: errors.destinationUrl?.[0],
        title: errors.title?.[0],
        expiresAt: errors.expiresAt?.[0],
        maxClicks: errors.maxClicks?.[0],
      });
      return;
    }

    setFieldErrors({});
    updateMutation.mutate(
      { linkId: link.id, input: parsed.data },
      {
        onSuccess: () => setSaved(true),
        onError: (error) => setFormError(errorMessage(error)),
      },
    );
  }

  function handleDelete() {
    const confirmed = window.confirm(
      `Delete ${link.shortUrl}? Analytics remain stored, but the short code can be reused.`,
    );

    if (!confirmed) {
      return;
    }

    deleteMutation.mutate(link.id, {
      onSuccess: () => {
        router.push('/dashboard/links');
      },
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/links"
          className="inline-flex rounded-md text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          ← Back to links
        </Link>
        <div className="mt-5">
          <PageHeader
            eyebrow="Link details"
            title={link.title ?? link.shortCode}
            description={
              <span className="break-all font-mono text-xs text-muted sm:text-sm">
                {link.shortUrl}
              </span>
            }
            actions={
              <>
                <LinkStatusBadge link={link} />
                <CopyLinkButton value={link.shortUrl} label="Copy short URL" />
              </>
            }
          />
        </div>
      </div>

      {showCreated ? (
        <Alert tone="success" className="flex flex-wrap items-center justify-between gap-3">
          <span>Short link created. Copy it now or keep customising it below.</span>
          <button
            type="button"
            className="rounded text-xs font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-success"
            onClick={() => setShowCreated(false)}
          >
            Dismiss
          </button>
        </Alert>
      ) : null}

      <LinkAnalytics workspaceId={link.workspaceId} linkId={link.id} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section
          data-reveal=""
          className="min-w-0 space-y-5 rounded-2xl border border-line-strong bg-panel p-5 shadow-panel sm:p-6"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              Configuration
            </p>
            <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">Edit link</h2>
            <p className="mt-1 text-sm text-muted">
              Changes apply immediately to future redirects.
            </p>
          </div>

          {!canUpdate ? (
            <Alert tone="info">
              Your role can view this link but cannot edit it. Ask an owner, admin or editor for
              changes.
            </Alert>
          ) : null}

          {saved ? <Alert tone="success">Link updated.</Alert> : null}
          {formError ? <Alert tone="error">{formError}</Alert> : null}
          {deleteMutation.error ? (
            <Alert tone="error">{errorMessage(deleteMutation.error)}</Alert>
          ) : null}

          <form onSubmit={handleSave} noValidate className="space-y-5">
            <fieldset disabled={!canUpdate || updateMutation.isPending} className="space-y-5">
              <Field
                label="Destination URL"
                htmlFor="destinationUrl"
                error={fieldErrors.destinationUrl}
              >
                <Input
                  id="destinationUrl"
                  type="url"
                  inputMode="url"
                  value={destinationUrl}
                  onChange={(event) => setDestinationUrl(event.target.value)}
                  required
                  aria-invalid={Boolean(fieldErrors.destinationUrl)}
                />
              </Field>

              <Field label="Title" htmlFor="title" error={fieldErrors.title}>
                <Input
                  id="title"
                  value={title}
                  maxLength={200}
                  placeholder="Untitled link"
                  onChange={(event) => setTitle(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.title)}
                />
              </Field>

              <Field
                label="Status"
                htmlFor="status"
                hint="Paused and disabled links do not resolve."
              >
                <Select
                  id="status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as LinkStatusContract)}
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="disabled">Disabled</option>
                </Select>
              </Field>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field
                  label="Expiry"
                  htmlFor="expiresAt"
                  hint="Leave blank for no expiry."
                  error={fieldErrors.expiresAt}
                >
                  <Input
                    id="expiresAt"
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(event) => setExpiresAt(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.expiresAt)}
                  />
                </Field>

                <Field
                  label="Maximum clicks"
                  htmlFor="maxClicks"
                  hint="Leave blank for unlimited."
                  error={fieldErrors.maxClicks}
                >
                  <Input
                    id="maxClicks"
                    type="number"
                    min={link.clickCount || 1}
                    step={1}
                    value={maxClicks}
                    placeholder="Unlimited"
                    onChange={(event) => setMaxClicks(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.maxClicks)}
                  />
                </Field>
              </div>
            </fieldset>

            {canUpdate ? (
              <div className="flex justify-end border-t border-line pt-5">
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? (
                    <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  {updateMutation.isPending ? 'Saving…' : 'Save changes'}
                </Button>
              </div>
            ) : null}
          </form>
        </section>

        <aside className="min-w-0 space-y-5">
          <section
            data-reveal=""
            style={staggerDelay(1, 80)}
            className="rounded-2xl border border-line bg-panel p-5 shadow-panel"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">Record</p>
            <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">Link facts</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted">Clicks</dt>
                <dd className="font-mono font-medium tabular-nums">
                  {link.clickCount}
                  {link.maxClicks ? ` / ${link.maxClicks}` : ''}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted">Domain</dt>
                <dd className="break-all text-right font-mono text-xs font-medium">
                  {link.domain.hostname}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="shrink-0 text-muted">Destination</dt>
                <dd className="min-w-0 max-w-[65%] truncate text-right font-medium">
                  <a
                    href={link.destinationUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-accent hover:underline"
                    title={link.destinationUrl}
                  >
                    {destinationHost(link.destinationUrl)}
                  </a>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted">Expires</dt>
                <dd className="text-right font-medium">
                  {link.expiresAt ? formatDateTime(link.expiresAt) : 'Never'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted">Created</dt>
                <dd className="text-right font-medium">{formatDateTime(link.createdAt)}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted">Updated</dt>
                <dd className="text-right font-medium">{formatDateTime(link.updatedAt)}</dd>
              </div>
            </dl>
          </section>

          {canDelete ? (
            <section
              data-reveal=""
              style={staggerDelay(2, 80)}
              className="rounded-2xl border border-danger/25 bg-danger/[0.04] p-5"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-danger">
                Irreversible
              </p>
              <h2 className="mt-1 text-base font-semibold text-danger">Danger zone</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Deleting a link hides it from your workspace and makes its short code available
                again.
              </p>
              <Button
                variant="danger"
                className="mt-4"
                disabled={deleteMutation.isPending}
                onClick={handleDelete}
              >
                {deleteMutation.isPending ? (
                  <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                {deleteMutation.isPending ? 'Deleting…' : 'Delete link'}
              </Button>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function LinkDetailState() {
  const params = useParams<{ linkId: string }>();
  const workspaceQuery = useActiveWorkspace();
  const linkQuery = useLink(workspaceQuery.workspace?.id, params.linkId);

  if (workspaceQuery.isPending || linkQuery.isPending) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">Link details</h1>
        <div className="space-y-3">
          <div className="h-3 w-24 animate-pulse rounded bg-line" />
          <div className="h-10 w-72 max-w-full animate-pulse rounded-lg bg-line" />
        </div>
        <div className="h-72 w-full animate-pulse rounded-2xl bg-line/60" />
        <div className="h-96 w-full animate-pulse rounded-2xl bg-line/50" />
      </div>
    );
  }

  if (workspaceQuery.error || linkQuery.error) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Link details"
          title="Link details"
          description="Review and edit this short link."
        />
        <Alert tone="error">{errorMessage(workspaceQuery.error ?? linkQuery.error)}</Alert>
      </div>
    );
  }

  if (!linkQuery.data) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Link details"
          title="Link not found"
          description="This link may have been deleted or belongs to another workspace."
        />
        <Alert tone="error">This link could not be found in your workspace.</Alert>
        <Link
          href="/dashboard/links"
          className="inline-flex rounded-md text-sm font-semibold text-accent transition-colors hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          ← Back to links
        </Link>
      </div>
    );
  }

  return <LinkDetail key={linkQuery.data.id} link={linkQuery.data} />;
}

export default function LinkDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <h1 className="sr-only">Link details</h1>
          <div className="h-96 w-full animate-pulse rounded-2xl bg-line/70" />
        </div>
      }
    >
      <LinkDetailState />
    </Suspense>
  );
}
