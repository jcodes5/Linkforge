import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: {
    default: 'Links',
    template: `%s · ${SITE_NAME}`,
  },
};

export default function LinksLayout({ children }: { children: ReactNode }) {
  return children;
}
