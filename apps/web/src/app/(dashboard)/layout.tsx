import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: {
    default: 'Dashboard',
    template: `%s · ${SITE_NAME}`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
