import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface FaqEntry {
  question: string;
  answer: ReactNode;
}

export function FaqList({
  items,
  defaultOpenFirst = false,
  className,
}: {
  items: FaqEntry[];
  defaultOpenFirst?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('divide-y divide-line', className)}>
      {items.map((item, index) => (
        <details key={item.question} open={defaultOpenFirst && index === 0} className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-ink transition-colors hover:text-accent sm:px-6 sm:py-5 [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-canvas font-mono text-xs text-muted transition-[rotate,background-color,border-color,color] duration-200 ease-out group-open:rotate-45 group-open:border-accent/30 group-open:bg-accent-soft group-open:text-accent"
            >
              +
            </span>
          </summary>
          <div className="px-5 pb-5 text-sm leading-7 text-muted sm:px-6 sm:pb-6">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
