import type { Metadata } from 'next';
import { ActionLink } from '@/components/marketing/action-link';
import { CtaBand } from '@/components/marketing/cta-band';
import { FaqList } from '@/components/marketing/faq-list';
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
  HeroProductPreview,
  LinksTablePreview,
  RoleCheckList,
} from '@/components/marketing/product-preview';
import { Eyebrow, SectionHeading } from '@/components/marketing/section';
import { SITE_DESCRIPTION } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Short links, forged for clarity and control',
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'LinkForge — Short links, forged for clarity and control',
    description: SITE_DESCRIPTION,
    url: '/',
  },
};

const HERO_POINTS = [
  'Personal workspace on sign-up',
  'Verified email sessions',
  'No credit card required',
];

const SPECS = [
  {
    label: 'Redirect path',
    value: '302',
    detail: 'cache-first',
    description: 'Redis cache with PostgreSQL fallback and automatic invalidation on updates.',
  },
  {
    label: 'Analytics windows',
    value: '7/30/90',
    detail: 'UTC days',
    description: 'Zero-filled daily series, workspace totals, and top links per range.',
  },
  {
    label: 'Workspace roles',
    value: '4',
    detail: 'owner → viewer',
    description: 'Server-enforced permissions across links, members, keys, and audit logs.',
  },
  {
    label: 'API key storage',
    value: 'SHA-256',
    detail: 'hash only',
    description: 'Secrets are shown once, scoped to links and analytics, and revocable.',
  },
];

const FEATURES = [
  {
    title: 'Dependable redirects',
    icon: LinkIcon,
    description:
      'Active links resolve from a Redis cache with PostgreSQL as the source of truth. Redirects return 302 without waiting for analytics writes.',
  },
  {
    title: 'Role-aware workspaces',
    icon: UsersIcon,
    description:
      'Membership-based tenancy with owner, admin, editor, and viewer roles enforced on the server for every workspace route.',
  },
  {
    title: 'Privacy-conscious analytics',
    icon: ChartIcon,
    description:
      'Track 7-, 30-, and 90-day click totals and daily trends without advertising cookies or raw IP addresses in click analytics.',
  },
  {
    title: 'Scoped API keys',
    icon: KeyIcon,
    description:
      'Issue keys limited to link and analytics scopes, bound to one workspace, with optional expiry, last-used timestamps, and immediate revocation.',
  },
  {
    title: 'Expiry and click limits',
    icon: ClockIcon,
    description:
      'Set a link to expire at a timestamp or after a maximum number of clicks. Limited links are claimed atomically before redirecting.',
  },
  {
    title: 'Abuse reporting and audit',
    icon: ShieldIcon,
    description:
      'A public abuse form feeds a moderation queue, while owners and admins can review privileged actions in the workspace audit log.',
  },
];

const SECURITY_RECORD = [
  { label: 'Sessions', value: 'Verified email · session cookie' },
  { label: 'API keys', value: 'SHA-256 hashed · shown once' },
  { label: 'Roles', value: 'Owner / Admin / Editor / Viewer' },
  { label: 'Redirects', value: '302 Found · 410 Gone when unavailable' },
  { label: 'Analytics', value: 'UTC daily · no raw IP addresses' },
  { label: 'Audit', value: 'Privileged actions · keyed IP hash' },
  { label: 'Abuse', value: 'Public reports · allowlisted moderators' },
];

const STEPS = [
  {
    number: '01',
    title: 'Create your workspace',
    description:
      'Sign up and verify your email. A personal workspace is provisioned automatically, ready for your first links and teammates.',
  },
  {
    number: '02',
    title: 'Forge a link',
    description:
      'Paste a destination, add an optional title, pick a custom alias, and set an expiry or click limit if the link should not live forever.',
  },
  {
    number: '03',
    title: 'Measure and govern',
    description:
      'Redirects are served cache-first while successful clicks are queued for idempotent processing, keeping analytics accurate and fast.',
  },
];

