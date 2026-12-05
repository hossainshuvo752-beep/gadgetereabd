import React from 'react';
import Link from 'next/link';
import WhyTrustUs from '@/components/WhyTrustUs';
import AdSenseScript from '@/components/AdSenseScript';

// Honest stats only — no fabricated review/reader counts.
const STATS = [
  { value: 'Est. 2026', label: 'Founded for Bangladeshi readers' },
  { value: '🇧🇩', label: 'Focused on the Bangladesh market' },
  { value: 'বাংলা + EN', label: 'Selected guides carry a Bangla summary' },
  { value: 'Sourced', label: 'Specs checked against manufacturer data' },
];

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us — Who We Are & Why You Can Trust Us',
  description:
    'Jupiter BD is an independent source for gadget prices, specs, guides and buying advice in Bangladesh \u2014 no paid placements, with selected guides in Bangla.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <section className="min-h-[calc(100vh-64px)] bg-bg-light">
      {/* Content route — carries the AdSense loader. */}
      <AdSenseScript />
      {/* Heading + tagline — own wrapper; container classes are byte-identical
          to the content wrapper below, so left edges align exactly */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <h1 className="text-3xl font-bold text-text-heading mb-2">About Jupiter BD</h1>
        <p className="text-text-body mb-8">
          Bangladesh&apos;s honest source for gadget reviews, guides, and buying advice.
        </p>
      </div>

      {/* Story card + stats — same container classes as the heading wrapper above
          (py-12 was split into pt-12/pb-12; horizontal classes identical).
          pb-8: bottom spacing before the trust section — stats have no extra
          margin, so the stats→"Why Trust" gap stays ~64px on mobile instead of
          the original 128px triple-stack. */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        {/* Mission/story — full width box (stacked layout; the earlier
            side-by-side story+stats grid was reverted per user decision) */}
        <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-bold text-text-heading mb-4">Our Story</h2>
          <p className="text-text-body leading-relaxed mb-4">
            Jupiter BD started because buying a laptop or phone in Bangladesh shouldn&apos;t feel like
            guesswork. Market prices shift from shop to shop, spec sheets get lost in translation,
            and sponsored posts drown out the honest voices. We&apos;re here to fix that — with
            reviews, guides, and buying advice written for Bangladeshi readers, not copied from
            foreign sites.
          </p>
          <p className="text-text-body leading-relaxed mb-4">
            In our first phase we&apos;re focused on what most of our readers actually buy and use
            every day: PCs, laptops, and everything Windows — from budget student laptops to
            programming and gaming builds. Our main guides are in English, and selected guides add a
            short Bangla summary for readers who prefer it.
          </p>
          <p className="text-text-body leading-relaxed">
            Where we test a product ourselves, we say so. Otherwise our guides are based on
            manufacturer specifications and market research, with prices checked against
            Bangladeshi retailers and the date of the check recorded on the page. We don&apos;t
            run paid placements or sponsored &ldquo;reviews,&rdquo; and brands can&apos;t buy a
            verdict here. If the specs or the price don&apos;t hold up, we say so.
          </p>
        </div>

        {/* Stats row (honest facts only) — single 4-across row on md+,
            stacking to 2 columns on small screens. No bottom margin: the
            wrapper's pb-8 + the trust section's own top padding form the gap. */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="bg-text-on-dark border border-text-heading/10 rounded-lg p-4 text-center"
            >
              <div className="text-xl font-bold text-accent mb-1">{stat.value}</div>
              <div className="text-xs text-text-body">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Same trust points as the homepage — imported, never duplicated */}
      <WhyTrustUs />

      {/* CTA — same container as WhyTrustUs so the edges align with the trust row.
          pb-12 (padding, not margin — margins can collapse through the section)
          matches the homepage's last-section→footer rhythm exactly
          (48px here + 64px main padding = 112px), instead of the original
          excessive pb-24 (160px total). */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-bg-dark rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-text-on-dark mb-2">
            Ready for your next gadget decision?
          </h2>
          <p className="text-text-on-dark/70 mb-6">
            Read our latest guides, or check current prices — no sponsored nonsense, ever.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/blog"
              className="px-6 py-2.5 bg-accent text-text-on-dark font-medium rounded-md hover:bg-accent-hover transition-colors"
            >
              Explore the Blog →
            </Link>
            <Link
              href="/shop"
              className="px-6 py-2.5 border border-text-on-dark/30 text-text-on-dark font-medium rounded-md hover:bg-text-on-dark/10 transition-colors"
            >
              Browse Current Prices
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
