'use client';

import { useQueryClient } from '@tanstack/react-query';
import { hasWorkspacePermission } from '@linkforge/contracts';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ChangeEvent, type ComponentType, type ReactNode } from 'react';
import { BrandLockup, BrandMark } from '@/components/brand-mark';
import {
  ChartIcon,
  ClockIcon,
  CloseIcon,
  KeyIcon,
  LinkIcon,
  MenuIcon,
  ShieldIcon,
  SpinnerIcon,
  UsersIcon,
} from '@/components/marketing/icons';
import { PageTransition } from '@/components/motion/page-transition';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { setActiveWorkspaceId } from '@/features/workspaces/active-workspace-store';
import { useAccount, useSelectedWorkspaceId, useWorkspaces } from '@/features/workspaces/queries';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/cn';
import { staggerDelay } from '@/lib/motion';
import { useScrolled } from '@/lib/use-scrolled';

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  active: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return 'LF';
  }

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function DesktopNavLink({ item }: { item: NavItem }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={item.active ? 'page' : undefined}
      className={cn(
        'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-contrast',
        item.active
          ? 'bg-on-contrast/10 text-on-contrast'
          : 'text-on-contrast/60 hover:bg-on-contrast/[0.06] hover:text-on-contrast',
      )}
    >
      {item.active ? (
        <span
          aria-hidden="true"
          className="nav-indicator absolute inset-y-2 left-0 w-0.5 rounded-full bg-contrast-accent"
        />
      ) : null}
      <Icon
        className={cn(
          'h-4 w-4 shrink-0 transition-colors duration-150',
          item.active ? 'text-on-contrast' : 'text-on-contrast/40 group-hover:text-on-contrast/70',
        )}
      />
      {item.label}
    </Link>
  );
}

