import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type SectionTone = 'default' | 'inverse';

export function Eyebrow({
  children,
  tone = 'default',
  className,
}: {
  children: ReactNode;
  tone?: SectionTone;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'flex items-center gap-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em]',
        tone === 'inverse' ? 'text-on-contrast/60' : 'text-accent',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'eyebrow-rule h-px w-6',
          tone === 'inverse' ? 'bg-on-contrast/35' : 'bg-accent/40',
        )}
      />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = 'default',
  align = 'left',
  reveal = false,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: SectionTone;
  align?: 'left' | 'center';
  reveal?: boolean;
  className?: string;
}) {
  return (
    <div
      data-reveal={reveal ? '' : undefined}
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto flex flex-col items-center text-center',
        className,
      )}
    >
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2
        className={cn(
          'mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-balance sm:text-4xl lg:text-[2.75rem]',
          tone === 'inverse' ? 'text-on-contrast' : 'text-ink',
        )}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            'mt-4 text-sm leading-7 sm:text-base sm:leading-8',
            tone === 'inverse' ? 'text-on-contrast/65' : 'text-muted',
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
