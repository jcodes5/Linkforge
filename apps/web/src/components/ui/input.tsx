import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full min-w-0 rounded-lg border border-line-strong bg-panel px-3 py-2 text-sm text-ink shadow-[0_1px_1px_rgba(20,22,26,0.03)] outline-none transition placeholder:text-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted',
        className,
      )}
      {...props}
    />
  );
}
