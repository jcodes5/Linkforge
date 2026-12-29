import type { ReactNode } from 'react';

type IconProps = {
  className?: string;
};

function IconBase({
  children,
  className,
}: IconProps & {
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </IconBase>
  );
}

export function SpinnerIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M21 12a9 9 0 1 1-6.22-8.56" />
    </IconBase>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m5 12.5 4.2 4.2L19 6.8" />
    </IconBase>
  );
}

export function LinkIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M10 13a5 5 0 0 0 7.54.54l2.12-2.12a5 5 0 0 0-7.07-7.07l-1.21 1.21" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-2.12 2.12a5 5 0 0 0 7.07 7.07l1.21-1.21" />
    </IconBase>
  );
}

export function ShieldIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M12 3 4.5 6v5.3c0 4.4 3 8.4 7.5 9.7 4.5-1.3 7.5-5.3 7.5-9.7V6L12 3Z" />
      <path d="m9 12 2.1 2.1L15.2 10" />
    </IconBase>
  );
}

export function ChartIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M4 19h16" />
      <path d="M7 16v-5" />
      <path d="M12 16V7" />
      <path d="M17 16v-8" />
    </IconBase>
  );
}

export function KeyIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="8" cy="15" r="3.5" />
      <path d="m10.5 12.5 8.5-8.5" />
      <path d="m15.5 7.5 2.5 2.5" />
      <path d="m18 5 2 2" />
    </IconBase>
  );
}

export function LayersIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </IconBase>
  );
}

export function UsersIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.5a3 3 0 0 1 0 5" />
      <path d="M17 14.2a5.5 5.5 0 0 1 3.5 4.8" />
    </IconBase>
  );
}

export function ClockIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </IconBase>
  );
}

export function LockIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </IconBase>
  );
}

export function GlobeIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.8 12h16.4" />
      <path d="M12 3.5c2.2 2.4 3.2 5.2 3.2 8.5S14.2 18.1 12 20.5" />
      <path d="M12 3.5C9.8 5.9 8.8 8.7 8.8 12s1 6.1 3.2 8.5" />
    </IconBase>
  );
}

export function TerminalIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="m7.5 9.5 2.8 2.5-2.8 2.5" />
      <path d="M12.5 15h4" />
    </IconBase>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </IconBase>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </IconBase>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </IconBase>
  );
}

export function SunIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2" />
      <path d="M12 19.3v2.2" />
      <path d="m4.9 4.9 1.6 1.6" />
      <path d="m17.5 17.5 1.6 1.6" />
      <path d="M2.5 12h2.2" />
      <path d="M19.3 12h2.2" />
      <path d="m4.9 19.1 1.6-1.6" />
      <path d="m17.5 6.5 1.6-1.6" />
    </IconBase>
  );
}

export function MoonIcon({ className }: IconProps) {
  return (
    <IconBase className={className}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </IconBase>
  );
}
