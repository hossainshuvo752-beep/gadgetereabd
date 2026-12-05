import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { products, slugify } from '@/lib/products';
import QuickLookDetail from '@/components/QuickLookDetail';
import NewsletterPopup from '@/components/NewsletterPopup';
import JsonLd from '@/components/JsonLd';
import { productSchema } from '@/lib/schema';
import {
  shopSeoTitle,
  shopSeoDescription,
} from '@/lib/productSeo';

/**
 * Individual Shop product page: /shop/honor-robot-phone, /shop/samsung-galaxy-s26-ultra, …
 * Server component — resolves the product by its name slug (the same slug
 * pattern as /quick-look/[slug]) and delegates to the SHARED QuickLookDetail
 * template (identical layout/gallery/CTA behavior; only the metadata differs).
 *
 * NOTE: URLs are slugs, not numeric ids. Old numeric links (/shop/3) now
 * 404 gracefully via notFound() — they were never indexed broadly and the
 * sitemap has been updated to the slug URLs.
 *
 * DUPLICATE CONTENT: this page renders ~90% the same content as its
 * /quick-look/<slug> twin (same template, gallery and CTA row), so it is NOT
 * the URL search engines should index. The canonical therefore points at the
 * Quick Look twin, and the sitemap lists only the twin (src/lib/sitemapData.ts).
 * Both URLs stay live for visitors; no route is deleted or redirected.
 *
 * EXCEPTION — a car whose Quick Look page is noindex (quickLookNoindex):
 * a canonical that points at a noindex page would drop BOTH URLs, so those
 * Shop pages carry noindex,follow themselves instead of the canonical.
 */
export function generateStaticParams() {
  // Information-only entries have no Shop page at all (their Quick Look page
  // is the only URL) — see Product.quickLookOnly.
  return products
    .filter((product) => !product.quickLookOnly)
    .map((product) => ({ slug: slugify(product.title) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => slugify(p.title) === slug);
  if (!product) return { title: 'Product not found | Jupiter BD' };

  // Price-first metadata, generated from real product data only (shared
  // builder in lib/productSeo.ts — same copy basis as the Quick Look
  // route; hand-tuned per-product description phrases included). The
  // canonical deliberately points at the Quick Look twin: this page is the
  // near-duplicate of that one, so that URL owns the indexing signals —
  // except for the cars whose twin is itself noindex: there, a canonical
  // would hand the signals to a page that refuses them and both URLs would
  // leave the index, so those Shop pages are noindex,follow instead.
  const title = shopSeoTitle(product);
  const description = shopSeoDescription(product);
  const noindexShop = product.quickLookNoindex === true;
  // Social card: a product with its own 1200x630 card (ogImage) uses it
  // instead of the square hero. Only the image source changes here — every
  // other product keeps the hero, exactly as before.
  const shareImage = product.ogImage ?? product.heroImage;

  return {
    title,
    description,
    ...(noindexShop
      ? {
          robots: { index: false, follow: true },
          // Self-referencing canonical: the Shop listing LAYOUT sets
          // canonical '/shop', which would otherwise leak onto this page
          // and point it at another URL. A self-reference never does.
          alternates: { canonical: `/shop/${slugify(product.title)}` },
        }
      : { alternates: { canonical: `/quick-look/${slugify(product.title)}` } }),
    openGraph: {
      title,
      description,
      ...(shareImage ? { images: [{ url: shareImage }] } : {}),
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = products.find((p) => slugify(p.title) === slug);

  // A quickLookOnly product is documented on Quick Look only: there is no
  // Shop page to buy it from, so this URL is a real 404.
  if (!product || product.quickLookOnly) {
    notFound();
  }

  return (
    <>
      {/* Product schema — offers only when the visible price is confirmed
          (never for estimated prices or upcoming products). A product
          flagged noProductSchema (nothing to mark up: no price, offers,
          rating or review) emits no Product node at all. */}
      {!product.noProductSchema && <JsonLd data={productSchema(product)} />}
      {/* Same shared template as the Quick Look detail page. The page ends
          at the Add to Cart / Buy Now / Notify Me button row (the sectioned
          Specifications block is Quick Look–only). */}
      <QuickLookDetail product={product} showFullSpecs={false} surface="shop-detail" />
      <NewsletterPopup />
    </>
  );
}
