import type { TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'w-full rounded-lg border border-line-strong bg-panel px-3 py-2 text-sm text-ink shadow-control outline-none transition-[border-color,box-shadow,background-color] duration-150 ease-out placeholder:text-muted/60 hover:border-ink/30 focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:cursor-not-allowed disabled:border-line-strong disabled:bg-canvas disabled:text-muted',
        className,
      )}
      {...props}
    />
  );
}
