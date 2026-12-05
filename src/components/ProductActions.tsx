"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import type { Product } from '@/lib/products';
import {
  isPurchasable,
  isUpcoming,
  purchaseModeOf,
  slugify,
} from '@/lib/products';
import { useCart } from '@/context/CartContext';
import { track } from '@/lib/tracking';

/**
 * THE shared request-action component. Every Send Request / Add to List /
 * Register Interest / Coming Soon / Request Details button on the site
 * renders from this one file — listing cards (Shop, New Arrivals, Deals,
 * homepage Trending Picks through ProductCard) AND product detail pages
 * (Shop detail + Quick Look through QuickLookDetail).
 *
 * Nothing here buys, charges or ships: the labels say request and the
 * destinations are a request list and a request form.
 *
 * Rules encoded here (owner-specified):
 * - mode 'buy'        → cards: Add to List + Send Request (Register Interest
 *                       while upcoming, Coming Soon when not requestable);
 *                       detail: Add to List + Send Request + Notify Me.
 * - mode 'free-order' → cards: ONLY the Request Details button (no list, no
 *                       Register Interest, no Coming Soon, no Notify Me), so
 *                       card height/layout never change;
 *                       detail: Request Details + Notify Me.
 * - mode 'notify'     → ONE Notify Me button on both card and detail (no
 *                       list, no request form, no Request Details): for
 *                       products sold only through unofficial channels.
 * - mode 'info'       → NOTHING: an information-only page (the Realme Neo 8)
 *                       renders no button at all, not even Notify Me, because
 *                       we do not sell the product and cannot promise stock.
 * - Send Request and Request Details can NEVER render together: the two
 *   blocks are selected by one ternary on purchaseModeOf() below (the build
 *   guard scripts/check-product-actions.js verifies the marked blocks).
 * - Every action reports the surface it was clicked from (shop-card,
 *   new-arrivals-card, deals-card, shop-detail, quick-look) so the admin
 *   dashboard can attribute Free Orders, Notify clicks and cart adds.
 */

export const PURCHASE_SURFACES = [
  'shop-card',
  'new-arrivals-card',
  'deals-card',
  'shop-detail',
  'quick-look',
] as const;

export type PurchaseSurface = (typeof PURCHASE_SURFACES)[number];

/** Narrow an untrusted query-string value to a known surface. */
export function isPurchaseSurface(value: unknown): value is PurchaseSurface {
  return (
    typeof value === 'string' &&
    (PURCHASE_SURFACES as readonly string[]).includes(value)
  );
}

type ProductActionsProps = {
  product: Product;
  /** Page/placement that produced the click (analytics attribution). */
  surface: PurchaseSurface;
  /** 'card' = compact row inside a listing card; 'detail' = product page. */
  layout?: 'card' | 'detail';
  /** Variant label chosen on a detail page (color/storage). Cards use Standard. */
  variant?: string;
  /** Purchase mode for the SELECTED version, when a product's versions differ
   *  (the Redmi Note 17 Pro's official unit is buyable, its China unit is
   *  information only). Absent = the product-level mode, exactly as before. */
  purchaseMode?: Product['purchaseMode'];
};

