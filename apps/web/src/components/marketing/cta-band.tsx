import { ActionLink } from '@/components/marketing/action-link';
import { Eyebrow } from '@/components/marketing/section';

export function CtaBand({
  eyebrow = 'Get started',
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <section className="relative overflow-hidden border-t border-line bg-contrast text-on-contrast">
      <div
        aria-hidden="true"
        className="blueprint-grid-light blueprint-radial-fade pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="ambient-float pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
      />
      <div
        data-reveal=""
        className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="max-w-2xl">
          <Eyebrow tone="inverse">{eyebrow}</Eyebrow>
          <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-balance sm:text-5xl">
            {title}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-on-contrast/65 sm:text-base sm:leading-8">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ActionLink href="/sign-up" variant="inverse" withArrow>
            Create a free account
          </ActionLink>
          <ActionLink href="/sign-in" variant="outline-inverse">
            Sign in
          </ActionLink>
        </div>
      </div>
    </section>
  );
}
