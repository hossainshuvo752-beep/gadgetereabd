import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search Jupiter BD articles and products.',
  // Utility route: crawlable so Google can read this noindex tag,
  // never indexed and its links never followed.
  robots: { index: false, follow: false },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
