import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { posts } from '@/lib/posts';
import { products } from '@/lib/products';
import ArticleCard from '@/components/ArticleCard';
import AdSenseScript from '@/components/AdSenseScript';

/**
 * /category/cars is noindex (and absent from sitemap.xml) until at least
 * three car Quick Look pages are indexable — one car post and no indexed
 * car page is a thin dead end. Car pages become indexable when they gain a
 * full guide (see memory.md rule), so this check re-evaluates itself.
 */
const MIN_INDEXABLE_CARS = 3;

function indexableCarPages(): number {
  return products.filter(
    (p) => p.topCategory === 'Cars' && p.quickLookNoindex !== true
  ).length;
}

/**
 * Editorial introduction per category — original copy, written for this
 * page: what the category covers, how a post is chosen and how it is
 * checked. It carries no unverifiable claim (nothing is described as
 * tested, counted, rated or "best"), and each link points at a post that
 * exists in that category (verified by scripts/check-crosslinks.js).
 */
const CATEGORY_INTROS: Record<
  string,
  { paragraphs: string[]; start: string; links: { href: string; label: string }[] }
> = {
  explainer: {
    paragraphs: [
      'Explainers answer the questions Bangladeshi buyers ask before they spend money: what a launch means for local prices, how an official model differs from an imported one, and which features change day-to-day use.',
      'A post is written when a launch, a software release or a price change leaves a common question unanswered — not simply because a new device exists. Each explainer is built from manufacturer documentation, official Bangladesh pricing where it exists, and dated launch coverage, and it marks estimates and import prices as such rather than presenting them as shop prices. Posts are corrected when a source publishes new information, and each post shows the date it was published.',
    ],
    start: 'Start with',
    links: [
      {
        href: '/posts/redmi-note-17-pro-official-vs-china-version-bangladesh',
        label: 'the Redmi Note 17 Pro official-versus-China comparison',
      },
      {
        href: '/posts/apple-homeview-price-release-date-features',
        label: 'the Apple HomeView launch status',
      },
      {
        href: '/posts/ios-27-features-release-date',
        label: 'the iOS 27 feature guide',
      },
    ],
  },
  guide: {
    paragraphs: [
      'Guides are the long-form buying pieces: one question, worked through with the figures and trade-offs that decide it in Bangladesh.',
      'A guide is written when the answer depends on budget, import status or warranty rather than on one product\u2019s spec sheet, and it stays on one question so the advice stays usable — a laptop under a stated budget, not a list of every laptop we could name. Each guide is built from published specifications, current Bangladesh listings and retailer prices, and it marks which figures are official, which are market estimates and which were unavailable when it was written. Advice explains what a buyer gets at each price; it does not tell anyone where to shop. Guides are revised when prices move materially or a model is replaced, and each post shows the date it was published.',
    ],
    start: 'Start with',
    links: [
      {
        href: '/posts/best-laptop-under-50000-in-bangladesh',
        label: 'the laptop-under-\u09F350,000 guide',
      },
    ],
  },
  news: {
    paragraphs: [
      'News covers launches and announcements that change what is available in Bangladesh: a new model, a regional release, a price or a date.',
      'A story is written when it answers a question a buyer would ask this week — is it coming here, what will it cost, when can it be bought — rather than when a company merely posts an update. Each story is based on the manufacturer\u2019s own announcement and dated coverage, and every Bangladesh price is either an official figure or clearly marked as an estimate or an import price. Where a local price or date is still unknown, the story says so instead of guessing. Stories are updated when the company publishes new information, and each post shows the date it was published.',
    ],
    start: 'Start with',
    links: [
      {
        href: '/posts/iphone-duo-foldable-price-specs-release',
        label: 'the iPhone Duo price and release story',
      },
      {
        href: '/posts/honor-win-2-dual-fans-chip-launch-date',
        label: 'the HONOR WIN 2 launch coverage',
      },
    ],
  },
  review: {
    paragraphs: [
      'Reviews look at one product closely enough to say whether it is worth its price in Bangladesh.',
      'A review is written when a device is on sale here or is widely imported and enough is published to describe it honestly — not because a launch was loud. Each review states what it is built from: manufacturer specifications, official Bangladesh pricing, retailer listings and published hands-on coverage, and it says plainly when we have not used the device ourselves. Prices are the official or listed figures, with estimates marked as estimates, and no rating is invented to fill a space. Reviews are revised when a price changes or a correction is needed, and each post shows the date it was published.',
    ],
    start: 'Start with',
    links: [
      {
        href: '/posts/realme-c85-pro-review-worth-it-bangladesh',
        label: 'the Realme C85 Pro review',
      },
      {
        href: '/posts/dyson-camerajet-toothbrush-worth-it',
        label: 'the Dyson CameraJet piece',
      },
      {
        href: '/posts/overhead-camera-mount-jinraiko-review',
        label: 'the JINRAIKO mount review',
      },
    ],
  },
  roundup: {
    paragraphs: [
      'Roundups compare several products against one job to be done, so the trade-offs sit in one place instead of five browser tabs.',
      'A roundup is written when the same question keeps returning — a tower fan for a Dhaka flat, a laptop for a programming course — and when the products compared are genuinely available or commonly imported here. Each comparison uses published specifications and current Bangladesh prices, names which figures are official and which are estimates, and explains why each product is in the list instead of ranking shops. Nothing is included because a brand asked; the list answers the question the post starts with. Roundups are revised when a price or a model changes, and each post shows the date it was published.',
    ],
    start: 'Start with',
    links: [
      {
        href: '/posts/best-bladeless-tower-fan-2026',
        label: 'the tower-fan comparison',
      },
      {
        href: '/posts/best-laptop-for-programming-students',
        label: 'the laptop-for-programming roundup',
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const name = category.charAt(0).toUpperCase() + category.slice(1);
  // Cars: noindex,follow until enough car pages are indexable (see the
  // rule at the top). The page stays live and linked from /blog.
  const thinCars =
    category.toLowerCase() === 'cars' && indexableCarPages() < MIN_INDEXABLE_CARS;
  return {
    title: `${name} Articles — Blog`,
    description: `Jupiter BD articles in the ${name} category — reviews, guides, news, and explainers for Bangladesh.`,
    // Self-referencing canonical on the lowercase form: /category/Cars and
    // /category/cars both render, so the uppercase variant consolidates here.
    alternates: { canonical: `/category/${category.toLowerCase()}` },
    ...(thinCars ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const filteredPosts = posts.filter(post => post.category.toLowerCase() === category.toLowerCase());
  const intro = CATEGORY_INTROS[category.toLowerCase()];

  return (
    <section className="min-h-[calc(100vh-64px)] bg-bg-light">
      {/* Content route — carries the AdSense loader. */}
      <AdSenseScript />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-text-heading mb-6">
          {category.charAt(0).toUpperCase() + category.slice(1)} Posts
        </h1>

        {/* Editorial introduction — original copy per category, in the
            existing page type styles (no new components). */}
        {intro && (
          <div className="mb-8 max-w-3xl space-y-3">
            {intro.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-sm md:text-base text-text-body leading-relaxed">
                {paragraph}
              </p>
            ))}
            <p className="text-sm md:text-base text-text-body leading-relaxed">
              {intro.start}{' '}
              {intro.links.map((link, i) => (
                <React.Fragment key={link.href}>
                  <Link href={link.href} className="text-accent hover:underline">
                    {link.label}
                  </Link>
                  {i === intro.links.length - 1 ? '.' : i === intro.links.length - 2 ? ' or ' : ', '}
                </React.Fragment>
              ))}
            </p>
          </div>
        )}

        {filteredPosts.length === 0 ? (
          <p className="text-text-body text-center py-12">
            No posts found in the {category} category.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
            {/* Same shared ArticleCard as /blog and the homepage — one card,
                one image source, one 16:9 ratio. */}
            {filteredPosts.map((post) => (
              <ArticleCard key={post.id} post={post} />
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/" className="inline-flex items-center px-4 py-2 bg-accent text-text-on-dark font-medium rounded-md hover:bg-accent-hover transition-colors">
            ← Back to All Posts
          </Link>
        </div>
      </div>
    </section>
  );
}
