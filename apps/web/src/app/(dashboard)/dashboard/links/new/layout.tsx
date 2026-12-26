import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'New link',
};

export default function NewLinkLayout({ children }: { children: ReactNode }) {
  return children;
}
