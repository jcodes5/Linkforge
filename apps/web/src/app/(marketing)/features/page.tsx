import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionLink } from '@/components/marketing/action-link';
import { CtaBand } from '@/components/marketing/cta-band';
import {
  ChartIcon,
  CheckIcon,
  ClockIcon,
  KeyIcon,
  LinkIcon,
  ShieldIcon,
  UsersIcon,
} from '@/components/marketing/icons';
import {
  AnalyticsPreview,
  LinksTablePreview,
  RoleCheckList,
} from '@/components/marketing/product-preview';
import { Eyebrow, SectionHeading } from '@/components/marketing/section';
import { staggerDelay } from '@/lib/motion';

export const metadata: Metadata = {
  title: 'Features',
  description:
    'Short links, click counts for 7, 30, or 90 days, simple team roles, API keys, and abuse reporting — all in LinkForge.',
  alternates: { canonical: '/features' },
  openGraph: {
    title: 'Features · LinkForge',
    description:
      'Short links, click counts, team roles, API keys, and abuse reporting — all in LinkForge.',
    url: '/features',
  },
};

const FEATURE_INDEX = [
  { number: '01', href: '#links', label: 'Links' },
  { number: '02', href: '#analytics', label: 'Click counts' },
  { number: '03', href: '#workspaces', label: 'Team access' },
  { number: '04', href: '#api', label: 'API access' },
];

const ROLE_ROWS: Array<{
  capability: string;
  owner: boolean;
  admin: boolean;
  editor: boolean;
  viewer: boolean;
}> = [
  {
    capability: 'View links and workspace analytics',
    owner: true,
    admin: true,
    editor: true,
    viewer: true,
  },
  {
    capability: 'Create, edit, pause, and delete links',
    owner: true,
    admin: true,
    editor: true,
    viewer: false,
  },
  {
    capability: 'Invite and manage workspace members',
    owner: true,
    admin: true,
    editor: false,
    viewer: false,
  },
  {
    capability: 'Create and revoke API keys',
    owner: true,
    admin: true,
    editor: false,
    viewer: false,
  },
  {
    capability: 'Review workspace audit logs',
    owner: true,
    admin: true,
    editor: false,
    viewer: false,
  },
  {
    capability: 'Update workspace settings',
    owner: true,
    admin: true,
    editor: false,
    viewer: false,
  },
  {
    capability: 'Delete workspace',
    owner: true,
    admin: false,
    editor: false,
    viewer: false,
  },
];

const OPERATIONAL_FEATURES = [
  {
    icon: UsersIcon,
    title: 'Invitations that respect roles',
    description:
      'Owner and admin invitations are bound to the invited email, expire after seven days, and only store a SHA-256 token hash. Acceptance requires a signed-in account with a verified, matching email.',
  },
  {
    icon: ShieldIcon,
    title: 'Audit trail for privileged actions',
    description:
      'Link changes, invitation activity, membership changes, and API key creation and revocation create audit events. Workspace owners and admins can review them from the dashboard.',
  },
  {
    icon: LinkIcon,
    title: 'Abuse reporting workflow',
    description:
      'Anyone can report a suspicious short link through a rate-limited public form. Reports are matched to the relevant workspace and reviewed by allowlisted platform moderators.',
  },
];

function PermissionMark({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <span
      role="img"
      aria-label="Permitted"
      className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-accent/20 bg-accent-soft text-accent"
    >
      <CheckIcon className="h-3 w-3" />
    </span>
  ) : (
    <span
      role="img"
      aria-label="Not permitted"
      className="inline-flex h-5 w-5 items-center justify-center"
    >
      <span aria-hidden="true" className="h-px w-3 bg-line-strong" />
    </span>
  );
}

