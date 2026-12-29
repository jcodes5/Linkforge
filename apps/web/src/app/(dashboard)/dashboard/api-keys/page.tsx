'use client';

import {
  API_KEY_SCOPES,
  createApiKeySchema,
  hasWorkspacePermission,
  type ApiKey,
  type ApiKeyCreated,
  type ApiKeyScope,
  type ApiKeyStatus,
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
import {
  useCreateWorkspaceApiKey,
  useRevokeWorkspaceApiKey,
  useWorkspaceApiKeys,
} from '@/features/api-keys/queries';
import { formatDateTime } from '@/features/links/format';
import { useActiveWorkspace } from '@/features/workspaces/queries';
import { API_BASE_URL, ApiClientError } from '@/lib/api-client';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/cn';
import { staggerDelay } from '@/lib/motion';

type ExpiryOption = '30' | '90' | '365' | 'never';

const SCOPE_OPTIONS: Record<ApiKeyScope, { label: string; description: string }> = {
  'links:read': {
    label: 'Read links',
    description: 'List and view links and their settings.',
  },
  'links:create': {
    label: 'Create links',
    description: 'Create new short links in this workspace.',
  },
  'links:update': {
    label: 'Update links',
    description: 'Edit destinations, titles, state and other link settings.',
  },
  'links:delete': {
    label: 'Delete links',
    description: 'Soft-delete links in this workspace.',
  },
  'analytics:read': {
    label: 'Read analytics',
    description: 'View workspace and link click analytics.',
  },
};

const EXPIRY_OPTIONS: { value: ExpiryOption; label: string }[] = [
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: '1 year' },
  { value: 'never', label: 'No expiry' },
];

const STATUS_LABELS: Record<ApiKeyStatus, string> = {
  active: 'Active',
  expired: 'Expired',
  revoked: 'Revoked',
};

function expiryToIso(option: ExpiryOption): string | null {
  if (option === 'never') {
    return null;
  }

  return new Date(Date.now() + Number(option) * 24 * 60 * 60 * 1000).toISOString();
}

function statusTone(status: ApiKeyStatus): 'success' | 'warning' | 'neutral' {
  if (status === 'active') {
    return 'success';
  }

  if (status === 'expired') {
    return 'warning';
  }

  return 'neutral';
}

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'The request could not be completed. Refresh and try again.';
}

