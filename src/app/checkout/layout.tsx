import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Send a Request',
  description:
    'Send Jupiter BD a product request: no payment is taken on this site and nothing is shipped.',
  // Utility route: crawlable so Google can read this noindex tag, never indexed.
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
