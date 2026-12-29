'use client';

import { PageHeader } from '@/components/dashboard/page-header';
import { Alert } from '@/components/ui/alert';
import { AbuseModerationQueue } from '@/features/abuse/abuse-moderation-queue';
import { useAccount } from '@/features/workspaces/queries';
import { ApiClientError } from '@/lib/api-client';

export default function AbuseAdminPage() {
  const account = useAccount();

  if (account.isPending) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">Abuse queue</h1>
        <div className="space-y-3">
          <div className="h-3 w-36 animate-pulse rounded bg-line" />
          <div className="h-10 w-64 max-w-full animate-pulse rounded-lg bg-line" />
        </div>
        <p className="motion-soft-in text-sm text-muted">Checking platform administrator access…</p>
      </div>
    );
  }

  if (account.error) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Trust and safety" title="Abuse queue" />
        <Alert tone="error">
          {account.error instanceof ApiClientError
            ? account.error.message
            : 'Your account could not be loaded. Refresh and try again.'}
        </Alert>
      </div>
    );
  }

  if (!account.data?.user.isPlatformAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Trust and safety"
          title="Abuse queue"
          description="Review public abuse reports and preserve moderation decisions."
        />
        <Alert tone="error">
          Platform administrator access is required. Ask an operator to add your verified account
          email to the platform administrator allowlist.
        </Alert>
      </div>
    );
  }

  return <AbuseModerationQueue />;
}
