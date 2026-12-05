"use client";

import React, { useState } from 'react';
import ArticleCard from '@/components/ArticleCard';
import ScrollHint from '@/components/ScrollHint';
import Link from 'next/link';
import { posts } from '@/lib/posts';
import NewsletterPopup from '@/components/NewsletterPopup';

const Blog: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<string>('All');

  // Filtered posts based on selectedFilter, default-sorted most-viewed
  // first (views are simulated for now) WITHIN the active category filter.
  const filteredPosts = posts
    .filter((post) => {
      if (selectedFilter === 'All') return true;
      return post.category === selectedFilter;
    })
    .sort((a, b) => b.views - a.views);

  // Fixed site taxonomy — the chips always show exactly this list.
  // 'Cars' was added 2026-11-20 with the first car post; it is a plain data
  // entry (badge token in globals.css + CATEGORY_BADGE_COLORS in
  // ArticleCard), not a derived list. (Empty categories keep their chip + a
  // friendly empty-state grid instead of the chip disappearing, as happened
  // with the old derived list.)
  const filterOptions = ['All', 'Review', 'Guide', 'News', 'Explainer', 'Roundup', 'Cars'];

  return (
    <>
      <main className="min-h-[calc(100vh-64px)] bg-bg-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Page header — the page's ONE H1 (the grid below has none),
              same sizes/spacing as the Quick Look listing header. */}
          <div className="mb-4 max-w-3xl">
            <h1 className="text-xl sm:text-2xl font-bold text-text-heading leading-tight">
              Blog: Tech Reviews &amp; Buying Guides for Bangladesh
            </h1>
            <h2 className="mt-1 text-sm font-normal text-text-body">
              Reviews, guides, explainers and roundups for Bangladeshi buyers
            </h2>
          </div>
          {/* Filter Chips — MOBILE: one swipeable line with the fade +
              chevron scroll indicator (hides at the row's end). DESKTOP:
              unchanged wrap behavior. */}
          <ScrollHint
            ariaLabel="Blog categories"
            wrapperClassName="mb-4"
            className="md:flex-wrap md:overflow-visible items-center gap-2 md:gap-3 -mx-4 px-4 md:mx-0 md:px-0"
          >
            {filterOptions.map((option) => (
              <button
                key={option}
                onClick={() => setSelectedFilter(option)}
                className={`tactile chip shrink-0 whitespace-nowrap px-3 py-1.5 text-xs md:px-4 md:py-2 md:text-sm font-medium border relative ${
                  selectedFilter === option
                    ? 'bg-bg-dark border-bg-dark text-text-on-dark'
                    : 'chip-underline bg-transparent border-text-heading/20 text-text-heading hover:border-accent hover:text-accent'
                }`}
              >
                {option}
              </button>
            ))}
          </ScrollHint>

          {/* Article Grid — MOBILE: 2 columns (cards go compact via
              ArticleCard's mobile rules). DESKTOP: unchanged. */}
          <div className="grid grid-cols-2 gap-3 md:gap-6 md:grid-cols-2 lg:grid-cols-4">
            {filteredPosts.map((post, i) => (
              <div key={post.id} className="fade-up" style={{ '--stagger-delay': `${Math.min(i * 50, 350)}ms` } as React.CSSProperties}>
                <ArticleCard post={post} />
              </div>
            ))}
            {filteredPosts.length === 0 && (
              <div className="col-span-2 md:col-span-4 text-center py-12 text-text-body">
                No posts found for {selectedFilter === 'All' ? 'this category' : selectedFilter + ' category'}.
              </div>
            )}
          </div>
        </div>
      </main>
      <NewsletterPopup />
    </>
  );
};

export default Blog;