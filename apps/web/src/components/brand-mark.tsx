import Link from 'next/link';
import { cn } from '@/lib/cn';

type BrandTone = 'default' | 'inverse';

export function BrandMark({
  className,
  tone = 'default',
}: {
  className?: string;
  tone?: BrandTone;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]',
        tone === 'inverse' ? 'bg-on-contrast text-contrast' : 'bg-ink text-canvas',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]">
        <path
          d="M10 13a5 5 0 0 0 7.54.54l2.12-2.12a5 5 0 0 0-7.07-7.07l-1.21 1.21"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 11a5 5 0 0 0-7.54-.54l-2.12 2.12a5 5 0 0 0 7.07 7.07l1.21-1.21"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={cn(
          'absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full ring-2',
          tone === 'inverse' ? 'bg-contrast-accent' : 'bg-accent',
          tone === 'inverse' ? 'ring-contrast' : 'ring-canvas',
        )}
      />
    </span>
  );
}

export function BrandLockup({
  href = '/',
  tone = 'default',
  className,
}: {
  href?: string;
  tone?: BrandTone;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-md text-lg font-semibold tracking-[-0.02em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
        tone === 'inverse' ? 'text-on-contrast' : 'text-ink',
        className,
      )}
    >
      <BrandMark tone={tone} />
      <span>LinkForge</span>
    </Link>
  );
}
