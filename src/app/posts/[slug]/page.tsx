import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { posts, postHref, isoCalendarDate, type Post } from '@/lib/posts';
import { postHeroAlt } from '@/lib/imageAlt';
import NewsletterPopup from '@/components/NewsletterPopup';
import PostFaqAccordion from '@/components/PostFaqAccordion';
import ShareButtons from '@/components/ShareButtons';
import AuthorBio from '@/components/AuthorBio';
import RelatedPosts from '@/components/RelatedPosts';
import ProductsMentioned from '@/components/ProductsMentioned';
import PostMeta from '@/components/PostMeta';
import { CATEGORY_BADGE_COLORS } from '@/components/ArticleCard';
import JsonLd from '@/components/JsonLd';
import AdSenseScript from '@/components/AdSenseScript';
import { articleSchema, faqSchema, mentionsSchema } from '@/lib/schema';
import { SITE_URL } from '@/lib/siteUrl';
import { localImageSize } from '@/lib/localImageSize';

/**
 * Blog article detail page (/posts/[slug]). Imports the single shared posts
 * data source from @/lib/posts — do NOT inline post data here.
 *
 * Slug resolution: /posts/<slug> for slug posts (canonical), /posts/<id>
 * for the six legacy posts whose published URLs predate slugs (AEO
 * Standards 10 — never republish an existing URL).
 */

type Props = { params: Promise<{ slug: string }> };

function findPost(slug: string): Post | undefined {
  return (
    posts.find((p) => p.slug === slug) ??
    // Numeric URLs resolve ONLY slug-less legacy posts (which no longer
    // exist after the dummy-post removal → /posts/1…6 now correctly 404).
    // Slug posts resolve by slug alone, so /posts/<id> can't serve duplicate
    // non-canonical copies of them.
    posts.find((p) => !p.slug && p.id === parseInt(slug, 10))
  );
}

/**
 * Apply the post data's inlineAltOverrides (per-image hand-written alts
 * from src/lib/posts.ts) onto the content HTML's <img> alt attributes.
 * Only images whose src matches an override entry are touched — existing
 * good hand-written alt text inside the content is left untouched. Each
 * override wins by src-fragment match; a matching <img> without an alt
 * attribute gets one injected. Escapes regex chars so paths with dots
 * are safe.
 */
