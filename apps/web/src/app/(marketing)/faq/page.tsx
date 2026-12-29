import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand } from '@/components/marketing/cta-band';
import { FaqList, type FaqEntry } from '@/components/marketing/faq-list';
import { Eyebrow } from '@/components/marketing/section';
import { staggerDelay } from '@/lib/motion';
import { SUPPORT_EMAIL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Simple answers about LinkForge accounts, short links, click counts, team roles, API keys, privacy, and reporting.',
  alternates: { canonical: '/faq' },
  openGraph: {
    title: 'FAQ · LinkForge',
    description:
      'Simple answers about LinkForge accounts, short links, click counts, team roles, API keys, privacy, and reporting.',
    url: '/faq',
  },
};

const FAQ_GROUPS: Array<{ id: string; number: string; title: string; items: FaqEntry[] }> = [
  {
    id: 'getting-started',
    number: '01',
    title: 'Getting started',
    items: [
      {
        question: 'What do I get when I create an account?',
        answer:
          'Registration creates your account and provisions a personal workspace where you are the owner. You must verify your email address before you can sign in.',
      },
      {
        question: 'Is LinkForge free to use?',
        answer:
          'LinkForge is currently free to use. Billing and paid plans are not implemented in the product today. If paid features are introduced later, pricing and terms will be shown before any purchase.',
      },
      {
        question: 'Are custom domains available?',
        answer:
          'Not yet. Short links currently use the LinkForge platform domain and support generated or custom aliases. Custom-domain verification and management are not implemented.',
      },
    ],
  },
  {
    id: 'links',
    number: '02',
    title: 'Links & redirects',
    items: [
      {
        question: 'How are short codes chosen?',
        answer:
          'New links get a generated seven-character Base62 code by default. You can provide a custom alias of 3 to 64 letters, numbers, underscores, or hyphens. Aliases are unique per domain and case-sensitive, and reserved words such as api, admin, dashboard, or r cannot be used.',
      },
      {
        question: 'Can I edit a link after creating it?',
        answer:
          'Yes. You can change the destination URL, title, status, expiry time, and click limit. The short code itself is fixed once the link is created.',
      },
      {
        question: 'What happens when a link expires or hits its click limit?',
        answer:
          'Active links return 302 Found and redirect to the destination. Expired, paused, disabled, and limit-exhausted links return 410 Gone instead. Unknown short codes return 404 Not Found.',
      },
      {
        question: 'Does pausing a link delete it?',
        answer:
          'No. Pausing or disabling keeps the link in your workspace so you can edit or reactivate it later. While paused or disabled, it returns 410 Gone to visitors. Deleting removes it from the active link library.',
      },
    ],
  },
  {
    id: 'analytics',
    number: '03',
    title: 'Analytics & privacy',
    items: [
      {
        question: 'Which analytics ranges are available?',
        answer:
          'Workspace and per-link analytics support 7-, 30-, and 90-day windows. Totals and daily series are aggregated by UTC day with missing dates zero-filled. Workspace analytics also lists the top five links in the selected range.',
      },
      {
        question: 'How are clicks recorded?',
        answer:
          'A successful redirect publishes a click job to a queue without blocking the response. A worker persists each event idempotently and updates daily aggregates. Click events record workspace and link identifiers, event time, referring hostname when available, and a bot flag.',
      },
      {
        question: 'Are unique visitors or device breakdowns available?',
        answer:
          'Not yet. Current analytics cover click totals, UTC daily series, top links, and per-link trends. Unique visitors, geography, device breakdowns, and exports are not implemented.',
      },
      {
        question: 'Do you use tracking cookies?',
        answer:
          'No. Signed-in users receive a strictly necessary session cookie to keep them signed in. LinkForge does not use advertising cookies or third-party tracking pixels.',
      },
    ],
  },
  {
    id: 'workspaces',
    number: '04',
    title: 'Workspaces & access',
    items: [
      {
        question: 'What can each workspace role do?',
        answer:
          'Owners manage everything, including workspace deletion. Admins manage links, members, API keys, workspace settings, and audit logs. Editors create and manage links and view analytics. Viewers have read-only access to links and analytics.',
      },
      {
        question: 'How do workspace invitations work?',
        answer:
          'Owners and admins can invite people as admin, editor, or viewer. Invitations expire after seven days and are bound to the invited email address. Accepting requires signing in with a verified account matching that email. Accepted, expired, and revoked invitations cannot be reused.',
      },
      {
        question: 'Can I transfer workspace ownership?',
        answer:
          'Not yet. Owner membership is immutable and ownership transfer is not implemented. You can change other members’ roles or remove them when the role-rank rules allow it.',
      },
      {
        question: 'Who can see audit logs?',
        answer:
          'Workspace owners and admins can review audit events for link, member, invitation, and API key activity in the dashboard. Audit records store a keyed hash of the IP address rather than the raw address.',
      },
    ],
  },
  {
    id: 'api-keys',
    number: '05',
    title: 'API keys',
    items: [
      {
        question: 'What can an API key access?',
        answer:
          'Keys can grant links read, create, update, delete, and analytics read. They are bound to a single workspace and can only reach that workspace’s link and analytics routes. Member management, key management, audit logs, workspace settings, and moderation require a verified browser session.',
      },
      {
        question: 'How are API keys stored?',
        answer:
          'Keys use the format lf_live_<lookup>.<secret>. The raw secret is returned once at creation. PostgreSQL stores the lookup prefix and a SHA-256 hash of the full key; raw keys are never written to logs or audit metadata.',
      },
      {
        question: 'Can I expire or revoke a key?',
        answer:
          'Yes. You can set an optional expiration in the future when creating a key, and revoke any key at any time from the dashboard. Revocation is immediate and idempotent, and expired or revoked keys are rejected.',
      },
      {
        question: 'Is there a rate limit on API keys?',
        answer:
          'Yes. Requests using an API key count against the global IP-based API limit and a dedicated per-key limit (120 requests per minute by default), plus the per-key link-creation throttle.',
      },
    ],
  },
  {
    id: 'abuse',
    number: '06',
    title: 'Abuse & support',
    items: [
      {
        question: 'How do I report a suspicious short link?',
        answer: (
          <>
            Use the{' '}
            <Link href="/report-abuse" className="font-medium text-accent hover:text-accent-strong">
              abuse reporting form
            </Link>
            . Include the full short URL, a reason such as phishing, malware, or spam, and any
            helpful details. Providing your email is optional. Submissions are rate limited and
            reviewed by the moderation team.
          </>
        ),
      },
      {
        question: 'What happens after I submit a report?',
        answer:
          'You receive a reference ID and status. Reports that reference a platform short link are matched to the link and workspace for review. Moderation is restricted to allowlisted verified administrators, and closing a report requires resolution notes.',
      },
      {
        question: 'How do I contact support?',
        answer: (
          <>
            Email{' '}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-medium text-accent hover:text-accent-strong"
            >
              {SUPPORT_EMAIL}
            </a>{' '}
            for account or product questions. For urgent safety issues involving a short link, use
            the abuse report form and avoid interacting with the destination.
          </>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="blueprint-grid blueprint-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
          <Eyebrow>FAQ</Eyebrow>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.04] tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl">
            Questions, answered plainly.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            What LinkForge does today, how short links and click counts work, and what is still on
            the way.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <Link
              href="/features"
              className="pressable inline-flex items-center rounded-lg border border-line-strong bg-panel px-4 py-2 font-medium text-ink transition-[border-color,background-color,transform] duration-150 ease-out hover:border-ink/40"
            >
              See features
            </Link>
            <Link
              href="/security"
              className="pressable inline-flex items-center rounded-lg border border-line-strong bg-panel px-4 py-2 font-medium text-ink transition-[border-color,background-color,transform] duration-150 ease-out hover:border-ink/40"
            >
              How we keep things safe
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
              Jump to
            </p>
            <nav
              aria-label="FAQ sections"
              className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1"
            >
              {FAQ_GROUPS.map((group) => (
                <a
                  key={group.id}
                  href={`#${group.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  <span className="font-mono text-[10px] tracking-[0.12em] text-accent">
                    {group.number}
                  </span>
                  {group.title}
                </a>
              ))}
            </nav>

            <div className="mt-6 hidden rounded-xl border border-line bg-panel/70 p-4 lg:block">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Still unsure?
              </p>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="mt-1.5 block break-all text-xs font-medium text-accent hover:text-accent-strong"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </aside>

          <div className="min-w-0 space-y-14">
            {FAQ_GROUPS.map((group, index) => (
              <section
                key={group.id}
                id={group.id}
                data-reveal=""
                style={staggerDelay(index, 70)}
                className="scroll-mt-24"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-accent">
                    {group.number}
                  </span>
                  <h2 className="text-2xl font-semibold tracking-[-0.03em]">{group.title}</h2>
                </div>
                <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-panel shadow-panel">
                  <FaqList items={group.items} />
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Ready when you are"
        title="Share your first short link in a couple of minutes."
        description="Create a free account, verify your email, and start with your own workspace. Invite your team when you are ready."
      />
    </>
  );
}