const ProductActions: React.FC<ProductActionsProps> = ({
  product,
  surface,
  layout = 'card',
  variant = 'Standard',
  purchaseMode,
}) => {
  const { addToCart, notify } = useCart();
  const [preOrdered, setPreOrdered] = useState(false);

  // One resolver, one ternary — the only source of truth for which actions
  // this product may show. A version-scoped mode (passed by the detail page)
  // wins over the product's own mode; every other surface passes neither.
  const mode = purchaseMode ?? purchaseModeOf(product);
  const slug = slugify(product.title);

  // Information-only products (quickLookOnly) render no action row at all —
  // no Add to List, Send Request, Register Interest, Request Details or
  // Notify Me.
  if (mode === 'info') return null;
  const freeOrderHref = `/free-order?id=${product.id}&surface=${surface}&variant=${encodeURIComponent(variant)}`;
  const notifyHref = `/contact?topic=notify&product=${encodeURIComponent(slug)}&surface=${surface}`;

  const handleAddToCart = () => {
    addToCart(product.id, 1, variant, surface);
  };

  const handlePreOrder = () => {
    setPreOrdered(true);
    notify(`Interest registered: ${product.title}`);
  };

  // Shared look for the primary request button on both layouts.
  const buyClass =
    layout === 'card'
      ? 'tactile flex-1 px-3 py-2 bg-bg-dark text-text-on-dark font-medium rounded-md hover:bg-bg-dark-secondary transition-colors text-sm text-center'
      : 'tactile flex items-center justify-center px-5 py-3 bg-bg-dark text-text-on-dark font-medium rounded-lg hover:bg-bg-dark-secondary transition-colors';

  const addClass =
    layout === 'card'
      ? 'flex-1 px-3 py-2 border border-accent text-accent rounded-md hover:bg-accent/10 transition-colors text-sm font-medium'
      : 'tactile flex items-center justify-center px-5 py-3 bg-accent text-text-on-dark font-medium rounded-lg hover:bg-accent-hover';

  const notifyClass =
    'tactile flex items-center justify-center px-5 py-3 bg-text-on-dark border border-text-heading/20 text-text-body font-medium rounded-md hover:bg-bg-light';

  return (
    <div
      className={
        layout === 'card'
          ? 'mt-auto flex flex-col gap-1.5 md:gap-2 md:flex-row'
          : mode === 'free-order' || mode === 'notify'
            ? 'grid gap-3 sm:grid-cols-2'
            : 'grid gap-3 sm:grid-cols-3'
      }
    >
      {mode === 'notify' ? (
        /* data-purchase-block: notify — a stock-alert request ONLY. No
           purchase action may render inside this block. */
        <div data-purchase-block="notify" className="contents">
          <Link
            href={notifyHref}
            onClick={() =>
              track('notify_click', { product_id: product.id, surface })
            }
            className={
              layout === 'card'
                ? 'tactile flex-1 px-3 py-2 bg-bg-dark text-text-on-dark font-medium rounded-md hover:bg-bg-dark-secondary transition-colors text-sm text-center'
                : 'tactile flex items-center justify-center px-5 py-3 bg-bg-dark text-text-on-dark font-medium rounded-lg hover:bg-bg-dark-secondary transition-colors'
            }
          >
            Notify Me
          </Link>
        </div>
      ) : mode === 'free-order' ? (
        /* data-purchase-block: free-order — exactly ONE button, and it must
           never sit next to Buy Now / Add to Cart / Pre-Order / Coming Soon. */
        <div data-purchase-block="free-order" className="contents">
          <Link
            href={freeOrderHref}
            onClick={() =>
              track('free_order_click', { product_id: product.id, surface })
            }
            className={
              layout === 'card'
                ? 'tactile flex-1 px-3 py-2 bg-bg-dark text-text-on-dark font-medium rounded-md hover:bg-bg-dark-secondary transition-colors text-sm text-center'
                : 'tactile flex items-center justify-center px-5 py-3 bg-bg-dark text-text-on-dark font-medium rounded-lg hover:bg-bg-dark-secondary transition-colors'
            }
          >
            Request Details
          </Link>
        </div>
      ) : (
        /* data-purchase-block: buy — Add to List + primary request action. */
        <div data-purchase-block="buy" className="contents">
          <button type="button" onClick={handleAddToCart} className={addClass}>
            Add to List
          </button>
          {isUpcoming(product) ? (
            preOrdered && layout === 'detail' ? (
              // Only the detail layout confirms inline; cards keep the tap
              // affordance (the toast is their confirmation).
              <button
                type="button"
                disabled
                className="flex items-center justify-center px-5 py-3 bg-bg-dark/70 text-text-on-dark/80 font-medium rounded-lg cursor-not-allowed"
              >
                ✓ Interest Registered
              </button>
            ) : (
              <button type="button" onClick={handlePreOrder} className={buyClass}>
                Register Interest
              </button>
            )
          ) : isPurchasable(product) ? (
            <Link
              href={`/checkout?id=${product.id}&qty=1&variant=${encodeURIComponent(variant)}&surface=${surface}`}
              onClick={() =>
                track('begin_checkout', { product_id: product.id, surface })
              }
              className={buyClass}
            >
              Send Request
            </Link>
          ) : (
            <button
              type="button"
              disabled
              title={
                product.priceEstimated
                  ? 'Estimated price only — an official Bangladesh price is required before this can be requested'
                  : "Price coming soon — this product can't be requested yet"
              }
              className={
                layout === 'card'
                  ? 'flex-1 px-3 py-2 bg-accent/50 text-text-on-dark font-medium rounded-md cursor-not-allowed text-sm'
                  : 'flex items-center justify-center px-5 py-3 bg-bg-dark/50 text-text-on-dark/70 font-medium rounded-lg cursor-not-allowed'
              }
            >
              Coming Soon
            </button>
          )}
        </div>
      )}

      {/* Notify Me — detail pages only, in buy and free-order modes. Cards
          never show it, so card height and the 4-column grid stay exactly as
          they are; 'notify' products already render it as their only button. */}
      {layout === 'detail' && mode !== 'notify' && (
        <Link
          href={notifyHref}
          onClick={() =>
            track('notify_click', { product_id: product.id, surface })
          }
          className={notifyClass}
        >
          Notify Me
        </Link>
      )}
    </div>
  );
};

export default ProductActions;