function postContentWithAlts(post: Post): string {
  if (!post.inlineAltOverrides || post.inlineAltOverrides.length === 0) {
    return normalizeContentImages(post.content);
  }
  let out = post.content;
  for (const { src, alt } of post.inlineAltOverrides) {
    const escaped = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tagRe = new RegExp(`<img\\b[^>]*\\ssrc="[^"]*${escaped}"[^>]*>`, 'i');
    const match = out.match(tagRe);
    if (!match) continue;
    const tag = match[0];
    const safeAlt = alt.replace(/"/g, '&quot;');
    // Keep the whitespace that separated the attribute from the previous one —
    // dropping it emitted `<img src="…"alt="…">`, which browsers recover from
    // but is invalid HTML and made the alt-text guard see a missing alt.
    const newTag = /\salt="/i.test(tag)
      ? tag.replace(/(\s)alt="[^"]*"/i, `$1alt="${safeAlt}"`)
      : tag.replace(/(\ssrc="[^"]*")/i, `$1 alt="${safeAlt}"`);
    out = out.replace(tag, newTag);
  }
  return normalizeContentImages(out);
}

/**
 * Inline <img> tags inside post content are authored HTML, so they never go
 * through next/image. Make every one of them load on demand and decode off
 * the main thread, and give it the file's real intrinsic size (read from
 * /public at build time) so the paragraph below cannot jump when the bytes
 * arrive. Existing attributes always win — the four-Toyota post already
 * ships loading/decoding/width/height and must not change.
 */
function normalizeContentImages(html: string): string {
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    let out = tag;
    if (!/\sloading\s*=/i.test(out)) out = out.replace(/^<img/i, '<img loading="lazy"');
    if (!/\sdecoding\s*=/i.test(out)) out = out.replace(/^<img/i, '<img decoding="async"');
    const hasWidth = /\swidth\s*=/i.test(out);
    const hasHeight = /\sheight\s*=/i.test(out);
    if (!hasWidth || !hasHeight) {
      const src = out.match(/\ssrc="([^"]+)"/i)?.[1];
      const size = src ? localImageSize(src) : null;
      if (size) {
        if (!hasWidth) out = out.replace(/^<img/i, `<img width="${size.width}"`);
        if (!hasHeight) out = out.replace(/^<img/i, `<img height="${size.height}"`);
      }
    }
    return out;
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) return { title: 'Post Not Found — Jupiter BD' };
  const url = postHref(post);
  // article:* tags. Same rules as the Article schema: emit only what the
  // data actually says, never a guessed date.
  const published = new Date(post.date);
  const modified = post.updated ? new Date(post.updated) : null;
  return {
    // EVERY post title is rendered ABSOLUTE (standing rule, 2026-10-20): the
    // meta titles are written to fit the 60-character budget on their own,
    // so the layout's " | Jupiter BD" suffix would push them over. The
    // Post.metaTitleAbsolute flag is retained for older data, but absolute
    // is now the default for all posts.
    title: { absolute: post.metaTitle },
    description: post.metaDescription,
    // Meta keywords: Google ignores them, but some engines/tools still read
    // them — derived from category + FAQ questions when no explicit list.
    keywords:
      post.metaKeywords ??
      [post.category, ...post.title.split(/[^\w৳]+/).filter((w) => w.length > 3)]
        .slice(0, 8)
        .join(', '),
    /* A post held back from the index (stale copy awaiting a rewrite): it
       stays live and keeps its links crawler-followable, but never enters
       the index. Absent = the existing indexable metadata, byte for byte. */
    ...(post.noindex ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      siteName: 'Jupiter BD',
      title: post.metaTitle,
      description: post.metaDescription,
      url,
      section: post.category,
      // Stable Bangladesh-time midnight: the display date is a BD calendar
      // date, and a full ISO instant keeps this identical whatever the
      // build machine's timezone is.
      ...(Number.isNaN(published.getTime())
        ? {}
        : { publishedTime: `${isoCalendarDate(published)}T00:00:00+06:00` }),
      ...(modified && !Number.isNaN(modified.getTime())
        ? { modifiedTime: `${isoCalendarDate(modified)}T00:00:00+06:00` }
        : {}),
      ...(post.heroImage
        ? {
            images: [
              {
                url: post.heroImage,
                width: 1376,
                height: 768,
                alt: post.imageAlt,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: post.metaTitle,
      description: post.metaDescription,
      ...(post.heroImage ? { images: [post.heroImage] } : {}),
    },
  };
}

export default async function PostsPage({ params }: Props) {
  const { slug } = await params;
  const post = findPost(slug);

  // Proper HTTP 404 (not a 200 shell) so search engines drop removed posts.
  if (!post) notFound();

  return (
    <article className="min-h-screen bg-text-on-dark">
      {/* Content route — carries the AdSense loader. */}
      <AdSenseScript />
      {/* BlogPosting schema — headline/author/date mirror the visible header.
          Products MENTIONED in the article emit minimal name+brand Product
          schema only — never offers/ratings (nothing visible confirms them). */}
      <JsonLd data={articleSchema(post)} />
      {post.mentions?.map((m) => <JsonLd key={m.name} data={mentionsSchema(m)} />)}
      {/* FAQPage schema — emitted only from the same faqs array the page
          renders below (AEO Standards 7/8: exact visible-content match). */}
      {post.faqs && post.faqs.length > 0 && <JsonLd data={faqSchema(post.faqs)} />}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Content Header — gadgeterea-style order: category badge → title →
            excerpt → author/date/read-time meta, THEN the hero image and body.
            The badge/meta were restored here (2026-09-28) after previously
            being removed from the article header; PostMeta keeps them in sync
            with the card pattern. */}
        <div className="mb-6">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold text-text-on-dark rounded-full ${
              CATEGORY_BADGE_COLORS[post.category] ?? 'bg-accent'
            }`}
          >
            {post.category}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-text-heading">{post.title}</h1>
          <p className="mt-3 text-base md:text-lg text-text-body leading-relaxed">{post.excerpt}</p>
          <div className="mt-4">
            <PostMeta
              author={post.author}
              date={post.date}
              readTime={post.readTime}
              className="text-sm"
              singleLine
            />
            {/* Visible "last updated" line — only for posts whose data
                carries an updated date (default: nothing rendered). */}
            {post.updated && (
              <p className="mt-2 text-xs text-text-body">
                Last updated: {post.updated}
              </p>
            )}
          </div>
        </div>

        {/* Featured image — real optimized WebP when the post has one;
            legacy posts keep the placeholder box. Native dimensions match
            the converted 1376×768 sources (16:9). */}
        <div className="mb-8">
          {post.heroImage ? (
            <Image
              src={post.heroImage}
              alt={postHeroAlt(post)}
              width={1376}
              height={768}
              priority
              sizes="(max-width: 768px) 100vw, 896px"
              className="w-full h-auto rounded-lg"
            />
          ) : (
            <div className="w-full aspect-video bg-bg-dark-secondary/10 rounded-lg flex items-center justify-center">
              <span className="text-text-body text-sm">{post.imageAlt}</span>
            </div>
          )}
          {/* Optional hero caption (only when the data sets one) — used to
              label illustrations as illustrations. */}
          {post.heroCaption && (
            <p className="mt-2 text-xs text-text-body">{post.heroCaption}</p>
          )}
        </div>

        {/* Article Content — scoped typography (.post-body in globals.css;
            Tailwind's prose classes were dead here — no typography plugin). */}
        <div className="post-body">
          {/* Trusted, locally-authored HTML from src/lib/posts.ts. Inline
              <img> alt texts are (optionally) overridden from the post's
              inlineAltOverrides data by the shared imageAlt helper — no
              hardcoded alt changes inside content HTML here. */}
          <div dangerouslySetInnerHTML={{ __html: postContentWithAlts(post) }} />
        </div>

        {/* Products mentioned (rule 6): Quick Look cards for the catalog
            products this article genuinely covers — above "Keep Browsing",
            below the article body/FAQ. Renders nothing when relatedProducts
            is absent or empty. Card copy derives from the shared product
            data; article text is not duplicated here. */}
        <ProductsMentioned slugs={post.relatedProducts} />

        {/* FAQ accordion — same faqs array feeds the FAQPage schema above
            (single-open, chevron pattern shared with HomeFAQ and /faq). */}
        {post.faqs && post.faqs.length > 0 && <PostFaqAccordion faqs={post.faqs} />}

        {/* Share row (client) — canonical URL composed server-side. */}
        <ShareButtons
          url={`${SITE_URL}${postHref(post)}`}
          title={post.title}
        />

        {/* Author attribution + link to About. */}
        <AuthorBio author={post.author} />

        {/* Related posts — same category first, recent fill. */}
        <RelatedPosts current={post} />

        {/* Back to Home Link */}
        <div className="mt-12">
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 bg-accent text-text-on-dark font-medium rounded-md hover:bg-accent-hover transition-colors"
          >
            ← Back to All Posts
          </Link>
        </div>
      </div>
      <NewsletterPopup />
    </article>
  );
}

// Generate static paths — slug-based for slug posts, numeric for legacy.
export async function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug ?? post.id.toString() }));
}
