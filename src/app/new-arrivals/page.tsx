'use client';

import React, { useState } from 'react';
import { products } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import ProductGrid from '@/components/ProductGrid';
import CategoryNav from '@/components/CategoryNav';

/** Cap the listing at the most recent catalog entries per selection. */
const MAX_NEW_ARRIVALS = 12;

/**
 * New Arrivals. Reads the SAME shared product data (src/lib/products.ts),
 * sorted by `dateAdded` descending (newest catalog entries first) and
 * capped at the latest 12 — adding a product to the shared data makes it
 * appear here automatically; there is no separate "new arrivals" list.
 * The shared CategoryNav (same component as Shop/Quick Look/Deals)
 * filters within the sorted results.
 */
export default function NewArrivalsPage() {
  const [selectedTop, setSelectedTop] = useState<string | null>(null);
  const [selectedSub, setSelectedSub] = useState<string | null>(null);

  const handleSelect = (top: string | null, sub: string | null) => {
    setSelectedTop(top);
    setSelectedSub(sub);
  };

  // Newest first, straight from the shared data (ISO dates sort as strings).
  // Information-only entries (quickLookOnly — the Realme Neo 8) are not sold
  // here, so they never surface as a New Arrival.
  const sorted = [...products]
    .filter((p) => !p.quickLookOnly)
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));

  const filtered =
    selectedTop === null
      ? sorted.slice(0, MAX_NEW_ARRIVALS)
      : selectedSub === null
        ? sorted
            .filter((p) => p.topCategory === selectedTop)
            .slice(0, MAX_NEW_ARRIVALS)
        : sorted
            .filter(
              (p) =>
                p.topCategory === selectedTop && p.subCategory === selectedSub,
            )
            .slice(0, MAX_NEW_ARRIVALS);

  return (
    <section className="bg-bg-light min-h-[calc(100vh-64px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page header — the page's ONE H1 (the grid below has none),
            same sizes/spacing as the Quick Look listing header. */}
        <div className="mb-4 max-w-3xl">
          <h1 className="text-xl sm:text-2xl font-bold text-text-heading leading-tight">
            New Arrivals: Latest Gadgets in Bangladesh
          </h1>
          <h2 className="mt-1 text-sm font-normal text-text-body">
            The newest phones, laptops and gadgets added to the catalogue
          </h2>
        </div>
        <CategoryNav
          selectedTop={selectedTop}
          selectedSub={selectedSub}
          onSelect={handleSelect}
        />

        {filtered.length === 0 ? (
          <div className="p-10 bg-text-on-dark border border-text-heading/10 rounded-lg text-center">
            <p className="text-text-heading font-semibold mb-1">
              No products in this category yet
            </p>
            <p className="text-sm text-text-body mb-4">
              New arrivals land here automatically — check back soon.
            </p>
            <button
              onClick={() => handleSelect(null, null)}
              className="px-4 py-2 bg-accent text-text-on-dark text-sm font-medium rounded-md hover:bg-accent-hover transition-colors"
            >
              View latest arrivals
            </button>
          </div>
        ) : (
          <ProductGrid>
            {filtered.map((product, i) => (
              <div key={product.id} className="fade-up" style={{ '--stagger-delay': `${Math.min(i * 40, 320)}ms` } as React.CSSProperties}>
                <ProductCard product={product} showReleasedYear surface="new-arrivals-card" />
              </div>
            ))}
          </ProductGrid>
        )}
      </div>
    </section>
  );
}