export default function FeaturesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="blueprint-grid blueprint-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-24">
          <div>
            <Eyebrow>Features</Eyebrow>
            <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl">
              Everything you need to share and track links.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              Create short links, see how many people click them, and decide who on your team can
              help. You can also connect other tools with an API key. Here is what you can do today.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ActionLink href="/sign-up" withArrow>
                Create your account
              </ActionLink>
              <ActionLink href="/faq" variant="secondary">
                Read the FAQ
              </ActionLink>
            </div>
          </div>

          <nav
            aria-label="Features on this page"
            className="motion-pop rounded-2xl border border-line-strong bg-panel p-2 shadow-panel"
          >
            <p className="px-4 pb-2 pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              On this page
            </p>
            <ul className="divide-y divide-line">
              {FEATURE_INDEX.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="flex items-center gap-4 rounded-lg px-4 py-3 transition-colors hover:bg-canvas"
                  >
                    <span className="font-mono text-[10px] tracking-[0.14em] text-accent">
                      {item.number}
                    </span>
                    <span className="text-sm font-medium text-ink">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section id="links" className="scroll-mt-24 border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div data-reveal="">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
              01 / Link management
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-4xl">
              Create fast, govern every detail.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
              Give each destination a generated seven-character code or a custom alias. Add a title,
              set an expiry or click ceiling, and control exactly when the link should stop
              resolving.
            </p>
            <div className="mt-6">
              <RoleCheckList
                items={[
                  'Custom aliases from 3 to 64 letters, numbers, underscores, or hyphens',
                  'Globally unique aliases per domain, with reserved platform words blocked',
                  'Edit destination, title, status, expiry, and click limit after creation',
                  'Cursor-paginated library with search and state filters',
                ]}
              />
            </div>

            <dl className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
              <div className="bg-panel p-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                  Active link
                </dt>
                <dd className="mt-1.5 font-mono text-sm font-semibold text-success">302 Found</dd>
              </div>
              <div className="bg-panel p-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                  Expired, paused, disabled, or limit reached
                </dt>
                <dd className="mt-1.5 font-mono text-sm font-semibold text-ink">410 Gone</dd>
              </div>
              <div className="bg-panel p-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                  Unknown code
                </dt>
                <dd className="mt-1.5 font-mono text-sm font-semibold text-muted">404 Not Found</dd>
              </div>
            </dl>
          </div>

          <div data-reveal="" style={staggerDelay(1, 80)}>
            <LinksTablePreview />
          </div>
        </div>
      </section>

      <section id="analytics" className="scroll-mt-24 border-b border-line bg-panel/60">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div data-reveal="" className="order-2 lg:order-1">
            <AnalyticsPreview />
          </div>
          <div data-reveal="" style={staggerDelay(1, 80)} className="order-1 lg:order-2">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
              02 / Click analytics
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-4xl">
              Measurement that stays out of the redirect path.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
              Successful redirects publish a job to a BullMQ queue, and a worker persists click
              events idempotently. The API serves analytics over UTC-day aggregates with zero-filled
              series for the selected range.
            </p>
            <div className="mt-6">
              <RoleCheckList
                items={[
                  'Workspace totals, daily series, and top five links',
                  'Per-link total clicks and daily series for the same window',
                  '7, 30, and 90 day ranges with UTC day boundaries',
                  'No advertising cookies or raw IP addresses in click analytics',
                ]}
              />
            </div>

            <div className="mt-7 rounded-xl border border-contrast bg-contrast p-4 font-mono text-[11px] leading-6 text-on-contrast/75 shadow-panel">
              <p className="text-on-contrast/40"># Workspace totals and top links</p>
              <p className="mt-1 break-all text-on-contrast">
                <span className="text-contrast-accent">GET</span>{' '}
                /v1/workspaces/:workspaceId/analytics?days=30
              </p>
              <p className="mt-3 text-on-contrast/40"># Single link trend series</p>
              <p className="mt-1 break-all text-on-contrast">
                <span className="text-contrast-accent">GET</span>{' '}
                /v1/workspaces/:workspaceId/analytics/links/:linkId?days=90
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="workspaces" className="scroll-mt-24 border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <SectionHeading
            reveal
            eyebrow="03 / Workspaces & roles"
            title="One workspace, clear boundaries."
            description="Every link, API key, audit event, and analytics view is scoped to a workspace. Roles are enforced on the server, and membership is checked on every tenant route."
          />

          <div
            data-reveal=""
            style={staggerDelay(1)}
            className="mt-10 overflow-hidden rounded-2xl border border-line-strong bg-panel shadow-panel"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/70">
                    <th
                      scope="col"
                      className="px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted"
                    >
                      Capability
                    </th>
                    {['Owner', 'Admin', 'Editor', 'Viewer'].map((role) => (
                      <th
                        key={role}
                        scope="col"
                        className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-[0.12em] text-ink"
                      >
                        {role}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ROLE_ROWS.map((row) => (
                    <tr key={row.capability} className="transition-colors hover:bg-canvas/50">
                      <th scope="row" className="px-5 py-3.5 text-left font-medium text-ink">
                        {row.capability}
                      </th>
                      <td className="px-4 py-3.5 text-center">
                        <PermissionMark allowed={row.owner} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <PermissionMark allowed={row.admin} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <PermissionMark allowed={row.editor} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <PermissionMark allowed={row.viewer} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p data-reveal="" className="mt-4 text-xs leading-6 text-muted">
            Invitations can grant the admin, editor, or viewer role and expire after seven days.
            Owner membership is immutable and workspace ownership transfer is not implemented yet.
          </p>
        </div>
      </section>

      <section id="api" className="scroll-mt-24 border-b border-line bg-panel/60">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div data-reveal="">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
              04 / Developer API
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-4xl">
              Automation without over-scoped credentials.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
              Create workspace API keys from the dashboard and use them as Bearer tokens for link
              and analytics routes. Keys never grant member management, key management, audit, or
              moderation access.
            </p>
            <div className="mt-6">
              <RoleCheckList
                items={[
                  'Five scopes: links read, create, update, delete, and analytics read',
                  'Secret shown once at creation; only a SHA-256 hash is stored',
                  'Optional expiry, immediate revocation, and last-used timestamps',
                  'Per-key rate limits in addition to workspace and IP limits',
                ]}
              />
            </div>
            <p className="mt-6 text-xs leading-6 text-muted">
              Key management itself requires a verified browser session. The API is versioned under{' '}
              <code className="font-mono text-[11px] text-ink">/v1</code> and exposed through
              interactive OpenAPI docs at{' '}
              <code className="break-all font-mono text-[11px] text-ink">/docs</code> on the API
              origin.
            </p>
          </div>

          <figure
            data-reveal=""
            style={staggerDelay(1, 80)}
            className="min-w-0 overflow-hidden rounded-2xl border border-line-strong bg-contrast shadow-card"
          >
            <div className="flex items-center justify-between gap-3 border-b border-on-contrast/10 px-5 py-3.5">
              <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-on-contrast/50">
                <span aria-hidden="true" className="live-dot h-1.5 w-1.5 rounded-full bg-success" />
                Request
              </span>
              <span className="rounded-full border border-on-contrast/15 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-on-contrast/60">
                Bearer auth
              </span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[11px] leading-6 text-on-contrast/80 sm:text-xs">
              <code>
                <span className="text-contrast-accent">curl</span> -X POST \{'\n'}{' '}
                https://api.linkforge-shortner.website/v1/workspaces/$WORKSPACE_ID/links \{'\n'} -H{' '}
                <span className="text-on-contrast">
                  &quot;Authorization: Bearer $LINKFORGE_API_KEY&quot;
                </span>{' '}
                \{'\n'} -H{' '}
                <span className="text-on-contrast">&quot;Content-Type: application/json&quot;</span>{' '}
                \{'\n'} -d{' '}
                <span className="text-on-contrast">
                  &apos;{'{'}
                  {'\n'} &quot;destinationUrl&quot;: &quot;https://docs.example.com/launch&quot;,
                  {'\n'} &quot;shortCode&quot;: &quot;launch-2026&quot;,
                  {'\n'} &quot;title&quot;: &quot;Launch notes&quot;
                  {'\n'} {'}'}&apos;
                </span>
              </code>
            </pre>
            <figcaption className="border-t border-on-contrast/10 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-on-contrast/40">
              Response envelope: 201 Created · data.shortUrl
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <SectionHeading
            reveal
            eyebrow="Also in the box"
            title="Collaboration and moderation, handled."
            description="The details that keep a shared link platform dependable after the first link is created."
          />
          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
            {OPERATIONAL_FEATURES.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  data-reveal=""
                  style={staggerDelay(index, 80)}
                  className="bg-panel p-6 sm:p-7"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/15 bg-accent-soft text-accent">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold tracking-[-0.015em]">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-muted">{feature.description}</p>
                </article>
              );
            })}
          </div>

          <div
            data-reveal=""
            style={staggerDelay(3, 80)}
            className="mt-8 flex flex-wrap items-center gap-4 text-sm text-muted"
          >
            <span className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-accent" />
              Invitations expire after 7 days
            </span>
            <span className="flex items-center gap-2">
              <KeyIcon className="h-4 w-4 text-accent" />
              API keys store only a SHA-256 hash
            </span>
            <span className="flex items-center gap-2">
              <ChartIcon className="h-4 w-4 text-accent" />
              Top five links per analytics window
            </span>
            <Link href="/security" className="font-semibold text-accent hover:text-accent-strong">
              Read how we protect workspace access
            </Link>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Ready when you are"
        title="Try it with your next link."
        description="Create a free account, verify your email, and your own workspace is ready to go. Invite teammates whenever you like."
      />
    </>
  );
}
