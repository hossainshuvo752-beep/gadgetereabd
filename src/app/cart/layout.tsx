import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Your List',
  description: 'Review the products on your Jupiter BD list before sending a request.',
  // Utility route: crawlable (not blocked in robots.txt) so Google can
  // read this noindex tag in the server HTML, never indexed or followed.
  robots: { index: false, follow: false },
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
