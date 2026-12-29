import type { Metadata } from 'next';
import Link from 'next/link';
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
import { QuickShorten } from '@/components/marketing/quick-shorten';
import { Eyebrow, SectionHeading } from '@/components/marketing/section';
import { staggerDelay } from '@/lib/motion';
import { SITE_DESCRIPTION } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Short links and click counts, made simple',
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'LinkForge — Long links, made short',
    description: SITE_DESCRIPTION,
    url: '/',
  },
};

const HERO_POINTS = ['Free to use', 'No credit card needed', 'Your own private workspace'];

const QUICK_FACTS = [
  {
    label: 'Short links',
    value: 'Share-ready',
    detail: 'in a few steps',
    description:
      'Paste a long address, create your account, and get a short link that is easy to share anywhere.',
  },
  {
    label: 'Click reports',
    value: '7 / 30 / 90',
    detail: 'days at a glance',
    description:
      'See click totals and daily trends for the last week, month, or quarter — for one link or your whole workspace.',
  },
  {
    label: 'Team access',
    value: '4 roles',
    detail: 'owner to viewer',
    description:
      'Choose who can view links, create and edit them, or manage your team and settings.',
  },
  {
    label: 'Link controls',
    value: 'Expiry',
    detail: '& click limits',
    description:
      'Set an end date or a maximum number of clicks so a link stops working when you want it to.',
  },
];

const FEATURES = [
  {
    title: 'Links that keep working',
    icon: LinkIcon,
    description:
      'Short links open quickly and reliably. When someone clicks, we send them straight to your page and count the click in the background.',
  },
  {
    title: 'Share one place for your team',
    icon: UsersIcon,
    description:
      'Invite teammates to a shared workspace and choose what each person can do — view links, create and edit them, or manage the team.',
  },
  {
    title: 'Click counts without the creepiness',
    icon: ChartIcon,
    description:
      'See how many times each link was clicked and how that changes over time. We do not use advertising cookies or store raw IP addresses in click reports.',
  },
  {
    title: 'Automation when you need it',
    icon: KeyIcon,
    description:
      'Create API keys so other tools can add links and read click counts for one workspace. Keys can be limited to specific actions, set to expire, or turned off at any time.',
  },
  {
    title: 'Links that stop when they should',
    icon: ClockIcon,
    description:
      'Set an end date and time or a maximum number of clicks. Once a link is done, visitors see a clear page saying it is no longer available.',
  },
  {
    title: 'Report misuse and keep a record',
    icon: ShieldIcon,
    description:
      'Anyone can report a suspicious link for review. Owners and admins can also see a history of important changes made in their workspace.',
  },
];

const PROTECTION_RECORD = [
  { label: 'Sign-in', value: 'Email verification + session cookie' },
  { label: 'API keys', value: 'Stored as one-way hashes, shown once' },
  { label: 'Team roles', value: 'Owner / Admin / Editor / Viewer' },
  { label: 'Working links', value: 'Send visitors to your page' },
  { label: 'Unavailable links', value: "Show a clear 'no longer available' page" },
  { label: 'Click reports', value: 'Daily totals, no raw IP addresses' },
  { label: 'Change history', value: 'Important actions, hashed IP address' },
  { label: 'Abuse reports', value: 'Public form, reviewed by moderators' },
];

const STEPS = [
  {
    number: '01',
    title: 'Create your account',
    description:
      "Sign up and verify your email. We'll set up a private workspace for your links straight away.",
  },
  {
    number: '02',
    title: 'Paste your link',
    description:
      'Add the destination and, if you like, a title, your own short ending, an end date, or a click limit.',
  },
  {
    number: '03',
    title: 'Share it and check the results',
    description:
      'Copy your short link and share it anywhere. Open your dashboard to see clicks by day for the last 7, 30, or 90 days.',
  },
];

