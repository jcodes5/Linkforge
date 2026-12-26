import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandLockup } from '@/components/brand-mark';
import { CheckIcon } from '@/components/marketing/icons';
import { Eyebrow } from '@/components/marketing/section';
import { SUPPORT_EMAIL } from '@/lib/site';

const AUTH_POINTS = [
  'Verified email sessions',
  'Role-aware workspace access',
  'Scoped API keys and audit logs',
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <aside className="relative hidden overflow-hidden bg-ink p-10 text-canvas lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="blueprint-grid-light blueprint-radial-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div className="relative">
          <BrandLockup tone="inverse" />
        </div>

        <div className="relative max-w-lg py-10">
          <Eyebrow tone="inverse">LinkForge workspace</Eyebrow>
          <p className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-balance xl:text-5xl">
            Short links, forged for clarity and control.
          </p>
          <p className="mt-5 text-sm leading-7 text-canvas/65 xl:text-base xl:leading-8">
            Manage short links, workspace access, API keys, and click analytics in one focused
            place.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-canvas/75">
            {AUTH_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <CheckIcon className="h-3.5 w-3.5 shrink-0 text-accent" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-xl border border-canvas/15 bg-canvas/[0.04] px-4 py-3 font-mono text-[10px] text-canvas/55">
          <span className="text-accent">302</span> go.linkforge-shortner.website/r/forge7x
          <span className="ml-2 text-canvas/35">→ destination</span>
        </div>
      </aside>

      <main className="relative flex min-h-screen flex-col">
        <div
          aria-hidden="true"
          className="blueprint-grid blueprint-fade pointer-events-none absolute inset-x-0 top-0 h-48 opacity-50 lg:hidden"
        />
        <header className="relative flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="lg:hidden">
            <BrandLockup />
          </div>
          <Link
            href="/"
            className="ml-auto rounded-md text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            ← Back to home
          </Link>
        </header>

        <div className="relative flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <section className="w-full max-w-md rounded-2xl border border-line-strong bg-panel p-6 shadow-card sm:p-8">
            {children}
          </section>
        </div>

        <footer className="relative px-5 pb-6 text-center text-xs text-muted sm:px-8">
          Secure sessions, workspace isolation, and role-aware access.{' '}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium text-accent transition-colors hover:text-accent-strong"
          >
            Need help?
          </a>
        </footer>
      </main>
    </div>
  );
}
