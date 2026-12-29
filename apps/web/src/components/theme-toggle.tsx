'use client';

import { MoonIcon, SunIcon } from '@/components/marketing/icons';
import { useTheme } from '@/components/theme-provider';
import { cn } from '@/lib/cn';

export function ThemeToggle({
  tone = 'default',
  className,
}: {
  tone?: 'default' | 'inverse';
  className?: string;
}) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        'pressable inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-[color,background-color,border-color,transform] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2',
        tone === 'inverse'
          ? 'border-on-contrast/15 bg-on-contrast/[0.06] text-on-contrast/75 hover:border-on-contrast/30 hover:bg-on-contrast/10 hover:text-on-contrast focus-visible:outline-on-contrast'
          : 'border-line-strong bg-panel text-ink hover:border-ink/30 hover:bg-canvas focus-visible:outline-accent',
        className,
      )}
    >
      <span className="relative h-4 w-4" aria-hidden="true">
        <SunIcon className="absolute inset-0 h-4 w-4 rotate-90 scale-50 opacity-0 transition-[rotate,scale,opacity] duration-300 ease-out dark:rotate-0 dark:scale-100 dark:opacity-100" />
        <MoonIcon className="absolute inset-0 h-4 w-4 rotate-0 scale-100 opacity-100 transition-[rotate,scale,opacity] duration-300 ease-out dark:-rotate-90 dark:scale-50 dark:opacity-0" />
      </span>
      <span className="sr-only">
        <span className="dark:hidden">Switch to dark mode</span>
        <span className="hidden dark:inline">Switch to light mode</span>
      </span>
    </button>
  );
}
