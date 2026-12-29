import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'w-full min-w-0 rounded-lg border border-line-strong bg-panel px-3 py-2 text-sm text-ink shadow-control transition-[border-color,box-shadow,background-color] duration-150 ease-out hover:border-ink/30 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:cursor-not-allowed disabled:border-line-strong disabled:bg-canvas disabled:text-muted',
        className,
      )}
      {...props}
    />
  );
}
