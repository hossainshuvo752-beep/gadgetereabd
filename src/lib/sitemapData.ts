import type { MetadataRoute } from 'next';
import { posts, postHref, isoCalendarDate } from '@/lib/posts';
import { products, slugify } from '@/lib/products';
import { SITE_URL } from '@/lib/siteUrl';

/**
 * THE single source of truth for sitemap.xml (src/app/sitemap.ts) and the
 * build-time route check (scripts/check-sitemap-routes.js).
 *
 * SELF-UPDATING: content pages are built from the SHARED data sources —
 * adding a post to src/lib/posts.ts, a product to src/lib/products.ts, or a
 * blog category to the posts data makes the URL appear in sitemap.xml with
 * NO edit here. Only STATIC pages (new files under src/app/**\/page.tsx)
 * need a one-line addition to STATIC_ROUTES below.
 *
 * ADDING A NEW STATIC PAGE: (1) create src/app/<name>/page.tsx as usual,
 * (2) add an entry to STATIC_ROUTES below with its real last-change date
 * (NOT the build date — see the lastmod note), (3) run the build. If you
 * forget step 2, `next build` fails with a WARNING listing the unlisted
 * route (unless the route belongs in EXCLUDED_ROUTES instead).
 */

/**
 * Every STATIC public indexable page, one entry per route.
 *
 * `path`: '' is the homepage; everything else starts with '/'.
 * `lastChanged`: the real last substantive-change date of the page (ISO
 * 'YYYY-MM-DD' or any string the Date parser accepts). NOT the build time —
 * lastmod should move only when the page's content actually changes, or
 * search engines stop trusting it. Update this value when you materially
 * edit a static page.
 */
export const STATIC_ROUTES: { path: string; lastChanged: string }[] = [
  { path: '', lastChanged: '2026-10-11' }, // Home — hero copy + sections
  { path: '/blog', lastChanged: '2026-09-27' }, // Blog listing
  { path: '/quick-look', lastChanged: '2026-11-27' }, // Quick Look listing — Cars category added
  { path: '/shop', lastChanged: '2026-10-10' }, // Shop listing
  // /new-arrivals is a DERIVED grid of the newest catalog entries, so its
  // lastmod follows the latest product date automatically (see
  // NEW_ARRIVALS_PATH below) — the date here is never used.
  { path: '/new-arrivals', lastChanged: '2026-12-07' },
  { path: '/deals', lastChanged: '2026-09-20' }, // derived grid; changes only with new deals
  { path: '/about', lastChanged: '2026-09-28' },
  { path: '/contact', lastChanged: '2026-09-28' },
  { path: '/faq', lastChanged: '2026-09-28' },
  { path: '/privacy-policy', lastChanged: '2026-09-28' },
  { path: '/terms', lastChanged: '2026-09-28' },
];

/**
 * Every route prefix that must NOT appear in sitemap.xml — private/utility
 * or deliberately noindex pages. The noindex metadata on those routes
 * (each route's own layout) is what keeps them out of the index.
 *
 * DELIBERATELY NOT THE SAME LIST AS robots.txt: robots.txt now blocks
 * only /admin and /api. Every other route listed here stays CRAWLABLE on
 * purpose, because Google must be able to fetch the page to read its
 * `robots: { index: false, follow: false }` tag — a Disallow rule would
 * stop that fetch and the page could still be indexed by its URL.
 *
 * ADDING A NON-INDEXABLE PAGE: create the page as usual, add its route
 * prefix here and a noindex metadata entry to its layout (not to
 * robots.txt). If you create a new static page and add it to neither
 * list, the build-time check warns about it.
 */
export const EXCLUDED_ROUTES: string[] = [
  '/api', // JSON endpoints — never for crawlers
  '/account', // personal account area
  '/admin', // password-gated dashboard + analytics
  '/cart', // transactional flow
  '/checkout', // transactional flow
  '/free-order', // free-order request form (transactional flow)
  '/login', // auth flow
  '/register', // auth flow
  '/order-confirmation', // post-transaction receipt (noindex in its layout)
  '/search', // query-result page (noindex in its layout)
];

/** /new-arrivals' real last change IS the newest product's catalog date: the
 *  page renders the newest entries first and changes whenever one is added. */
const NEW_ARRIVALS_PATH = '/new-arrivals';

/** Latest `dateAdded` in the catalog (ISO calendar date), or null when absent. */
function latestProductDate(): Date | null {
  let best: Date | null = null;
  for (const product of products) {
    const parsed = new Date(product.dateAdded);
    if (Number.isNaN(parsed.getTime())) continue;
    if (!best || parsed > best) best = parsed;
  }
  return best;
}

/**
 * Build the full sitemap entry list. Exported so the build-time route
 * check can validate the URL set against the routes that actually exist
 * in src/app without duplicating this logic.
 */
