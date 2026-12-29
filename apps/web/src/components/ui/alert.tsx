import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type AlertTone = 'error' | 'info' | 'success';

const TONE_CLASSES: Record<AlertTone, string> = {
  error: 'border-danger/25 bg-danger/[0.04] text-danger',
  info: 'border-accent/20 bg-accent-soft/60 text-ink',
  success: 'border-success/25 bg-success/[0.05] text-success',
};

export function Alert({
  tone = 'info',
  children,
  className,
}: {
  tone?: AlertTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'motion-alert rounded-lg border px-3.5 py-3 text-sm leading-6',
        TONE_CLASSES[tone],
        className,
      )}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
