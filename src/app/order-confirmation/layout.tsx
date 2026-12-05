import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Request Received',
  description: 'Your Jupiter BD request has been recorded — no payment has been taken.',
  // Utility route: crawlable so Google can read this noindex tag,
  // never indexed and its links never followed.
  robots: { index: false, follow: false },
};

export default function OrderConfirmationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