export function buildSitemapEntries(): MetadataRoute.Sitemap {
  const newestProduct = latestProductDate();
  const staticRoutes: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, lastChanged }) => {
    // Real last-change date — parsed from the explicit STATIC_ROUTES entry;
    // today's date is ONLY a last-resort fallback for an unparseable value.
    // The New Arrivals grid instead follows the newest product, so the date is
    // never a stale hand-typed one.
    const parsed =
      path === NEW_ARRIVALS_PATH && newestProduct
        ? new Date(`${isoCalendarDate(newestProduct)}T00:00:00.000Z`)
        : new Date(lastChanged);
    return {
      url: `${SITE_URL}${path}`,
      lastModified: Number.isNaN(parsed.getTime()) ? new Date() : parsed,
      changeFrequency: path === '' || path === '/blog' ? ('daily' as const) : ('weekly' as const),
      priority: path === '' ? 1 : path === '/blog' || path === '/shop' ? 0.9 : 0.7,
    };
  });

  // A post carrying `noindex: true` is deliberately out of the index, so it
  // must not be advertised here either (the page itself stays live).
  const postRoutes: MetadataRoute.Sitemap = posts.filter((post) => !post.noindex).map((post) => {
    // post.updated (when the post has been materially revised) is the real
    // last change; otherwise the published date. Both are display strings
    // like "Sep 27, 2026" — parse, and fall back to today if parsing fails.
    const parsed = new Date(post.updated ?? post.date);
    // Calendar date at UTC midnight — the displayed date is a Bangladesh
    // calendar date, so a local-midnight Date would serialize as the
    // previous day when the build machine is at UTC+6.
    const lastModified = Number.isNaN(parsed.getTime())
      ? new Date()
      : new Date(`${isoCalendarDate(parsed)}T00:00:00.000Z`);
    return {
      url: `${SITE_URL}${postHref(post)}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    };
  });

  const productRoutes: MetadataRoute.Sitemap = products.flatMap((product) => {
    // A substantive data revision moves lastmod even though dateAdded stays
    // put (dateAdded also sorts New Arrivals, so it must not be rewritten).
    const added = new Date(product.updatedAt ?? product.dateAdded);
    const lastModified = Number.isNaN(added.getTime())
      ? new Date()
      : new Date(`${isoCalendarDate(added)}T00:00:00.000Z`);
    const quickLook = {
      url: `${SITE_URL}/quick-look/${slugify(product.title)}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    };
    // Shop product pages (/shop/<slug>) are near-duplicates of their
    // /quick-look/<slug> twin (~90% identical content) and rel=canonical
    // points at that twin (src/app/shop/[slug]/page.tsx), so only the Quick
    // Look URL belongs in the sitemap. The /shop listing page stays listed
    // through STATIC_ROUTES above; the product routes themselves stay live
    // for visitors and are not redirected or deleted.
    //
    // A thin car Quick Look page (quickLookNoindex) is also left out: it is
    // noindex until a full guide exists (see memory.md rule).
    if (product.quickLookNoindex) return [];
    return [quickLook];
  });

  // Blog category pages (/category/<name>) — derived from the posts data so
  // a new post category is listed automatically (only categories with at
  // least one post are listed — an empty category page is a dead end).
  //
  // /category/cars is left out until at least 3 car Quick Look pages are
  // indexable (they gain indexability with a full guide): one car post and
  // no indexed car page is a thin dead end. The page itself is noindex
  // until then (src/app/category/[category]/page.tsx) and stays live.
  const indexableCarPages = products.filter(
    (product) =>
      product.topCategory === 'Cars' && product.quickLookNoindex !== true
  ).length;
  const categoryRoutes: MetadataRoute.Sitemap = Array.from(
    new Set(posts.map((post) => post.category.toLowerCase()))
  )
    .filter(
      (category) => category !== 'cars' || indexableCarPages >= 3
    )
    .map((category) => {
    // A category's lastmod is its newest post's date (the page's content
    // changes when a new post lands in it) — not the build time.
    const newest = posts
      .filter((post) => post.category.toLowerCase() === category)
      .map((post) => new Date(post.date))
      .filter((d) => !Number.isNaN(d.getTime()))
      .sort((a, b) => b.getTime() - a.getTime())[0];
    return {
      url: `${SITE_URL}/category/${category}`,
      lastModified: newest
        ? new Date(`${isoCalendarDate(newest)}T00:00:00.000Z`)
        : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    };
  });

  return [...staticRoutes, ...postRoutes, ...productRoutes, ...categoryRoutes];
}

/**
 * Every URL the sitemap will emit, as plain paths ('' for the homepage).
 * Used by scripts/check-sitemap-routes.js to detect NEW static page routes
 * that were added under src/app but never added to STATIC_ROUTES.
 */
export function sitemapPaths(): Set<string> {
  return new Set(
    buildSitemapEntries().map((entry) => new URL(entry.url).pathname.replace(/\/$/, ''))
  );
}

/**
 * The EXCLUDED_ROUTES prefixes, verbatim — exported so the build-time
 * route check references the same list instead of a copied one.
 */
export function excludedRoutePrefixes(): string[] {
  return EXCLUDED_ROUTES;
}
