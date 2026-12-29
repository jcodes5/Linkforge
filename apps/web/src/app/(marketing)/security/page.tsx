import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionLink } from '@/components/marketing/action-link';
import { CtaBand } from '@/components/marketing/cta-band';
import {
  ChartIcon,
  CheckIcon,
  ClockIcon,
  KeyIcon,
  LayersIcon,
  LockIcon,
  ShieldIcon,
  TerminalIcon,
  UsersIcon,
} from '@/components/marketing/icons';
import { Eyebrow, SectionHeading } from '@/components/marketing/section';
import { staggerDelay } from '@/lib/motion';
import { SUPPORT_EMAIL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Security',
  description: 'How LinkForge keeps your account, short links, click counts, and API keys safe.',
  alternates: { canonical: '/security' },
  openGraph: {
    title: 'Security · LinkForge',
    description: 'How LinkForge keeps your account, short links, click counts, and API keys safe.',
    url: '/security',
  },
};

const SECURITY_SUMMARY = [
  { label: 'Accounts', value: 'Verified email required' },
  { label: 'Tenancy', value: 'Membership-scoped workspaces' },
  { label: 'API keys', value: 'SHA-256 hash only' },
  { label: 'Click analytics', value: 'No raw IP addresses' },
  { label: 'Cookies', value: 'Session-only' },
];

const ACCESS_POINTS = [
  'Every account must verify its email address before signing in, and registration creates a personal owner workspace.',
  'Workspace membership is checked on every tenant route; links, analytics, audit logs, and API keys stay inside their workspace.',
  'Owner, admin, editor, and viewer permissions are enforced on the server, including strict role-rank checks for member and invitation changes.',
  'Invitation tokens are 32 random bytes encoded as base64url. Only a SHA-256 hash is stored, and tokens expire after seven days.',
  'Accepting an invitation requires a signed-in account with a verified email address matching the invitation.',
];

const KEY_RULES = [
  'The raw key is returned once at creation and never written to logs or audit metadata. PostgreSQL stores the lookup prefix and a SHA-256 hash.',
  'Keys can grant only links read, create, update, delete, and analytics read. They cannot manage members, keys, audit logs, workspace settings, or moderation.',
  'Each key is bound to its own workspace and receives per-key rate limits in addition to global API limits.',
  'Optional expiry must be in the future. Revocation is immediate and idempotent, and last-used timestamps update at most once per minute.',
];

const REDIRECT_CONTROLS = [
  'Active redirects resolve through a Redis cache with PostgreSQL as the source of truth and a short cache TTL as a second line of defense.',
  'Link updates and deletions invalidate the cache entry immediately. Unknown codes return 404.',
  'Limited links are claimed with an atomic conditional update before redirecting, so a click limit cannot be overshot by concurrent requests.',
  'Unlimited-link clicks are counted asynchronously, keeping the redirect response free of synchronous write work.',
  'Expired, paused, disabled, and limit-exhausted links return 410 Gone. Reserved platform aliases cannot be claimed.',
];

const ABUSE_AND_OPS = [
  {
    icon: ShieldIcon,
    title: 'Abuse reporting & moderation',
    description:
      'Public reports are rate limited and matched to the relevant link and workspace. Moderation is restricted to verified emails on the platform admin allowlist, and closing a report requires resolution notes.',
  },
  {
    icon: ClockIcon,
    title: 'Layered rate limits',
    description:
      'Redis-backed limits cover authentication, API traffic, redirects, abuse submissions, per-key requests, link creation, and workspace invitations, with an in-memory fallback if Redis is unavailable.',
  },
  {
    icon: LayersIcon,
    title: 'Audit trail',
    description:
      'Privileged workspace actions create audit events reviewable by owners and admins. Audit records store a keyed hash of the IP address rather than the raw address.',
  },
  {
    icon: TerminalIcon,
    title: 'Operational readiness',
    description:
      'Production startup validates required secrets and email settings. Readiness checks PostgreSQL, responses carry security headers, and Prometheus metrics are token-protected when enabled.',
  },
];

