import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/siteUrl';

/**
 * robots.txt for jupiter.bd (canonical domain).
 *
 * ONLY /admin and /api are disallowed. Every other non-indexable route
 * (/cart, /checkout, /login, /register, /account, /free-order,
 * /order-confirmation, /search, 404 screens) is deliberately CRAWLABLE and
 * carries `robots: { index: false, follow: false }` in its server-rendered
 * HTML: blocking the URL would stop Google from ever reading that tag, and
 * an unread tag can leave the page indexed by URL alone. These routes stay
 * out of sitemap.xml through EXCLUDED_ROUTES (src/lib/sitemapData.ts) —
 * the sitemap list and this disallow list are now deliberately different
 * lists, for the reason above.
 *
 * Robots rules are PREFIX matches by default, so every value gets a
 * trailing slash anchored form (`/api` → `/api` + `/api/`) to keep exact
 * segments blocked without blocking a future PUBLIC page that merely
 * starts with the same word. The homepage ("" = no Disallow side) is
 * unaffected.
 */
const DISALLOW: string[] = [
  '/api', // JSON endpoints — never for crawlers
  '/admin', // password-gated dashboard + analytics
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: DISALLOW.flatMap((prefix) => [prefix, `${prefix}/`]),
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
