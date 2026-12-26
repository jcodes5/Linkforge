import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRightIcon } from '@/components/marketing/icons';
import { cn } from '@/lib/cn';

type ActionLinkVariant = 'primary' | 'secondary' | 'inverse' | 'outline-inverse';
type ActionLinkSize = 'sm' | 'md';

const VARIANT_CLASSES: Record<ActionLinkVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-strong focus-visible:outline-accent',
  secondary:
    'border border-line-strong bg-panel text-ink hover:border-ink/40 hover:bg-canvas focus-visible:outline-accent',
  inverse: 'bg-canvas text-ink hover:bg-white focus-visible:outline-canvas',
  'outline-inverse':
    'border border-canvas/30 text-canvas hover:border-canvas/70 hover:bg-canvas/10 focus-visible:outline-canvas',
};

const SIZE_CLASSES: Record<ActionLinkSize, string> = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
};

export function ActionLink({
  href,
  children,
  variant = 'primary',
  size = 'md',
  withArrow = false,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: ActionLinkVariant;
  size?: ActionLinkSize;
  withArrow?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
      {withArrow ? <ArrowRightIcon className="h-3.5 w-3.5" /> : null}
    </Link>
  );
}
