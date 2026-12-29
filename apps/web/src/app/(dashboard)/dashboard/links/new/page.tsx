'use client';

import { createLinkSchema, hasWorkspacePermission } from '@linkforge/contracts';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { PageHeader } from '@/components/dashboard/page-header';
import { ActionLink } from '@/components/marketing/action-link';
import { SpinnerIcon } from '@/components/marketing/icons';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { fromDateTimeLocal } from '@/features/links/format';
import { useCreateLink } from '@/features/links/queries';
import { useActiveWorkspace } from '@/features/workspaces/queries';
import { ApiClientError } from '@/lib/api-client';
import { normalizeDestinationUrl } from '@/lib/quick-shorten';

type FieldErrors = Partial<
  Record<'destinationUrl' | 'title' | 'shortCode' | 'expiresAt' | 'maxClicks', string>
>;

function NewLinkLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="sr-only">Create a short link</h1>
      <div className="space-y-3">
        <div className="h-3 w-24 animate-pulse rounded bg-line" />
        <div className="h-10 w-64 animate-pulse rounded-lg bg-line" />
      </div>
      <div className="h-96 w-full animate-pulse rounded-2xl bg-line/70" />
    </div>
  );
}

function NewLinkPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledDestination = normalizeDestinationUrl(searchParams.get('destinationUrl') ?? '');
  const workspaceQuery = useActiveWorkspace();
  const workspace = workspaceQuery.workspace;
  const createMutation = useCreateLink(workspace?.id);
  const [destinationUrl, setDestinationUrl] = useState(prefilledDestination ?? '');
  const [title, setTitle] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [maxClicks, setMaxClicks] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const canCreate = workspace ? hasWorkspacePermission(workspace.role, 'links:create') : false;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = createLinkSchema.safeParse({
      destinationUrl,
      title: title.trim() ? title.trim() : null,
      shortCode: shortCode.trim() || undefined,
      expiresAt: fromDateTimeLocal(expiresAt),
      maxClicks: maxClicks.trim() ? Number(maxClicks) : null,
    });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        destinationUrl: errors.destinationUrl?.[0],
        title: errors.title?.[0],
        shortCode: errors.shortCode?.[0],
        expiresAt: errors.expiresAt?.[0],
        maxClicks: errors.maxClicks?.[0],
      });
      return;
    }

    setFieldErrors({});
    createMutation.mutate(parsed.data, {
      onSuccess: (link) => {
        router.push(`/dashboard/links/${link.id}?created=1`);
      },
      onError: (error) => {
        if (error instanceof ApiClientError) {
          if (error.code === 'SHORT_CODE_TAKEN') {
            setFieldErrors({ shortCode: 'That alias is already in use.' });
          } else if (error.code === 'SHORT_CODE_RESERVED') {
            setFieldErrors({ shortCode: 'That alias is reserved. Choose another one.' });
          }

          setFormError(error.message);
          return;
        }

        setFormError('The link could not be created. Try again.');
      },
    });
  }

  if (workspaceQuery.isPending) {
    return <NewLinkLoading />;
  }

  if (workspaceQuery.error || !workspace) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/dashboard/links"
          className="inline-flex rounded-md text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          ← Back to links
        </Link>
        <PageHeader eyebrow="New link" title="Create a short link" />
        <Alert tone="error">
          {workspaceQuery.error instanceof ApiClientError
            ? workspaceQuery.error.message
            : 'Your workspace could not be loaded.'}
        </Alert>
      </div>
    );
  }

  if (!canCreate) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/dashboard/links"
          className="inline-flex rounded-md text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          ← Back to links
        </Link>
        <PageHeader
          eyebrow="New link"
          title="Create a short link"
          description="Add a destination, then optionally customise the alias, expiry and click limit."
        />
        <Alert tone="info">
          Your role does not allow creating links in this workspace. Ask an owner, admin or editor
          to create one.
        </Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/dashboard/links"
          className="inline-flex rounded-md text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          ← Back to links
        </Link>
        <div className="mt-5">
          <PageHeader
            eyebrow="New link"
            title="Create a short link"
            description="Add a destination, then optionally customise the alias, expiry and click limit."
          />
        </div>
      </div>

      {prefilledDestination ? (
        <Alert tone="info">
          We brought your link over from the home page. Check it looks right, then create your short
          link.
        </Alert>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="motion-soft-in space-y-6 rounded-2xl border border-line-strong bg-panel p-5 shadow-panel sm:p-7"
      >
        {formError ? <Alert tone="error">{formError}</Alert> : null}

        <div className="space-y-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
            Destination
          </p>

          <Field
            label="Destination URL"
            htmlFor="destinationUrl"
            error={fieldErrors.destinationUrl}
          >
            <Input
              id="destinationUrl"
              type="url"
              inputMode="url"
              placeholder="https://example.com/page"
              value={destinationUrl}
              onChange={(event) => setDestinationUrl(event.target.value)}
              autoFocus
              required
              aria-invalid={Boolean(fieldErrors.destinationUrl)}
            />
          </Field>

          <Field
            label="Title"
            htmlFor="title"
            hint="Optional. Helps you identify the link in your workspace."
            error={fieldErrors.title}
          >
            <Input
              id="title"
              placeholder="Launch announcement"
              value={title}
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
              aria-invalid={Boolean(fieldErrors.title)}
            />
          </Field>
        </div>

        <div className="space-y-5 border-t border-line pt-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
            Optional controls
          </p>

          <Field
            label="Custom alias"
            htmlFor="shortCode"
            hint="Optional. Leave blank to generate a seven-character alias."
            error={fieldErrors.shortCode}
          >
            <Input
              id="shortCode"
              placeholder="summer-launch"
              value={shortCode}
              pattern="[A-Za-z0-9_-]{3,64}"
              onChange={(event) => setShortCode(event.target.value)}
              aria-invalid={Boolean(fieldErrors.shortCode)}
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              label="Expiry"
              htmlFor="expiresAt"
              hint="Optional. The link stops resolving after this time."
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
              hint="Optional. Leave blank for unlimited."
              error={fieldErrors.maxClicks}
            >
              <Input
                id="maxClicks"
                type="number"
                min={1}
                step={1}
                placeholder="Unlimited"
                value={maxClicks}
                onChange={(event) => setMaxClicks(event.target.value)}
                aria-invalid={Boolean(fieldErrors.maxClicks)}
              />
            </Field>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-5">
          <ActionLink href="/dashboard/links" variant="secondary">
            Cancel
          </ActionLink>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
            {createMutation.isPending ? 'Creating…' : 'Create link'}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function NewLinkPage() {
  return (
    <Suspense fallback={<NewLinkLoading />}>
      <NewLinkPageContent />
    </Suspense>
  );
}
