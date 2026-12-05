'use client';

import React, { useState } from 'react';
import { products, type Product } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import ProductGrid from '@/components/ProductGrid';
import CategoryNav from '@/components/CategoryNav';

/**
 * The Shop listing. Categories live in a horizontal top navigation bar
 * (src/components/CategoryNav.tsx, shared with Quick Look) with hover
 * dropdowns of sub-categories on desktop and a tap-revealed sub-category
 * chip row on touch devices — the former left sidebar filter was removed.
 * Selecting a top-level category shows every product in it (all its
 * sub-categories); selecting a sub-category narrows to just that sub.
 * "All Products" clears both filters.
 */
export default function ShopPage() {
  const [selectedTop, setSelectedTop] = useState<string | null>(null);
  const [selectedSub, setSelectedSub] = useState<string | null>(null);

  const handleSelect = (top: string | null, sub: string | null) => {
    setSelectedTop(top);
    setSelectedSub(sub);
  };

  // Default sort: most-viewed first (views are simulated for now), applied
  // WITHIN the active category/sub-category filter. Copied before sorting —
  // never mutate the shared products array.
  const sortViewsDesc = (list: Product[]) =>
    [...list].sort((a, b) => b.views - a.views);

  // Information-only catalog entries (quickLookOnly — the Realme Neo 8) are
  // documented on Quick Look but are not sold here, so they never appear as a
  // Shop card.
  const listed = products.filter((p) => !p.quickLookOnly);

  const filtered = sortViewsDesc(
    selectedTop === null
      ? listed
      : selectedSub === null
        ? listed.filter((p) => p.topCategory === selectedTop)
        : listed.filter(
            (p) => p.topCategory === selectedTop && p.subCategory === selectedSub,
          ),
  );

  return (
    <section className="py-12 bg-bg-light min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page header — the page's ONE H1 (the product grid has none),
            same sizes/spacing as the Quick Look listing header. */}
        <div className="mb-4 max-w-3xl">
          <h1 className="text-xl sm:text-2xl font-bold text-text-heading leading-tight">
            Shop: Gadget Prices in Bangladesh
          </h1>
          <h2 className="mt-1 text-sm font-normal text-text-body">
            Phones, laptops, cameras and cars, with prices in BDT
          </h2>
        </div>
        {/* Top horizontal category nav (shared with Quick Look) */}
        <CategoryNav
          selectedTop={selectedTop}
          selectedSub={selectedSub}
          onSelect={handleSelect}
        />

        {filtered.length === 0 ? (
          <div className="p-10 bg-text-on-dark border border-text-heading/10 rounded-lg text-center">
            <p className="text-text-heading font-semibold mb-1">
              No products found
            </p>
            <p className="text-sm text-text-body mb-4">
              Nothing in this category yet — check back soon.
            </p>
            <button
              onClick={() => handleSelect(null, null)}
              className="px-4 py-2 bg-accent text-text-on-dark text-sm font-medium rounded-md hover:bg-accent-hover transition-colors"
            >
              View all products
            </button>
          </div>
        ) : (
          <ProductGrid>
            {filtered.map((product, i) => (
              <div key={product.id} className="fade-up" style={{ '--stagger-delay': `${Math.min(i * 40, 320)}ms` } as React.CSSProperties}>
                <ProductCard product={product} surface="shop-card" />
              </div>
            ))}
          </ProductGrid>
        )}
      </div>
    </section>
  );
}