const FAQ_PREVIEW = [
  {
    question: 'Can I use my own domain?',
    answer:
      "Not yet. Short links currently use the LinkForge domain, and you can choose your own ending (alias). Connecting a custom domain isn't available yet.",
  },
  {
    question: 'How do you count clicks?',
    answer:
      "When someone clicks a working short link, they go straight to your page and we record the click in the background. We store the link, the time of the click (grouped by day in UTC), the referring website when the browser shares it, and whether it looks like a bot. We don't store raw IP addresses in click reports.",
  },
  {
    question: 'Can an API key change my team or other keys?',
    answer:
      'No. API keys can only create and manage links and read click counts for one workspace. Changing team members, managing keys, viewing the change history, and reviewing abuse reports all require signing in to the website.',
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
          className="ambient-float pointer-events-none absolute -top-40 right-[-12%] h-[460px] w-[460px] rounded-full bg-accent/10 blur-3xl"
        />
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-12 lg:pt-24">
          <div>
            <Eyebrow>Short links, made simple</Eyebrow>
            <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-[1.04] tracking-[-0.045em] text-balance sm:text-6xl lg:text-[3.95rem]">
              Long links, made{' '}
              <span className="relative inline-block text-accent">
                short
                <span
                  aria-hidden="true"
                  className="hero-underline absolute inset-x-0 -bottom-1 h-[3px] rounded-full bg-accent/35"
                />
              </span>{' '}
              and easy to share.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
              Paste a long web address, get a short link, and see how many people click it.
              LinkForge keeps your links and your team in one simple place — no technical setup
              needed.
            </p>

            <QuickShorten />

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted">
              {HERO_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CheckIcon className="h-3.5 w-3.5 shrink-0 text-accent" />
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <ActionLink href="/features" variant="secondary" size="sm">
                See what you can do
              </ActionLink>
              <p className="text-sm text-muted">
                Already have an account?{' '}
                <Link
                  href="/sign-in"
                  className="font-semibold text-accent hover:text-accent-strong"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <HeroProductPreview />
        </div>
      </section>

      <section className="border-b border-line bg-panel/60">
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
          <dl
            data-reveal=""
            className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4"
          >
            {QUICK_FACTS.map((fact) => (
              <div key={fact.label} className="bg-panel p-5 sm:p-6">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  {fact.label}
                </dt>
                <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-mono text-2xl font-semibold tracking-[-0.04em] text-ink">
                    {fact.value}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                    {fact.detail}
                  </span>
                </dd>
                <p className="mt-2.5 text-xs leading-5 text-muted">{fact.description}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <SectionHeading
            reveal
            eyebrow="What you can do"
            title="Everything you need to share a link, in one place."
            description="Create short links, see how they perform, and decide who on your team can help — without digging through settings or learning new jargon."
          />

          <div className="mt-14 space-y-20 sm:mt-16 sm:space-y-24">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
              <div data-reveal="">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                  01 / Create and manage links
                </p>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
                  Short links that are easy to keep track of.
                </h3>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
                  Give each link a name, choose your own short ending if you like, and decide when
                  it should stop working. Search and filter when your list grows.
                </p>
                <div className="mt-6">
                  <RoleCheckList
                    items={[
                      'Get a short code automatically, or pick your own ending (3 to 64 letters, numbers, hyphens, or underscores)',
                      'Set an end date and time, or a maximum number of clicks',
                      'Pause, disable, edit, or delete any link at any time',
                      "Paused, expired, or used-up links show a clear 'no longer available' page instead of redirecting",
                    ]}
                  />
                </div>
              </div>
              <div data-reveal="" style={staggerDelay(1, 80)}>
                <LinksTablePreview />
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
              <div data-reveal="" className="order-2 lg:order-1">
                <AnalyticsPreview />
              </div>
              <div data-reveal="" style={staggerDelay(1, 80)} className="order-1 lg:order-2">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                  02 / See how links perform
                </p>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
                  Know how many people click each link.
                </h3>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base sm:leading-8">
                  Open your dashboard to see click totals for the last 7, 30, or 90 days. Check the
                  whole workspace or a single link — the reports never slow down your links for
                  visitors.
                </p>
                <div className="mt-6">
                  <RoleCheckList
                    items={[
                      'Click totals and day-by-day trends for 7, 30, or 90 days',
                      'Your top five links at a glance',
                      'Every day is shown, even quiet ones with no clicks',
                      'No advertising cookies and no raw IP addresses in click reports',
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
            reveal
            eyebrow="Features"
            title="Simple to use. Solid where it counts."
            description="LinkForge handles the everyday parts of sharing links — short addresses that work, clear click counts, and simple controls for teams."
          />

          <div
            data-reveal=""
            className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3"
          >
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

          <div data-reveal="" style={staggerDelay(1)} className="mt-8 flex flex-wrap gap-3">
            <ActionLink href="/features" variant="secondary" withArrow>
              See all features
            </ActionLink>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-line bg-contrast text-on-contrast">
        <div
          aria-hidden="true"
          className="blueprint-grid-light blueprint-radial-fade pointer-events-none absolute inset-0 opacity-70"
        />
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <div data-reveal="">
            <SectionHeading
              tone="inverse"
              eyebrow="Safety and control"
              title="You stay in control of every link."
              description="Who can see your links, who can change them, and how your API keys are protected are all handled for you."
            />
            <ul className="mt-8 grid gap-3.5 text-sm leading-6 text-on-contrast/75 sm:grid-cols-2">
              {[
                'API keys are stored as one-way hashes — the full key is shown only once',
                'Team permissions are checked by our server, not just hidden in the page',
                'Rate limits protect sign-in, link creation, and other sensitive actions',
                'Activity records keep a scrambled IP address instead of the raw one',
                'Only the cookies needed to keep you signed in',
                'Anyone can report a suspicious link, and reports go to a review queue',
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <CheckIcon className="mt-1 h-3.5 w-3.5 shrink-0 text-contrast-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <ActionLink href="/security" variant="outline-inverse" withArrow>
                Read about security
              </ActionLink>
            </div>
          </div>

          <div
            data-reveal=""
            style={staggerDelay(1, 80)}
            className="rounded-2xl border border-on-contrast/15 bg-on-contrast/[0.04] p-2 backdrop-blur-sm"
          >
            <div className="rounded-xl border border-on-contrast/10 bg-contrast/60">
              <div className="flex items-center justify-between gap-3 border-b border-on-contrast/10 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-on-contrast/45">
                <span>How your link is protected</span>
                <span>linkforge</span>
              </div>
              <dl className="divide-y divide-on-contrast/10 px-4 sm:px-5">
                {PROTECTION_RECORD.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-1 py-3 font-mono text-[11px] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <dt className="uppercase tracking-[0.14em] text-on-contrast/45">{row.label}</dt>
                    <dd className="text-on-contrast/80 sm:text-right">{row.value}</dd>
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
            reveal
            eyebrow="How it works"
            title="From long link to short link in three steps."
            description="No setup project and no technical knowledge needed. Start with your own workspace and invite your team when you are ready."
          />

          <ol className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
            {STEPS.map((step, index) => (
              <li
                key={step.number}
                data-reveal=""
                style={staggerDelay(index, 80)}
                className="border-t border-ink/15 pt-5"
              >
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
          <div data-reveal="">
            <SectionHeading
              eyebrow="Questions"
              title="Common questions, answered simply."
              description="A few straight answers about what LinkForge does today — and what is still on the way."
            />
            <div className="mt-6">
              <ActionLink href="/faq" variant="secondary" withArrow>
                See all questions
              </ActionLink>
            </div>
          </div>
          <div
            data-reveal=""
            style={staggerDelay(1, 80)}
            className="rounded-2xl border border-line bg-panel shadow-panel"
          >
            <FaqList items={FAQ_PREVIEW} defaultOpenFirst />
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Ready when you are"
        title="Share your first short link in a couple of minutes."
        description="Create a free account, verify your email, and your own workspace is ready to go."
      />
    </>
  );
}
