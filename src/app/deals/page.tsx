'use client';

import React, { useState } from 'react';
import { products } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import ProductGrid from '@/components/ProductGrid';
import CategoryNav from '@/components/CategoryNav';

/**
 * Deals listing. Reads the SAME shared product data (src/lib/products.ts)
 * and shows only products flagged `isDeal: true` — there is no separate
 * deals list anywhere. The shared CategoryNav (same component as Shop and
 * Quick Look) filters within the deals subset; "All Products" resets.
 */
export default function DealsPage() {
  const [selectedTop, setSelectedTop] = useState<string | null>(null);
  const [selectedSub, setSelectedSub] = useState<string | null>(null);

  const handleSelect = (top: string | null, sub: string | null) => {
    setSelectedTop(top);
    setSelectedSub(sub);
  };

  // The deals subset, straight from the shared data (single source of truth).
  // Information-only entries (quickLookOnly) are never deals.
  const dealPool = products.filter((p) => p.isDeal === true && !p.quickLookOnly);

  const filtered =
    selectedTop === null
      ? dealPool
      : selectedSub === null
        ? dealPool.filter((p) => p.topCategory === selectedTop)
        : dealPool.filter(
            (p) => p.topCategory === selectedTop && p.subCategory === selectedSub,
          );

  return (
    <section className="bg-bg-light min-h-[calc(100vh-64px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page header — the page's ONE H1 (the grid below has none),
            same sizes/spacing as the Quick Look listing header. */}
        <div className="mb-4 max-w-3xl">
          <h1 className="text-xl sm:text-2xl font-bold text-text-heading leading-tight">
            Deals: Current Gadget Prices in Bangladesh
          </h1>
          <h2 className="mt-1 text-sm font-normal text-text-body">
            Products with a listed price below their previous price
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
              No deals in this category right now
            </p>
            <p className="text-sm text-text-body mb-4">
              Check the other categories — or come back soon.
            </p>
            <button
              onClick={() => handleSelect(null, null)}
              className="px-4 py-2 bg-accent text-text-on-dark text-sm font-medium rounded-md hover:bg-accent-hover transition-colors"
            >
              View all deals
            </button>
          </div>
        ) : (
          <ProductGrid>
            {filtered.map((product, i) => (
              <div key={product.id} className="fade-up" style={{ '--stagger-delay': `${Math.min(i * 40, 320)}ms` } as React.CSSProperties}>
                <ProductCard product={product} showDiscount surface="deals-card" />
              </div>
            ))}
          </ProductGrid>
        )}
      </div>
    </section>
  );
}
