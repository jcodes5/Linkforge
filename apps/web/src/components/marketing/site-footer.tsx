import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandLockup } from '@/components/brand-mark';
import { SUPPORT_EMAIL } from '@/lib/site';

const FOOTER_COLUMNS: Array<{ title: string; links: Array<{ href: string; label: string }> }> = [
  {
    title: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/security', label: 'Security' },
      { href: '/faq', label: 'FAQ' },
      { href: '/sign-up', label: 'Create account' },
    ],
  },
  {
    title: 'Access',
    links: [
      { href: '/sign-in', label: 'Sign in' },
      { href: '/forgot-password', label: 'Reset password' },
      { href: '/verify-email', label: 'Verify email' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Service' },
      { href: '/acceptable-use', label: 'Acceptable use' },
      { href: '/report-abuse', label: 'Report abuse' },
    ],
  },
];

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: Array<{ href: string; label: string }>;
}) {
  return (
    <div>
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
        {title}
      </p>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
      {children}
    </p>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-panel">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <BrandLockup />
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
              Turn long links into short ones you can share anywhere — and see how many people click
              them. Free to use, with simple controls for teams.
            </p>
            <div className="mt-6">
              <FooterHeading>See a suspicious link?</FooterHeading>
              <Link
                href="/report-abuse"
                className="mt-2 inline-flex text-sm font-semibold text-accent transition-colors hover:text-accent-strong"
              >
                Report it here
              </Link>
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <FooterColumn key={column.title} title={column.title} links={column.links} />
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} LinkForge. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span>Only essential cookies. No ad trackers.</span>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-medium text-accent transition-colors hover:text-accent-strong"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
