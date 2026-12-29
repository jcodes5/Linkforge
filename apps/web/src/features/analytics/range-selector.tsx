'use client';

import { ANALYTICS_RANGE_DAYS, type AnalyticsRangeDays } from '@linkforge/contracts';
import { cn } from '@/lib/cn';

export function AnalyticsRangeSelector({
  value,
  onChange,
  disabled = false,
}: {
  value: AnalyticsRangeDays;
  onChange: (days: AnalyticsRangeDays) => void;
  disabled?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="Analytics date range"
      className="inline-flex rounded-lg border border-line-strong bg-canvas p-1"
    >
      {ANALYTICS_RANGE_DAYS.map((days) => (
        <button
          key={days}
          type="button"
          aria-pressed={value === days}
          disabled={disabled}
          onClick={() => onChange(days)}
          className={cn(
            'rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums transition-[color,background-color,scale] duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-not-allowed disabled:active:scale-100',
            value === days ? 'bg-ink text-canvas' : 'text-muted hover:text-ink',
          )}
        >
          {days}d
        </button>
      ))}
    </div>
  );
}