export default function SecurityPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="blueprint-grid blueprint-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
          <div>
            <Eyebrow>Security</Eyebrow>
            <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl">
              Built to keep your links and account safe.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              A short link is a doorway to your brand and your team&apos;s work. Here is how
              LinkForge protects your account, your links, and the people who click them.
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

          <div className="motion-pop min-w-0 rounded-2xl border border-line-strong bg-panel p-2 shadow-card">
            <div className="rounded-xl border border-line bg-canvas/70">
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  Security summary
                </span>
                <LockIcon className="h-3.5 w-3.5 text-accent" />
              </div>
              <dl className="divide-y divide-line px-4 sm:px-5">
                {SECURITY_SUMMARY.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-1 py-3 font-mono text-[11px] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <dt className="uppercase tracking-[0.14em] text-muted">{row.label}</dt>
                    <dd className="text-ink sm:text-right">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line py-20 sm:py-24">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div data-reveal="">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
              01 / Access & authentication
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-4xl">
              Verified people, isolated workspaces.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
              Access starts with a verified email address and a workspace membership. Nothing is
              shared implicitly between tenants, and sensitive actions require more than a valid
              link.
            </p>
            <div className="mt-6">
              <ul className="space-y-3 text-sm leading-6 text-muted">
                {ACCESS_POINTS.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent-soft text-accent">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            data-reveal=""
            style={staggerDelay(1, 80)}
            className="rounded-2xl border border-line bg-panel p-6 shadow-panel sm:p-8"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/15 bg-accent-soft text-accent">
                <UsersIcon className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  Invitation lifecycle
                </p>
                <h3 className="mt-0.5 text-base font-semibold tracking-[-0.015em]">
                  Bound to an email, bounded in time
                </h3>
              </div>
            </div>

            <ol className="mt-6 space-y-4">
              {[
                ['Invited', 'An owner or admin picks a role: admin, editor, or viewer.'],
                [
                  'Delivered',
                  'The accept URL is emailed through Resend in production and can also be shared manually.',
                ],
                [
                  'Verified',
                  'The recipient signs in with a verified account matching the invited email.',
                ],
                ['Expired', 'Pending invitations stop working after seven days or when revoked.'],
              ].map(([title, description], index) => (
                <li key={title} className="flex gap-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-canvas font-mono text-[10px] text-muted">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink">{title}</p>
                    <p className="mt-0.5 text-sm leading-6 text-muted">{description}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 rounded-xl border border-line bg-canvas px-4 py-3 font-mono text-[10px] leading-5 text-muted">
              Token: 32 random bytes → base64url → SHA-256 hash stored
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-panel/60 py-20 sm:py-24">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div
            data-reveal=""
            className="order-2 min-w-0 rounded-2xl border border-line-strong bg-contrast p-6 font-mono text-xs text-on-contrast/75 shadow-card sm:p-7 lg:order-1"
          >
            <div className="flex items-center justify-between gap-3 border-b border-on-contrast/10 pb-4">
              <span className="text-[9px] uppercase tracking-[0.18em] text-on-contrast/45">
                API key anatomy
              </span>
              <KeyIcon className="h-3.5 w-3.5 text-contrast-accent" />
            </div>
            <p className="mt-5 break-all text-sm text-on-contrast">
              lf_live_<span className="text-contrast-accent">a1b2c3d4e5f6</span>.
              <span className="text-on-contrast/40">•••••••••••••••••••••••••••••••••••••••</span>
            </p>
            <dl className="mt-6 space-y-3 border-t border-on-contrast/10 pt-5 text-[11px] leading-5">
              <div className="flex justify-between gap-4">
                <dt className="uppercase tracking-[0.14em] text-on-contrast/40">Lookup prefix</dt>
                <dd className="text-right text-on-contrast/80">Stored for fast lookup</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="uppercase tracking-[0.14em] text-on-contrast/40">Secret</dt>
                <dd className="text-right text-on-contrast/80">Shown once · never stored raw</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="uppercase tracking-[0.14em] text-on-contrast/40">Database</dt>
                <dd className="text-right text-on-contrast/80">SHA-256 hash of full key</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="uppercase tracking-[0.14em] text-on-contrast/40">Scopes</dt>
                <dd className="text-right text-on-contrast/80">Links + analytics only</dd>
              </div>
            </dl>
            <p className="mt-5 text-[10px] leading-5 text-on-contrast/40">
              Illustrative key layout. Values are placeholders.
            </p>
          </div>

          <div data-reveal="" style={staggerDelay(1, 80)} className="order-1 lg:order-2">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
              02 / API keys
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-4xl">
              Credentials with a narrow blast radius.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
              API keys are built for automation, not account administration. They are scoped,
              workspace-bound, optional to expire, and revocable in one step.
            </p>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-muted">
              {KEY_RULES.map((rule) => (
                <li key={rule} className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent-soft text-accent">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-line bg-contrast text-on-contrast">
        <div
          aria-hidden="true"
          className="blueprint-grid-light blueprint-radial-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div
          aria-hidden="true"
          className="ambient-float pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
        />
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div data-reveal="">
            <SectionHeading
              tone="inverse"
              eyebrow="03 / Redirect integrity"
              title="The redirect path stays fast and predictable."
              description="Resolution is cache-first, limited clicks are claimed atomically, and click ingestion never holds up the response."
            />
            <ul className="mt-8 space-y-3.5 text-sm leading-6 text-on-contrast/75">
              {REDIRECT_CONTROLS.map((control) => (
                <li key={control} className="flex gap-2.5">
                  <CheckIcon className="mt-1 h-3.5 w-3.5 shrink-0 text-contrast-accent" />
                  <span>{control}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            data-reveal=""
            style={staggerDelay(1, 80)}
            className="min-w-0 rounded-2xl border border-on-contrast/15 bg-on-contrast/[0.04] p-2 backdrop-blur-sm"
          >
            <div className="overflow-hidden rounded-xl border border-on-contrast/10 bg-contrast/60">
              <div className="border-b border-on-contrast/10 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-on-contrast/45">
                Redirect response ledger
              </div>
              <div className="divide-y divide-on-contrast/10">
                {[
                  ['302', 'Found', 'Active link — destination resolved'],
                  ['410', 'Gone', 'Expired, paused, disabled, or click limit reached'],
                  ['404', 'Not Found', 'Unknown short code or hostname'],
                ].map(([code, name, detail]) => (
                  <div
                    key={code}
                    className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:gap-5"
                  >
                    <span className="w-12 font-mono text-xl font-semibold tracking-[-0.03em] text-on-contrast">
                      {code}
                    </span>
                    <span className="w-24 font-mono text-[10px] uppercase tracking-[0.14em] text-contrast-accent">
                      {name}
                    </span>
                    <span className="font-mono text-[10px] leading-5 text-on-contrast/55 sm:flex-1 sm:text-right">
                      {detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line py-20 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <SectionHeading
            reveal
            eyebrow="04 / Analytics privacy"
            title="Click counts, not cross-site profiles."
            description="Analytics exist to show what happened to a link — not to follow people around the web. Click processing is deliberately narrow."
          />

          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
            <div data-reveal="" className="bg-panel p-6 sm:p-8">
              <div className="flex items-center gap-2.5">
                <ChartIcon className="h-4 w-4 text-accent" />
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink">
                  Recorded in click analytics
                </h3>
              </div>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-muted">
                {[
                  'Workspace and link identifiers',
                  'Event time, aggregated by UTC day',
                  'Referring hostname, when the browser sends one',
                  'Whether the request appears to be a bot',
                ].map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal="" style={staggerDelay(1, 80)} className="bg-panel p-6 sm:p-8">
              <div className="flex items-center gap-2.5">
                <LockIcon className="h-4 w-4 text-accent" />
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink">
                  Not used for click analytics
                </h3>
              </div>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-muted">
                {[
                  'Raw IP addresses',
                  'Advertising cookies or third-party tracking pixels',
                  'Cross-site visitor profiles',
                  'Unique-visitor or device fingerprinting',
                ].map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-line-strong" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p data-reveal="" className="mt-4 text-xs leading-6 text-muted">
            Service logs and operational metadata are handled separately to run and secure the
            service. See the{' '}
            <Link href="/privacy" className="font-medium text-accent hover:text-accent-strong">
              Privacy Policy
            </Link>{' '}
            for the full description of what is processed and why.
          </p>
        </div>
      </section>

      <section className="border-b border-line bg-panel/60 py-20 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <SectionHeading
            reveal
            eyebrow="05 / Abuse & operations"
            title="Guardrails for running the service."
            description="Moderation, rate limiting, auditability, and operational checks are part of the same system."
          />

          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
            {ABUSE_AND_OPS.map((item, index) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  data-reveal=""
                  style={staggerDelay(index, 70)}
                  className="bg-panel p-6 sm:p-7"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/15 bg-accent-soft text-accent">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold tracking-[-0.015em]">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-6 text-muted">{item.description}</p>
                </article>
              );
            })}
          </div>

          <div
            data-reveal=""
            style={staggerDelay(2, 70)}
            className="mt-10 flex flex-col gap-4 rounded-2xl border border-line bg-panel p-6 shadow-panel sm:flex-row sm:items-center sm:justify-between sm:p-7"
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Report a concern
              </p>
              <h3 className="mt-1.5 text-lg font-semibold tracking-[-0.02em]">
                Found a suspicious link or have a security question?
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-muted">
                Report malicious links through the abuse form, or contact support directly.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <ActionLink href="/report-abuse" size="sm">
                Report abuse
              </ActionLink>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-flex items-center justify-center rounded-lg border border-line-strong bg-panel px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-canvas"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Ready when you are"
        title="Start with a workspace that keeps things separate."
        description="Create a free account, verify your email, and invite teammates with the access they need — you stay in control."
      />
    </>
  );
}
