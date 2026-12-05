import type { Metadata } from 'next';

/**
 * /free-order metadata. This route had NO title of its own before — it
 * inherited the root layout's site-wide title. It is a request form for
 * estimated-price products, not a product page: no payment is taken and
 * nothing is shipped, so the copy says so.
 *
 * Utility route: crawlable (not blocked in robots.txt) so Google can read
 * this noindex tag in the server-rendered HTML, never indexed and its
 * links never followed.
 */
export const metadata: Metadata = {
  title: 'Request Product Details',
  description:
    'Ask Jupiter BD about a product whose Bangladesh price is not confirmed yet — this is a request, not a purchase, and no payment is taken.',
  robots: { index: false, follow: false },
};

export default function FreeOrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
