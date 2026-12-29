import { CheckIcon, ClockIcon, GlobeIcon, UsersIcon } from '@/components/marketing/icons';
import { chartDotDelay, motionIndex } from '@/lib/motion';

const BARS = [42, 56, 38, 70, 62, 86, 74];

function PreviewCaption({ children }: { children: string }) {
  return (
    <figcaption className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
      {children}
    </figcaption>
  );
}

export function HeroProductPreview() {
  return (
    <figure className="motion-pop relative min-w-0">
      <div
        aria-hidden="true"
        className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-accent/10 blur-2xl"
      />
      <div className="motion-card rounded-2xl border border-line-strong bg-panel p-2 shadow-card">
        <div className="overflow-hidden rounded-xl border border-line bg-canvas/70">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="live-dot h-2 w-2 shrink-0 rounded-full bg-success"
              />
              <span className="truncate font-mono text-[10px] text-muted sm:text-[11px]">
                go.linkforge-shortner.website/r/forge7x
              </span>
            </div>
            <span className="shrink-0 rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
              Live
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="min-w-0 border-b border-line p-5 md:border-b-0 md:border-r">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Long link
              </p>
              <p className="mt-2 truncate font-mono text-[11px] text-ink">
                https://docs.example.com/launch/quarterly-report?ref=campaign
              </p>

              <div className="my-4 flex items-center gap-2 text-accent">
                <span aria-hidden="true" className="h-px flex-1 bg-line" />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em]">
                  shortened to
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-line" />
              </div>

              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Short link
              </p>
              <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-accent/25 bg-accent-soft px-3 py-2.5">
                <span className="truncate font-mono text-[11px] font-medium text-ink">
                  go.linkforge-shortner.website/r/forge7x
                </span>
                <span className="shrink-0 rounded bg-accent px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-on-accent">
                  Copy
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-line bg-panel p-3">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    Status
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-1.5 font-medium text-ink">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-success" />
                    Active
                  </dd>
                </div>
                <div className="rounded-lg border border-line bg-panel p-3">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    Click limit
                  </dt>
                  <dd className="mt-1.5 font-medium text-ink">Unlimited</dd>
                </div>
              </dl>

              <div className="mt-4 rounded-lg border border-line bg-panel p-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  When someone clicks
                </p>
                <ol className="mt-2 space-y-1.5 font-mono text-[10px] leading-5 text-muted">
                  <li className="flex gap-2">
                    <span className="text-accent">01</span>
                    <span>We find your link</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-accent">02</span>
                    <span>Check it&apos;s still active</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-accent">03</span>
                    <span>Count the click and open your page</span>
                  </li>
                </ol>
              </div>
            </div>

            <div className="min-w-0 bg-panel/80 p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  Clicks
                </p>
                <span className="whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  Last 7 days
                </span>
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-[-0.04em]">128</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                total clicks
              </p>

              <div className="mt-5 flex h-28 items-end gap-2" aria-hidden="true">
                {BARS.map((height, index) => (
                  <div key={index} className="flex h-full flex-1 items-end">
                    <div
                      className={
                        index === BARS.length - 2
                          ? 'bar-grow w-full rounded-sm bg-accent'
                          : 'bar-grow w-full rounded-sm bg-accent/25'
                      }
                      style={{ height: `${height}%`, ...motionIndex(index) }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
                <span>Mon</span>
                <span>Sun</span>
              </div>

              <div className="mt-5 border-t border-line pt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                    Team access
                  </p>
                  <UsersIcon className="h-3.5 w-3.5 text-accent" />
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['Owner', 'Admin', 'Editor', 'Viewer'].map((role) => (
                    <span
                      key={role}
                      className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PreviewCaption>Example preview of a link in LinkForge</PreviewCaption>
    </figure>
  );
}

export function LinksTablePreview() {
  const rows = [
    {
      code: 'launch-2026',
      destination: 'example.com/q1-launch',
      status: 'Active',
      clicks: '128',
      expired: false,
    },
    {
      code: 'forge7x',
      destination: 'docs.example.com/report',
      status: 'Active',
      clicks: '41',
      expired: false,
    },
    {
      code: 'brief-notice',
      destination: 'example.com/notice',
      status: 'Paused',
      clicks: '15',
      expired: false,
    },
    {
      code: 'event-pass',
      destination: 'example.com/events/spring',
      status: 'Expired',
      clicks: '86',
      expired: true,
    },
  ];

  return (
    <figure className="min-w-0">
      <div className="motion-card overflow-hidden rounded-2xl border border-line-strong bg-panel shadow-panel">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
              Your workspace
            </p>
            <p className="mt-0.5 text-sm font-semibold tracking-tight">Your links</p>
          </div>
          <span className="rounded-full border border-line bg-canvas px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            All links
          </span>
        </div>
        <div className="divide-y divide-line">
          {rows.map((row) => (
            <div key={row.code} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="font-mono text-xs font-medium text-ink">/{row.code}</p>
                <p className="mt-1 truncate font-mono text-[10px] text-muted">{row.destination}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={
                    row.expired
                      ? 'rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted'
                      : row.status === 'Active'
                        ? 'rounded-full border border-success/20 bg-success/5 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-success'
                        : 'rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted'
                  }
                >
                  {row.status}
                </span>
                <span className="w-10 text-right font-mono text-xs tabular-nums text-ink">
                  {row.clicks}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-line bg-canvas/60 px-5 py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
          <span className="flex items-center gap-1.5">
            <GlobeIcon className="h-3 w-3" />
            Links start with
          </span>
          <span>go.linkforge-shortner.website</span>
        </div>
      </div>
      <PreviewCaption>Example preview of your link list</PreviewCaption>
    </figure>
  );
}

export function AnalyticsPreview() {
  const topLinks = [
    { code: 'launch-2026', clicks: 72, width: '100%' },
    { code: 'forge7x', clicks: 41, width: '57%' },
    { code: 'brief-notice', clicks: 15, width: '21%' },
  ];

  return (
    <figure className="min-w-0">
      <div className="motion-card overflow-hidden rounded-2xl border border-line-strong bg-panel shadow-panel">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
              Click report
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-[-0.04em]">128 clicks</p>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-line bg-canvas p-1 font-mono text-[9px] uppercase tracking-[0.1em]">
            <span className="rounded-md bg-panel px-2 py-1 text-ink shadow-sm">7d</span>
            <span className="px-2 py-1 text-muted">30d</span>
            <span className="px-2 py-1 text-muted">90d</span>
          </div>
        </div>

        <div className="px-5 pt-5">
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            <span>Clicks per day</span>
            <span className="flex items-center gap-1.5">
              <ClockIcon className="h-3 w-3" />
              Last 7 days
            </span>
          </div>
          <svg
            viewBox="0 0 360 120"
            className="mt-4 h-32 w-full"
            role="img"
            aria-label="Example chart showing clicks trending upward over seven days"
          >
            <line x1="0" y1="30" x2="360" y2="30" stroke="var(--color-line)" strokeWidth="1" />
            <line x1="0" y1="60" x2="360" y2="60" stroke="var(--color-line)" strokeWidth="1" />
            <line x1="0" y1="90" x2="360" y2="90" stroke="var(--color-line)" strokeWidth="1" />
            <path
              className="chart-area"
              d="M0 96 C40 94 55 70 90 74 C125 78 135 54 180 58 C225 62 235 36 280 42 C315 47 335 22 360 26 L360 120 L0 120 Z"
              fill="var(--color-accent)"
              fillOpacity="0.08"
            />
            <path
              className="chart-line"
              pathLength={1}
              d="M0 96 C40 94 55 70 90 74 C125 78 135 54 180 58 C225 62 235 36 280 42 C315 47 335 22 360 26"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle
              className="chart-dot"
              style={chartDotDelay(4)}
              cx="280"
              cy="42"
              r="4"
              fill="var(--color-accent)"
              stroke="var(--color-panel)"
              strokeWidth="2"
            />
          </svg>
          <div className="flex justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
            <span>Day 1</span>
            <span>Day 7</span>
          </div>
        </div>

        <div className="border-t border-line px-5 py-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            Most clicked links
          </p>
          <div className="mt-3 space-y-3">
            {topLinks.map((link, index) => (
              <div key={link.code} className="flex items-center gap-3">
                <span className="w-24 shrink-0 truncate font-mono text-[10px] text-ink">
                  /{link.code}
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span
                    className="bar-fill block h-full rounded-full bg-accent"
                    style={{ width: link.width, ...motionIndex(index) }}
                  />
                </span>
                <span className="w-7 text-right font-mono text-[10px] tabular-nums text-muted">
                  {link.clicks}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <PreviewCaption>Example preview of your click report</PreviewCaption>
    </figure>
  );
}

export function RoleCheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 text-sm leading-6 text-muted">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent-soft text-accent">
            <CheckIcon className="h-3 w-3" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
