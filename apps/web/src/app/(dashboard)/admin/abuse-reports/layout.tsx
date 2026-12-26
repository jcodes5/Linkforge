import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Abuse queue',
};

export default function AbuseReportsLayout({ children }: { children: ReactNode }) {
  return children;
}