const FAQ_PREVIEW = [
  {
    question: 'Are custom domains supported?',
    answer:
      'Not yet. Links currently use the LinkForge platform domain, with generated or custom aliases. Custom-domain verification is not implemented in the product today.',
  },
  {
    question: 'How are clicks recorded?',
    answer:
      'A successful redirect publishes a click job without blocking the response. The worker persists each event idempotently and updates UTC daily aggregates. Click analytics store link and workspace identifiers, event time, referring hostname, and a bot flag — not raw IP addresses.',
  },
  {
    question: 'Can API keys manage members or other keys?',
    answer:
      'No. API keys are limited to link and analytics scopes and are bound to a single workspace. Managing API keys, members, workspace settings, audit logs, and moderation always requires a verified browser session.',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="blueprint-grid blueprint-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-[-12%] h-[460px] w-[460px] rounded-full bg-accent/10 blur-3xl"
        />
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-12 lg:pt-24">
          <div>
            <Eyebrow>URL shortening for teams</Eyebrow>
            <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-balance sm:text-6xl lg:text-[4.1rem]">
              Short links, <span className="text-accent">forged</span> for clarity and control.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              LinkForge gives teams one controlled place to create, govern, and measure short links
              — with server-enforced workspace roles, scoped API keys, and privacy-conscious click
              analytics.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ActionLink href="/sign-up" withArrow>
                Start with a free workspace
              </ActionLink>
              <ActionLink href="/features" variant="secondary">
                Explore features
              </ActionLink>
            </div>

            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted">
              {HERO_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CheckIcon className="h-3.5 w-3.5 shrink-0 text-accent" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <HeroProductPreview />
        </div>
      </section>

      <section className="border-b border-line bg-panel/60">
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {SPECS.map((spec) => (
              <div key={spec.label} className="bg-panel p-5 sm:p-6">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  {spec.label}
                </dt>
                <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-mono text-2xl font-semibold tracking-[-0.04em] text-ink">
                    {spec.value}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                    {spec.detail}
                  </span>
                </dd>
                <p className="mt-2.5 text-xs leading-5 text-muted">{spec.description}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <SectionHeading
            eyebrow="Inside the workspace"
            title="A control plane for every link you share."
            description="Create links with generated or custom aliases, set expiry and click limits, and see exactly how each one performs — without leaving the workspace."
          />

          <div className="mt-14 space-y-20 sm:mt-16 sm:space-y-24">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                  01 / Link operations
                </p>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
                  Links that stay under control.
                </h3>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
                  Every link belongs to a workspace with a short code, destination, title, status,
                  expiry, and click limit. Search and state filters make a large link library easy
                  to scan.
                </p>
                <div className="mt-6">
                  <RoleCheckList
                    items={[
                      'Generated 7-character codes or custom aliases from 3 to 64 characters',
                      'Optional expiry timestamps and maximum click limits, enforced on redirect',
                      'Pause, disable, edit, or soft-delete links; filter by state and search titles',
                      'Expired, disabled, and limit-exhausted links return 410 Gone',
                    ]}
                  />
                </div>
              </div>
              <LinksTablePreview />
            </div>

            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
              <div className="order-2 lg:order-1">
                <AnalyticsPreview />
              </div>
              <div className="order-1 lg:order-2">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                  02 / Measurement
                </p>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
                  Click trends without the tracking sprawl.
                </h3>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
                  Analytics are built for decisions, not surveillance. See how links perform across
                  a selected window and drill into a single link without loading the redirect path.
                </p>
                <div className="mt-6">
                  <RoleCheckList
                    items={[
                      '7-, 30-, and 90-day windows aggregated by UTC day',
                      'Workspace totals, top five links, and per-link trend series',
                      'Zero-filled daily series so quiet days are visible, not hidden',
                      'Click jobs processed asynchronously and persisted idempotently',
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-panel/60">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <SectionHeading
            eyebrow="Capabilities"
            title="Everything a shared link needs. Nothing it doesn't."
            description="LinkForge focuses on the operational essentials: reliable redirects, clear ownership, real access control, and measurement you can explain to your team."
          />

          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <article key={feature.title} className="bg-panel p-6 sm:p-7">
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

          <div className="mt-8 flex flex-wrap gap-3">
            <ActionLink href="/features" variant="secondary" withArrow>
              See the full feature breakdown
            </ActionLink>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-line bg-ink text-canvas">
        <div
          aria-hidden="true"
          className="blueprint-grid-light blueprint-radial-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <div>
            <SectionHeading
              tone="inverse"
              eyebrow="Security & governance"
              title="Control is built into the link."
              description="Access rules, key storage, rate limits, and audit records are part of the product — not settings you have to assemble."
            />
            <ul className="mt-8 grid gap-3.5 text-sm leading-6 text-canvas/75 sm:grid-cols-2">
              {[
                'API keys stored as SHA-256 hashes',
                'Server-enforced workspace roles',
                'Redis-backed rate limits on sensitive routes',
                'Keyed IP hashes in audit records',
                'Necessary session cookies only',
                'Public abuse reports with a moderation queue',
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <CheckIcon className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <ActionLink href="/security" variant="outline-inverse" withArrow>
                Read the security overview
              </ActionLink>
            </div>
          </div>

          <div className="rounded-2xl border border-canvas/15 bg-canvas/[0.04] p-2 backdrop-blur-sm">
            <div className="rounded-xl border border-canvas/10 bg-ink/60">
              <div className="flex items-center justify-between gap-3 border-b border-canvas/10 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-canvas/45">
                <span>Control record</span>
                <span>linkforge / platform</span>
              </div>
              <dl className="divide-y divide-canvas/10 px-4 sm:px-5">
                {SECURITY_RECORD.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-1 py-3 font-mono text-[11px] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <dt className="uppercase tracking-[0.14em] text-canvas/45">{row.label}</dt>
                    <dd className="text-canvas/80 sm:text-right">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <SectionHeading
            eyebrow="How it works"
            title="From long URL to measured click in three steps."
            description="No migration project and no redirect chain to untangle. Start with a personal workspace and expand when your team is ready."
          />

          <ol className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
            {STEPS.map((step) => (
              <li key={step.number} className="border-t border-ink/15 pt-5">
                <span className="font-mono text-xs font-medium tracking-[0.16em] text-accent">
                  {step.number}
                </span>
                <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-7 text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-b border-line bg-panel/60">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Questions"
              title="Answers before you forge."
              description="A few straight answers about what LinkForge does today — and what is still on the roadmap."
            />
            <div className="mt-6">
              <ActionLink href="/faq" variant="secondary" withArrow>
                Read all FAQs
              </ActionLink>
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-panel shadow-panel">
            <FaqList items={FAQ_PREVIEW} defaultOpenFirst />
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Start forging"
        title="Give every link a clear owner and a measurable path."
        description="Create a free workspace, verify your email, and have your first short link ready in a couple of minutes."
      />
    </>
  );
}
