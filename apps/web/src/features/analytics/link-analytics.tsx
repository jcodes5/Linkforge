'use client';

import type { AnalyticsRangeDays } from '@linkforge/contracts';
import { useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { ApiClientError } from '@/lib/api-client';
import { AnalyticsChart } from './analytics-chart';
import { useLinkAnalytics } from './queries';
import { AnalyticsRangeSelector } from './range-selector';

const numberFormat = new Intl.NumberFormat();

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'Link analytics could not be loaded. Try again.';
}

export function LinkAnalytics({ workspaceId, linkId }: { workspaceId: string; linkId: string }) {
  const [days, setDays] = useState<AnalyticsRangeDays>(30);
  const analytics = useLinkAnalytics(workspaceId, linkId, days);
  const series = analytics.data?.series ?? [];
  const chartKey = analytics.data
    ? `${analytics.data.totalClicks}-${series.length}-${series[0]?.date ?? ''}-${series[series.length - 1]?.date ?? ''}`
    : 'pending';

  return (
    <section
      data-reveal=""
      className="min-w-0 rounded-2xl border border-line bg-panel p-5 shadow-panel sm:p-6"
      aria-busy={analytics.isFetching}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
            Measurement
          </p>
          <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">Click analytics</h2>
          <p className="mt-1 text-sm text-muted">Daily clicks for this link, aggregated in UTC.</p>
        </div>
        <AnalyticsRangeSelector value={days} onChange={setDays} />
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
        <p
          key={chartKey}
          className="motion-pop font-mono text-4xl font-semibold tabular-nums tracking-[-0.05em]"
        >
          {analytics.isPending ? '…' : numberFormat.format(analytics.data?.totalClicks ?? 0)}
        </p>
        <p className="pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          clicks in the last {days} days
          {analytics.isFetching && !analytics.isPending ? ' · updating…' : ''}
        </p>
      </div>

      <div className="mt-5 rounded-xl border border-line bg-canvas/40 p-3 sm:p-4">
        {analytics.error ? (
          <Alert tone="error">{errorMessage(analytics.error)}</Alert>
        ) : analytics.isPending ? (
          <div className="h-56 animate-pulse rounded-lg bg-line/60" />
        ) : (
          <AnalyticsChart key={chartKey} series={series} />
        )}
      </div>
    </section>
  );
}
