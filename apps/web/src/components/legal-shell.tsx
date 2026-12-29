import Link from 'next/link';
import type { ReactNode } from 'react';
import { Eyebrow } from '@/components/marketing/section';
import { cn } from '@/lib/cn';
import { LEGAL_LAST_UPDATED, SUPPORT_EMAIL } from '@/lib/site';

export type LegalPageSlug = 'privacy' | 'terms' | 'acceptable-use' | 'report-abuse';

const LEGAL_NAVIGATION: Array<{ slug: LegalPageSlug; href: string; label: string }> = [
  { slug: 'privacy', href: '/privacy', label: 'Privacy Policy' },
  { slug: 'terms', href: '/terms', label: 'Terms of Service' },
  { slug: 'acceptable-use', href: '/acceptable-use', label: 'Acceptable Use' },
  { slug: 'report-abuse', href: '/report-abuse', label: 'Report Abuse' },
];

export function LegalShell({
  title,
  summary,
  current,
  children,
}: {
  title: string;
  summary: string;
  current: LegalPageSlug;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="blueprint-grid blueprint-fade pointer-events-none absolute inset-x-0 top-0 h-56 opacity-50"
      />
      <div className="relative mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
              Public policies
            </p>
            <nav aria-label="Legal" className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {LEGAL_NAVIGATION.map((item) => {
                const active = item.slug === current;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative rounded-lg px-3 py-2 text-sm transition-[color,background-color,border-color]',
                      active
                        ? 'border border-line bg-panel font-semibold text-ink shadow-panel'
                        : 'text-muted hover:bg-ink/5 hover:text-ink',
                    )}
                  >
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="nav-indicator absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent"
                      />
                    ) : null}
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 hidden rounded-xl border border-line bg-panel/70 p-4 lg:block">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Questions
              </p>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="mt-1.5 block break-all text-xs font-medium text-accent hover:text-accent-strong"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </aside>

          <article className="min-w-0 max-w-3xl">
            <Eyebrow>Legal</Eyebrow>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 text-base leading-7 text-muted sm:text-lg sm:leading-8">{summary}</p>
            <div className="mt-6 flex flex-col gap-1.5 border-b border-line pb-8 font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <span>Last updated: {LEGAL_LAST_UPDATED}</span>
              <span
                aria-hidden="true"
                className="hidden h-1 w-1 rounded-full bg-line-strong sm:inline-block"
              />
              <span>LinkForge public policy</span>
            </div>

            <div className="legal-prose mt-8">{children}</div>
          </article>
        </div>
      </div>
    </div>
  );
}
