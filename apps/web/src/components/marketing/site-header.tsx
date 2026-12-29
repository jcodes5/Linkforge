'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BrandLockup } from '@/components/brand-mark';
import { ActionLink } from '@/components/marketing/action-link';
import { CloseIcon, MenuIcon } from '@/components/marketing/icons';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/cn';
import { staggerDelay } from '@/lib/motion';
import { useScrolled } from '@/lib/use-scrolled';

const NAV_ITEMS = [
  { href: '/features', label: 'Features' },
  { href: '/security', label: 'Security' },
  { href: '/faq', label: 'FAQ' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b border-line/80 backdrop-blur-md transition-[background-color,box-shadow] duration-300 ease-out',
        scrolled ? 'bg-canvas/95 shadow-header' : 'bg-canvas/85',
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <BrandLockup />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  active ? 'bg-ink/5 text-ink' : 'text-muted hover:bg-ink/5 hover:text-ink',
                )}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="nav-indicator absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-accent"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1.5 md:flex">
          <ThemeToggle className="mr-1" />
          <Link
            href="/sign-in"
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-ink/5 hover:text-ink"
          >
            Sign in
          </Link>
          <ActionLink href="/sign-up" size="sm">
            Create account
          </ActionLink>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="pressable inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong bg-panel text-ink transition-[border-color,transform] duration-150 ease-out hover:border-ink/30"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <span
              key={open ? 'close' : 'open'}
              aria-hidden="true"
              className="motion-pop inline-flex"
            >
              {open ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="motion-pop origin-top border-t border-line bg-canvas shadow-header md:hidden"
        >
          <nav
            aria-label="Mobile"
            className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-4 sm:px-8"
          >
            {NAV_ITEMS.map((item, index) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  style={staggerDelay(index, 45)}
                  className={cn(
                    'stagger-item rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    active ? 'bg-ink/5 text-ink' : 'text-muted hover:bg-ink/5 hover:text-ink',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div
              style={staggerDelay(NAV_ITEMS.length, 45)}
              className="stagger-item mt-3 grid grid-cols-2 gap-2 border-t border-line pt-4"
            >
              <ActionLink href="/sign-in" variant="secondary" size="sm">
                Sign in
              </ActionLink>
              <ActionLink href="/sign-up" size="sm">
                Create account
              </ActionLink>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
