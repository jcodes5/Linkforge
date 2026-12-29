import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandLockup } from '@/components/brand-mark';
import { CheckIcon } from '@/components/marketing/icons';
import { Eyebrow } from '@/components/marketing/section';
import { PageTransition } from '@/components/motion/page-transition';
import { ThemeToggle } from '@/components/theme-toggle';
import { SUPPORT_EMAIL } from '@/lib/site';

const AUTH_POINTS = [
  'Create and share short links',
  'See clicks for 7, 30, or 90 days',
  "Keep your team's links in one place",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <aside className="relative hidden overflow-hidden bg-contrast p-10 text-on-contrast lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="blueprint-grid-light blueprint-radial-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div
          aria-hidden="true"
          className="ambient-float pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-accent/25 blur-3xl"
        />
        <div className="relative">
          <BrandLockup tone="inverse" />
        </div>

        <div className="relative max-w-lg py-10">
          <Eyebrow tone="inverse">LinkForge</Eyebrow>
          <p className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-balance xl:text-5xl">
            Long links, made short and easy to share.
          </p>
          <p className="mt-5 text-sm leading-7 text-on-contrast/65 xl:text-base xl:leading-8">
            Create short links, see how many people click them, and decide who on your team can help
            — all in one simple place.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-on-contrast/75">
            {AUTH_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <CheckIcon className="h-3.5 w-3.5 shrink-0 text-contrast-accent" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-xl border border-on-contrast/15 bg-on-contrast/[0.04] px-4 py-3 font-mono text-[10px] text-on-contrast/55">
          <span className="text-contrast-accent">Short link</span>{' '}
          go.linkforge-shortner.website/r/forge7x
          <span className="ml-2 text-on-contrast/35">→ your page</span>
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
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <Link
              href="/"
              className="rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              ← Back to home
            </Link>
          </div>
        </header>

        <div className="relative flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <section className="w-full max-w-md rounded-2xl border border-line-strong bg-panel p-6 shadow-card sm:p-8">
            <PageTransition>{children}</PageTransition>
          </section>
        </div>

        <footer className="relative px-5 pb-6 text-center text-xs text-muted sm:px-8">
          Your account and your team&apos;s links stay private to you.{' '}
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
