import type { NextConfig } from "next";

/**
 * Image Optimization cost control (Vercel Hobby: 5,000 Transformations/mo;
 * we reached 3.6K). Every distinct (src, width, quality, format) the browser
 * requests is one billable transformation, so the srcset is deliberately kept
 * to five device widths and four small widths, one quality and one format.
 *
 * Audit basis (widest source image in public/ is 1600×900; measured with
 * sharp over all 439 images):
 * - deviceSizes: 640 / 750 / 828 / 1080 / 1600. 1600 is the first standard
 *   width at or above the widest source, so the srcset never asks the
 *   optimizer to upscale beyond the original pixels. The old top widths
 *   1920/2048/3840 could only ever produce upscaled copies of a 1600-wide
 *   source. 1200 is dropped because nothing on the site renders between
 *   1200 and 1599 CSS px: the widest real render is the 896px blog hero
 *   (sizes "(max-width: 768px) 100vw, 896px") and the 800px lightbox
 *   (sizes "(max-width: 1024px) 100vw, 800px").
 * - imageSizes: 64 / 128 / 256 / 384 — only below-deviceSizes renders:
 *   80px Quick Look thumbs (≥128 at DPR 1, 256 at DPR 2-3) and the 116px
 *   header logo (128 at DPR 1, 256 at DPR 2). 32/48/96 are never selected.
 * - formats: WebP only. AVIF was not enabled here, so nothing was removed;
 *   pinning the single format also stops a second cached copy per image.
 * - qualities: the codebase never passes a `quality` prop, so only the
 *   default 75 is allowed (the field is required in Next 16).
 * - minimumCacheTTL: 30 days, not 1 year, because git history shows image
 *   files replaced in place under the same name (public/logo/logo.png and
 *   many public/images/products/*.webp). The optimizer cache has no
 *   invalidation, so same-name replacements can serve stale bytes for up to
 *   one TTL — future images must ship under a NEW file name.
 */
const nextConfig: NextConfig = {
  images: {
    deviceSizes: [640, 750, 828, 1080, 1600],
    imageSizes: [64, 128, 256, 384],
    formats: ["image/webp"],
    qualities: [75],
    minimumCacheTTL: 2592000, // 30 days
  },
};

export default nextConfig;