function MobileNavLink({
  item,
  index,
  onNavigate,
}: {
  item: NavItem;
  index: number;
  onNavigate: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={item.active ? 'page' : undefined}
      style={staggerDelay(index, 40)}
      className={cn(
        'stagger-item flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
        item.active ? 'bg-ink text-canvas' : 'text-muted hover:bg-ink/5 hover:text-ink',
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {item.label}
    </Link>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const scrolled = useScrolled();
  const queryClient = useQueryClient();
  const { data: session, isPending } = authClient.useSession();
  const workspaces = useWorkspaces(Boolean(session?.user));
  const selectedWorkspaceId = useSelectedWorkspaceId();
  const account = useAccount(Boolean(session?.user));
  const [signingOut, setSigningOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeWorkspace =
    workspaces.data?.find((workspace) => workspace.id === selectedWorkspaceId) ??
    workspaces.data?.[0];

  useEffect(() => {
    if (!isPending && !session?.user) {
      const redirect = pathname && pathname !== '/dashboard' ? pathname : '';
      const query = redirect ? `?redirect=${encodeURIComponent(redirect)}` : '';

      router.replace(`/sign-in${query}`);
    }
  }, [isPending, pathname, router, session]);

  useEffect(() => {
    if (activeWorkspace && activeWorkspace.id !== selectedWorkspaceId) {
      setActiveWorkspaceId(activeWorkspace.id);
    }
  }, [activeWorkspace, selectedWorkspaceId]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  if (isPending || !session?.user) {
    return (
      <main
        id="main-content"
        className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-5"
      >
        <h1 className="sr-only">Loading dashboard</h1>
        <div
          aria-hidden="true"
          className="blueprint-grid blueprint-radial-fade pointer-events-none absolute inset-0 opacity-60"
        />
        <div className="relative flex flex-col items-center gap-4" role="status">
          <BrandMark />
          <div className="h-1 w-36 overflow-hidden rounded-full bg-line">
            <div className="loading-sweep h-full w-1/2 rounded-full bg-accent" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {isPending ? 'Checking your session…' : 'Redirecting to sign in…'}
          </p>
        </div>
      </main>
    );
  }

  const canManageMembers = activeWorkspace
    ? hasWorkspacePermission(activeWorkspace.role, 'members:manage')
    : false;
  const canManageApiKeys = activeWorkspace
    ? hasWorkspacePermission(activeWorkspace.role, 'api-keys:manage')
    : false;
  const canReadAudit = activeWorkspace
    ? hasWorkspacePermission(activeWorkspace.role, 'audit:read')
    : false;
  const isPlatformAdmin = account.data?.user.isPlatformAdmin ?? false;
  const workspaceList = workspaces.data ?? [];
  const hasMultipleWorkspaces = workspaceList.length > 1 && Boolean(activeWorkspace);

  const workspaceNav: NavItem[] = [
    {
      href: '/dashboard',
      label: 'Overview',
      icon: ChartIcon,
      active: pathname === '/dashboard',
    },
    {
      href: '/dashboard/links',
      label: 'Links',
      icon: LinkIcon,
      active: pathname.startsWith('/dashboard/links'),
    },
  ];

  if (canManageApiKeys) {
    workspaceNav.push({
      href: '/dashboard/api-keys',
      label: 'API keys',
      icon: KeyIcon,
      active: pathname.startsWith('/dashboard/api-keys'),
    });
  }

  if (canManageMembers) {
    workspaceNav.push({
      href: '/dashboard/members',
      label: 'Members',
      icon: UsersIcon,
      active: pathname.startsWith('/dashboard/members'),
    });
  }

  if (canReadAudit) {
    workspaceNav.push({
      href: '/dashboard/audit',
      label: 'Audit log',
      icon: ClockIcon,
      active: pathname.startsWith('/dashboard/audit'),
    });
  }

  const platformNav: NavItem[] = isPlatformAdmin
    ? [
        {
          href: '/admin/abuse-reports',
          label: 'Abuse queue',
          icon: ShieldIcon,
          active: pathname.startsWith('/admin/abuse-reports'),
        },
      ]
    : [];

  async function handleSignOut() {
    setSigningOut(true);

    try {
      await authClient.signOut();
      queryClient.clear();
      router.replace('/sign-in');
    } finally {
      setSigningOut(false);
    }
  }

  function handleWorkspaceChange(event: ChangeEvent<HTMLSelectElement>) {
    setActiveWorkspaceId(event.target.value);
    setMenuOpen(false);

    if (pathname !== '/dashboard') {
      router.push('/dashboard');
    }
  }

  const initials = getInitials(session.user.name);

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-canvas"
      >
        Skip to main content
      </a>

      <aside className="relative hidden overflow-hidden bg-contrast text-on-contrast lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div
          aria-hidden="true"
          className="blueprint-grid-light blueprint-radial-fade pointer-events-none absolute inset-0 opacity-60"
        />

        <div className="relative px-5 pb-2 pt-6">
          <BrandLockup href="/dashboard" tone="inverse" />
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-on-contrast/45">
            Workspace console
          </p>
        </div>

        <div className="relative mt-5 px-4">
          <div className="rounded-xl border border-on-contrast/10 bg-on-contrast/[0.04] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-on-contrast/45">
              Active workspace
            </p>
            {hasMultipleWorkspaces && activeWorkspace ? (
              <label className="mt-2 block">
                <span className="sr-only">Active workspace</span>
                <select
                  value={activeWorkspace.id}
                  onChange={handleWorkspaceChange}
                  className="w-full rounded-lg border border-on-contrast/20 bg-on-contrast px-2.5 py-2 text-xs font-medium text-contrast outline-none transition focus:border-contrast focus:ring-2 focus:ring-contrast/20"
                >
                  {workspaceList.map((workspace) => (
                    <option key={workspace.id} value={workspace.id}>
                      {workspace.name} ({workspace.role})
                    </option>
                  ))}
                </select>
              </label>
            ) : activeWorkspace ? (
              <p className="mt-1.5 truncate text-sm font-medium text-on-contrast">
                {activeWorkspace.name}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-on-contrast/45">Provisioning workspace…</p>
            )}
            {activeWorkspace ? (
              <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[10px] text-on-contrast/45">
                <span className="truncate">/{activeWorkspace.slug}</span>
                <span className="shrink-0 uppercase tracking-[0.12em] text-on-contrast/65">
                  {activeWorkspace.role}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <nav aria-label="Dashboard" className="relative mt-6 flex-1 overflow-y-auto px-3 pb-4">
          <p className="px-3 pb-2 font-mono text-[9px] uppercase tracking-[0.2em] text-on-contrast/35">
            Workspace
          </p>
          <div className="space-y-1">
            {workspaceNav.map((item) => (
              <DesktopNavLink key={item.href} item={item} />
            ))}
          </div>

          {platformNav.length > 0 ? (
            <>
              <p className="mt-6 px-3 pb-2 font-mono text-[9px] uppercase tracking-[0.2em] text-on-contrast/35">
                Platform
              </p>
              <div className="space-y-1">
                {platformNav.map((item) => (
                  <DesktopNavLink key={item.href} item={item} />
                ))}
              </div>
            </>
          ) : null}
        </nav>

        <div className="relative border-t border-on-contrast/10 p-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-on-contrast/15 bg-on-contrast/[0.06] font-mono text-[11px] text-on-contrast/75"
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-on-contrast">{session.user.name}</p>
              <p className="truncate text-xs text-on-contrast/50">{session.user.email}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Link
                href="/"
                className="rounded-md px-2 py-1.5 text-xs font-medium text-on-contrast/55 transition-colors hover:bg-on-contrast/10 hover:text-on-contrast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-contrast"
              >
                ← Public site
              </Link>
              <ThemeToggle tone="inverse" />
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold text-on-contrast/75 transition-colors hover:bg-on-contrast/10 hover:text-on-contrast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-contrast disabled:cursor-not-allowed disabled:opacity-50"
            >
              {signingOut ? <SpinnerIcon className="h-3 w-3 animate-spin" /> : null}
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header
          className={cn(
            'sticky top-0 z-40 border-b border-line/80 backdrop-blur-md transition-[background-color,box-shadow] duration-300 ease-out lg:hidden',
            scrolled ? 'bg-canvas/95 shadow-header' : 'bg-canvas/85',
          )}
        >
          <div className="flex h-16 items-center justify-between gap-3 px-5 sm:px-8">
            <BrandLockup href="/dashboard" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                className="pressable inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong bg-panel text-ink transition-[border-color,transform] duration-150 ease-out hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                aria-expanded={menuOpen}
                aria-controls="dashboard-mobile-menu"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setMenuOpen((value) => !value)}
              >
                <span
                  key={menuOpen ? 'close' : 'open'}
                  aria-hidden="true"
                  className="motion-pop inline-flex"
                >
                  {menuOpen ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
                </span>
              </button>
            </div>
          </div>

          {menuOpen ? (
            <div
              id="dashboard-mobile-menu"
              className="motion-pop max-h-[calc(100dvh-4rem)] origin-top overflow-y-auto border-t border-line bg-panel"
            >
              <div className="space-y-5 px-5 py-5 sm:px-8">
                <div className="rounded-xl border border-line bg-canvas/60 p-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                    Active workspace
                  </p>
                  {hasMultipleWorkspaces && activeWorkspace ? (
                    <label className="mt-2 block">
                      <span className="sr-only">Active workspace</span>
                      <select
                        value={activeWorkspace.id}
                        onChange={handleWorkspaceChange}
                        className="w-full rounded-lg border border-line-strong bg-panel px-2.5 py-2 text-xs font-medium text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
                      >
                        {workspaceList.map((workspace) => (
                          <option key={workspace.id} value={workspace.id}>
                            {workspace.name} ({workspace.role})
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : activeWorkspace ? (
                    <p className="mt-1.5 truncate text-sm font-medium text-ink">
                      {activeWorkspace.name}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-muted">Provisioning workspace…</p>
                  )}
                  {activeWorkspace ? (
                    <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[10px] text-muted">
                      <span className="truncate">/{activeWorkspace.slug}</span>
                      <span className="shrink-0 uppercase tracking-[0.12em] text-ink/70">
                        {activeWorkspace.role}
                      </span>
                    </div>
                  ) : null}
                </div>

                <nav aria-label="Mobile dashboard" className="space-y-1">
                  {workspaceNav.map((item, index) => (
                    <MobileNavLink
                      key={item.href}
                      item={item}
                      index={index}
                      onNavigate={() => setMenuOpen(false)}
                    />
                  ))}
                  {platformNav.length > 0 ? (
                    <>
                      <p className="px-3 pb-1 pt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                        Platform
                      </p>
                      {platformNav.map((item, index) => (
                        <MobileNavLink
                          key={item.href}
                          item={item}
                          index={workspaceNav.length + index}
                          onNavigate={() => setMenuOpen(false)}
                        />
                      ))}
                    </>
                  ) : null}
                </nav>

                <div className="rounded-xl border border-line bg-canvas/60 p-4">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong bg-panel font-mono text-[11px] text-ink"
                    >
                      {initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{session.user.name}</p>
                      <p className="truncate text-xs text-muted">{session.user.email}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link
                      href="/"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-line-strong bg-panel px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-canvas"
                    >
                      Public site
                    </Link>
                    <Button
                      variant="secondary"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="px-3 py-2 text-xs"
                    >
                      {signingOut ? <SpinnerIcon className="h-3 w-3 animate-spin" /> : null}
                      {signingOut ? 'Signing out…' : 'Sign out'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </header>

        <main id="main-content" className="min-w-0 px-5 py-8 sm:px-8 sm:py-10 xl:px-12">
          <div className="mx-auto w-full max-w-6xl">
            <PageTransition>{children}</PageTransition>
          </div>
        </main>
      </div>
    </div>
  );
}
