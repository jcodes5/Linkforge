import type { ReactNode } from 'react';

export function AuthHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
        {eyebrow}
      </p>
      <h1 className="text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-[1.75rem]">
        {title}
      </h1>
      <p className="text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}