export default function ApiKeysPage() {
  const workspaceQuery = useActiveWorkspace();
  const workspace = workspaceQuery.workspace;
  const canManage = workspace ? hasWorkspacePermission(workspace.role, 'api-keys:manage') : false;
  const apiKeysQuery = useWorkspaceApiKeys(workspace?.id, canManage);
  const createApiKey = useCreateWorkspaceApiKey(workspace?.id);
  const revokeApiKey = useRevokeWorkspaceApiKey(workspace?.id);

  const [name, setName] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<ApiKeyScope[]>(['links:read']);
  const [expiry, setExpiry] = useState<ExpiryOption>('90');
  const [createError, setCreateError] = useState<string | null>(null);
  const [createdKey, setCreatedKey] = useState<ApiKeyCreated | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyKeyId, setBusyKeyId] = useState<string | null>(null);

  useEffect(() => {
    setName('');
    setSelectedScopes(['links:read']);
    setExpiry('90');
    setCreateError(null);
    setCreatedKey(null);
    setCopiedKey(false);
    setActionError(null);
    setBusyKeyId(null);
  }, [workspace?.id]);

  const apiKeys = apiKeysQuery.data ?? [];

  function toggleScope(scope: ApiKeyScope) {
    setSelectedScopes((current) =>
      current.includes(scope)
        ? current.filter((item) => item !== scope)
        : API_KEY_SCOPES.filter((item) => item === scope || current.includes(item)),
    );
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);
    setActionError(null);

    const parsed = createApiKeySchema.safeParse({
      name,
      scopes: selectedScopes,
      expiresAt: expiryToIso(expiry),
    });

    if (!parsed.success) {
      setCreateError(parsed.error.issues[0]?.message ?? 'Check the API key details and try again.');
      return;
    }

    createApiKey.mutate(parsed.data, {
      onSuccess: (created) => {
        setCreatedKey(created);
        setCopiedKey(false);
        setName('');
        setSelectedScopes(['links:read']);
        setExpiry('90');
      },
      onError: (error) => {
        setCreateError(errorMessage(error));
      },
    });
  }

  async function handleCopyKey(created: ApiKeyCreated) {
    try {
      await copyText(created.key);
      setCopiedKey(true);
      setActionError(null);
      window.setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      setActionError('Could not copy the API key. Select and copy it manually.');
    }
  }

  function handleRevoke(apiKey: ApiKey) {
    const confirmed = window.confirm(
      `Revoke the API key "${apiKey.name}"? Requests using this key will fail immediately.`,
    );

    if (!confirmed) {
      return;
    }

    setActionError(null);
    setBusyKeyId(apiKey.id);
    revokeApiKey.mutate(apiKey.id, {
      onError: (error) => setActionError(errorMessage(error)),
      onSettled: () => setBusyKeyId(null),
    });
  }

  if (workspaceQuery.isPending) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">API keys</h1>
        <div className="space-y-3">
          <div className="h-3 w-24 animate-pulse rounded bg-line" />
          <div className="h-10 w-56 animate-pulse rounded-lg bg-line" />
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-line/70" />
        <div className="h-56 animate-pulse rounded-2xl bg-line/60" />
      </div>
    );
  }

  if (workspaceQuery.error || !workspace) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Developers"
          title="API keys"
          description="Create scoped keys to call the workspace links and analytics APIs from scripts and integrations."
        />
        <Alert tone="error">{errorMessage(workspaceQuery.error)}</Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Developers"
        title="API keys"
        description={`Create scoped keys to call the ${workspace.name} links and analytics APIs from scripts and integrations. Keys are bound to this workspace and only allow the scopes you select.`}
      />

      {!canManage ? (
        <Alert tone="info">
          Only workspace owners and admins can manage API keys. Your current role is{' '}
          {workspace.role}.
        </Alert>
      ) : (
        <>
          {actionError ? <Alert tone="error">{actionError}</Alert> : null}

          <section className="rounded-2xl border border-line bg-panel p-5 shadow-panel sm:p-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                Provisioning
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">
                Create an API key
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                The secret is shown once at creation. Store it in your secret manager, never in
                source control, and grant only the scopes the integration needs.
              </p>
            </div>

            <form className="mt-5 space-y-5" onSubmit={handleCreate}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_190px] md:items-start">
                <Field
                  label="API key name"
                  htmlFor="api-key-name"
                  hint="Used only to identify this key in the dashboard."
                >
                  <Input
                    id="api-key-name"
                    name="name"
                    autoComplete="off"
                    placeholder="CI deployment script"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </Field>

                <Field
                  label="Expiration"
                  htmlFor="api-key-expiry"
                  hint="Expired keys are rejected automatically."
                >
                  <Select
                    id="api-key-expiry"
                    name="expiry"
                    value={expiry}
                    onChange={(event) => setExpiry(event.target.value as ExpiryOption)}
                  >
                    {EXPIRY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <fieldset>
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Scopes
                </legend>
                <p className="mt-1.5 text-xs leading-5 text-muted">
                  Selected scopes control which actions requests made with this key can perform.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {API_KEY_SCOPES.map((scope) => {
                    const option = SCOPE_OPTIONS[scope];
                    const checked = selectedScopes.includes(scope);

                    return (
                      <label
                        key={scope}
                        className={cn(
                          'flex cursor-pointer gap-3 rounded-xl border p-3.5 transition-[border-color,background-color] duration-150 ease-out',
                          checked
                            ? 'border-accent/45 bg-accent-soft/60'
                            : 'border-line bg-canvas/40 hover:border-line-strong',
                        )}
                      >
                        <input
                          type="checkbox"
                          name="scopes"
                          value={scope}
                          checked={checked}
                          onChange={() => toggleScope(scope)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-line-strong accent-accent"
                        />
                        <span>
                          <span className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium text-ink">
                            {option.label}
                            <code className="font-mono text-[11px] font-normal text-muted">
                              {scope}
                            </code>
                          </span>
                          <span className="mt-0.5 block text-xs leading-5 text-muted">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {createError ? <Alert tone="error">{createError}</Alert> : null}

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={createApiKey.isPending}>
                  {createApiKey.isPending ? (
                    <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  {createApiKey.isPending ? 'Creating...' : 'Create API key'}
                </Button>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  {selectedScopes.length} scope{selectedScopes.length === 1 ? '' : 's'} selected
                </p>
              </div>
            </form>

            {createdKey ? (
              <div className="motion-pop mt-5 rounded-xl border border-contrast bg-contrast p-4 text-on-contrast sm:p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-on-contrast/50">
                  One-time secret
                </p>
                <p className="mt-1 text-sm font-semibold text-on-contrast">
                  API key created: {createdKey.apiKey.name}
                </p>
                <p className="mt-1 text-xs leading-5 text-on-contrast/65">
                  Copy this key now. For security, it will not be shown again after you leave or
                  refresh this page.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <code className="min-w-0 flex-1 break-all rounded-lg border border-on-contrast/15 bg-on-contrast/[0.06] px-3 py-2 font-mono text-xs text-on-contrast">
                    {createdKey.key}
                  </code>
                  <Button
                    variant="secondary"
                    className="px-3 py-1.5 text-xs"
                    onClick={() => handleCopyKey(createdKey)}
                  >
                    <span
                      key={copiedKey ? 'copied' : 'idle'}
                      className={
                        copiedKey
                          ? 'badge-pop inline-flex items-center gap-1.5'
                          : 'inline-flex items-center gap-1.5'
                      }
                    >
                      {copiedKey ? <CheckIcon className="h-3.5 w-3.5" /> : null}
                      {copiedKey ? 'Copied' : 'Copy key'}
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
                Credentials
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">
                Workspace API keys
              </h2>
              <p className="mt-1 text-sm text-muted">
                {apiKeys.length} key{apiKeys.length === 1 ? '' : 's'} for {workspace.name}
              </p>
            </div>

            {apiKeysQuery.isPending ? (
              <div className="space-y-3 p-4 sm:p-5">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="h-14 animate-pulse rounded-xl bg-line/60" />
                ))}
              </div>
            ) : apiKeysQuery.error ? (
              <div className="p-4 sm:p-5">
                <Alert tone="error">{errorMessage(apiKeysQuery.error)}</Alert>
              </div>
            ) : apiKeys.length === 0 ? (
              <p className="motion-soft-in px-6 py-10 text-center text-sm text-muted">
                No API keys have been created for this workspace.
              </p>
            ) : (
              <>
                <ul className="divide-y divide-line xl:hidden">
                  {apiKeys.map((apiKey, index) => {
                    const busy = busyKeyId === apiKey.id;

                    return (
                      <li
                        key={apiKey.id}
                        data-reveal=""
                        style={staggerDelay(index, 40)}
                        className="space-y-4 p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-medium text-ink">{apiKey.name}</p>
                            <code className="mt-1 block font-mono text-xs text-muted">
                              {apiKey.keyPrefix}...
                            </code>
                            <p className="mt-1 text-xs leading-5 text-muted">
                              Created {formatDateTime(apiKey.createdAt)}
                              {apiKey.createdBy ? ` by ${apiKey.createdBy.name}` : ''}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge tone={statusTone(apiKey.status)}>
                              {STATUS_LABELS[apiKey.status]}
                            </Badge>
                            {apiKey.status === 'revoked' && apiKey.revokedAt ? (
                              <p className="text-xs text-muted">
                                {formatDateTime(apiKey.revokedAt)}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {apiKey.scopes.map((scope) => (
                            <Badge key={scope} tone="neutral">
                              {scope}
                            </Badge>
                          ))}
                        </div>

                        <dl className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-canvas/50 p-3 text-xs sm:grid-cols-2">
                          <div className="flex items-center justify-between gap-3 sm:block">
                            <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                              Last used
                            </dt>
                            <dd className="mt-0.5 text-ink">
                              {apiKey.lastUsedAt ? formatDateTime(apiKey.lastUsedAt) : 'Never'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-3 sm:block">
                            <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                              Expires
                            </dt>
                            <dd className="mt-0.5 text-ink">
                              {apiKey.expiresAt ? formatDateTime(apiKey.expiresAt) : 'No expiry'}
                            </dd>
                          </div>
                        </dl>

                        <div>
                          {apiKey.status === 'active' ? (
                            <Button
                              variant="danger"
                              className="px-3 py-1.5 text-xs"
                              disabled={busy}
                              onClick={() => handleRevoke(apiKey)}
                            >
                              {busy ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
                              {busy ? 'Revoking...' : 'Revoke'}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted">No actions</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="hidden overflow-x-auto xl:block">
                  <table className="w-full min-w-[880px] text-left text-sm">
                    <thead className="border-b border-line bg-canvas/60 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      <tr>
                        <th scope="col" className="px-5 py-3 font-medium">
                          Key
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Scopes
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Status
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Last used
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Expires
                        </th>
                        <th scope="col" className="px-5 py-3 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {apiKeys.map((apiKey) => {
                        const busy = busyKeyId === apiKey.id;

                        return (
                          <tr
                            key={apiKey.id}
                            className="align-top transition-colors hover:bg-canvas/40"
                          >
                            <td className="px-5 py-4">
                              <p className="font-medium text-ink">{apiKey.name}</p>
                              <code className="mt-1 block font-mono text-xs text-muted">
                                {apiKey.keyPrefix}...
                              </code>
                              <p className="mt-1 text-xs leading-5 text-muted">
                                Created {formatDateTime(apiKey.createdAt)}
                                {apiKey.createdBy ? ` by ${apiKey.createdBy.name}` : ''}
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex max-w-56 flex-wrap gap-1.5">
                                {apiKey.scopes.map((scope) => (
                                  <Badge key={scope} tone="neutral">
                                    {scope}
                                  </Badge>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <Badge tone={statusTone(apiKey.status)}>
                                {STATUS_LABELS[apiKey.status]}
                              </Badge>
                              {apiKey.status === 'revoked' && apiKey.revokedAt ? (
                                <p className="mt-1 text-xs text-muted">
                                  {formatDateTime(apiKey.revokedAt)}
                                </p>
                              ) : null}
                            </td>
                            <td className="px-4 py-4 text-xs text-muted">
                              {apiKey.lastUsedAt ? formatDateTime(apiKey.lastUsedAt) : 'Never'}
                            </td>
                            <td className="px-4 py-4 text-xs text-muted">
                              {apiKey.expiresAt ? formatDateTime(apiKey.expiresAt) : 'No expiry'}
                            </td>
                            <td className="px-5 py-4 text-right">
                              {apiKey.status === 'active' ? (
                                <Button
                                  variant="danger"
                                  className="px-3 py-1.5 text-xs"
                                  disabled={busy}
                                  onClick={() => handleRevoke(apiKey)}
                                >
                                  {busy ? (
                                    <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />
                                  ) : null}
                                  {busy ? 'Revoking...' : 'Revoke'}
                                </Button>
                              ) : (
                                <span className="text-xs text-muted">No actions</span>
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
            className="rounded-2xl border border-line bg-panel p-5 shadow-panel sm:p-6"
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                Reference
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">Quick start</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Send the key as a Bearer token to the links or analytics endpoints for this
                workspace. Requests with a key from another workspace or without the required scope
                are rejected.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-muted sm:grid-cols-2">
              <p className="rounded-lg border border-line bg-canvas/50 px-3 py-2">
                API base URL:{' '}
                <code className="break-all font-mono text-ink">{API_BASE_URL}/v1</code>
              </p>
              <p className="rounded-lg border border-line bg-canvas/50 px-3 py-2">
                Workspace ID: <code className="break-all font-mono text-ink">{workspace.id}</code>
              </p>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-contrast bg-contrast">
              <div className="flex items-center justify-between gap-3 border-b border-on-contrast/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-on-contrast/45">
                <span>Example request</span>
                <span>curl</span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-on-contrast/85">
                {`curl -H "Authorization: Bearer $LINKFORGE_API_KEY" \\
  "${API_BASE_URL}/v1/workspaces/${workspace.id}/links"`}
              </pre>
            </div>

            <ul className="mt-4 space-y-2 text-sm leading-6 text-muted">
              <li>API keys can call workspace links and analytics endpoints only.</li>
              <li>
                Managing links requires the matching create, update or delete scope; reads require
                the matching read scope.
              </li>
              <li>
                Revocation takes effect immediately. Dashboard-only actions such as members, billing
                settings, audit logs and API key management still require a signed-in session.
              </li>
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
