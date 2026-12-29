'use client';

import type { AnalyticsRangeDays } from '@linkforge/contracts';
import Link from 'next/link';
import { useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { ApiClientError } from '@/lib/api-client';
import { staggerDelay } from '@/lib/motion';
import { AnalyticsChart } from './analytics-chart';
import { useWorkspaceAnalytics } from './queries';
import { AnalyticsRangeSelector } from './range-selector';

const numberFormat = new Intl.NumberFormat();

function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : 'Analytics could not be loaded. Try again.';
}

export function WorkspaceAnalytics({ workspaceId }: { workspaceId: string | undefined }) {
  const [days, setDays] = useState<AnalyticsRangeDays>(30);
  const analytics = useWorkspaceAnalytics(workspaceId, days);
  const data = analytics.data;
  const series = data?.series ?? [];
  const chartKey = data
    ? `${data.totalClicks}-${series.length}-${series[0]?.date ?? ''}-${series[series.length - 1]?.date ?? ''}`
    : 'pending';

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
      <article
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
            <p className="mt-1 text-sm text-muted">
              Daily clicks across your workspace, aggregated in UTC.
            </p>
          </div>
          <AnalyticsRangeSelector value={days} onChange={setDays} disabled={!workspaceId} />
        </div>

        <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
          <p
            key={chartKey}
            className="motion-pop font-mono text-4xl font-semibold tabular-nums tracking-[-0.05em]"
          >
            {analytics.isPending ? '…' : numberFormat.format(data?.totalClicks ?? 0)}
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
      </article>

      <article
        data-reveal=""
        style={staggerDelay(1, 80)}
        className="min-w-0 rounded-2xl border border-line bg-panel p-5 shadow-panel sm:p-6"
      >
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">Ranking</p>
          <h2 className="mt-1 text-base font-semibold tracking-[-0.015em]">Top links</h2>
          <p className="mt-1 text-sm text-muted">
            The five links with the most clicks in this range.
          </p>
        </div>

        {analytics.error ? (
          <p className="mt-6 text-sm text-muted">Top links are unavailable.</p>
        ) : analytics.isPending ? (
          <div className="mt-6 space-y-3">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="h-11 animate-pulse rounded-lg bg-line/60" />
            ))}
          </div>
        ) : data && data.topLinks.length > 0 ? (
          <ol key={chartKey} className="mt-5 divide-y divide-line">
            {data.topLinks.map((link, index) => (
              <li
                key={link.linkId}
                data-reveal=""
                style={staggerDelay(index, 45)}
                className="flex items-center gap-3 py-3"
              >
                <span className="w-5 font-mono text-[11px] tabular-nums text-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/dashboard/links/${link.linkId}`}
                    className="block truncate text-sm font-medium transition-colors hover:text-accent"
                  >
                    {link.title ?? link.shortCode}
                  </Link>
                  <p className="mt-0.5 truncate font-mono text-xs text-muted">/{link.shortCode}</p>
                </div>
                <p className="font-mono text-sm font-semibold tabular-nums">
                  {numberFormat.format(link.clicks)}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <div className="motion-pop mt-8 rounded-xl border border-dashed border-line-strong bg-canvas/40 px-4 py-8 text-center">
            <p className="text-sm font-medium">No clicks yet</p>
            <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-muted">
              Share a short link to start collecting daily click analytics.
            </p>
          </div>
        )}
      </article>
    </section>
  );
}
