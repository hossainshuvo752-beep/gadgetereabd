import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/siteUrl';
import { DEFAULT_OG_IMAGE } from '@/lib/siteOgImage';
import AdSenseScript from '@/components/AdSenseScript';

/**
 * Listing-page metadata for /quick-look. Worded to cover the WHOLE catalog
 * (phones, laptops, audio, accessories, appliances) rather than phones only,
 * and to match how these pages are actually searched: the price-lookup
 * phrase carries the year and the catalogue name. Title/description mirror
 * to og:/twitter: exactly as the Home page does so a shared link renders
 * identically.
 *
 * Route group: this layout covers ONLY the index page. Product pages under
 * /quick-look/[slug] define their own metadata, and keep the AdSense loader
 * out of thin noindex car pages.
 */
const LISTING_TITLE = 'Phone & Gadget Prices in Bangladesh 2026: Quick Look';
const LISTING_DESCRIPTION =
  'Prices, specs and buying guides for phones, laptops, audio and smart-home gadgets in Bangladesh, with official and estimated prices.';

export const metadata: Metadata = {
  // Absolute: the 52-char title would break the 60-char budget once the
  // root layout appended " | Jupiter BD".
  title: { absolute: LISTING_TITLE },
  description: LISTING_DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/quick-look` },
  openGraph: {
    title: LISTING_TITLE,
    description: LISTING_DESCRIPTION,
    url: `${SITE_URL}/quick-look`,
    images: [{ ...DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: LISTING_TITLE,
    description: LISTING_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default function QuickLookListingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Content route (the Quick Look INDEX only) — carries the AdSense
          loader. It lives in this (listing) route group on purpose: the
          product pages under /quick-look/[slug] do NOT inherit it, because
          a thin car page (noindex, see Product.quickLookNoindex) must not
          load AdSense. Those pages render the loader themselves only when
          they are indexable (src/app/quick-look/[slug]/page.tsx). */}
      <AdSenseScript />
      {children}
    </>
  );
}
