"use client";

import React, { useState } from 'react';
import { useNewsletterSignup } from '@/hooks/useNewsletterSignup';
import HomeSectionHeading from './HomeSectionHeading';
import LegalLinks from './LegalLinks';

const NewsletterBanner: React.FC = () => {
  const [email, setEmail] = useState('');
  const { submit, status, error } = useNewsletterSignup('banner');

  // Shared Supabase-backed submission (same hook as the popup): inline
  // validation, real insert into newsletter_subscribers, 23505 mapped to
  // the already-subscribed outcome. Inline errors only — no native tooltip.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await submit(email);
  };

  const busy = status === 'loading';
  const succeeded = status === 'success' || status === 'already';

  return (
    <section className="bg-bg-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Centered section heading pair — this dark section needs its OWN
            token colors (text-on-dark), so it keeps the same STRUCTURE as
            the shared heading (h2 + mt-2/text-sm h3 description) and stays
            inline rather than importing the light-surface component. It is
            NOT the page's H1: the homepage's one H1 sits on the Latest
            Posts block above. */}
        <h2 className="text-2xl md:text-3xl font-bold text-center text-text-on-dark mb-0">
          Get Weekly Tech Deals &amp; Updates 🔥
        </h2>
        <h3 className="mt-2 text-sm md:text-base font-normal text-center text-text-on-dark/70 mb-6">
          Subscribe for exclusive reviews, new arrivals and tech tips
        </h3>
        <div className="flex flex-col items-center">
          {succeeded ? (
            <p className="text-accent font-medium" role="status">
              {status === 'already'
                ? "You're already subscribed! 🎉"
                : 'Thanks for subscribing! 🎉 Check your inbox soon.'}
            </p>
          ) : (
            <>
              {/* MOBILE: stacked full-width form — the side-by-side row's min-width
                  (~330px from input placeholder + button) overflowed the px-4
                  container on small phones, making the input touch the screen
                  edge. SM+: original side-by-side row, capped at max-w-md. */}
              <form
                noValidate
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full max-w-md"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  disabled={busy}
                  className={`h-12 w-full rounded-lg border bg-text-on-dark px-4 text-text-heading placeholder-text-body focus:outline-none focus:ring-2 disabled:opacity-60 ${
                    error
                      ? 'border-danger ring-1 ring-danger'
                      : 'border-text-heading/10 focus:ring-accent'
                  }`}
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="tactile h-12 w-full sm:w-auto rounded-lg bg-accent px-6 text-text-on-dark font-medium hover:bg-accent-hover disabled:opacity-60"
                >
                  {busy ? 'Subscribing…' : 'Subscribe'}
                </button>
              </form>
              {/* Inline error from the shared hook — validation or insert
                  failure — styled to the site tokens, no native tooltip. */}
              {error && (
                <p className="mt-2 text-sm text-danger" role="alert">
                  {error}
                </p>
              )}
            </>
          )}
          <p className="mt-2 text-text-on-dark/50 text-sm">
            We respect your privacy. Unsubscribe anytime.
          </p>
          <LegalLinks className="mt-1 text-text-on-dark/50 text-center" />
        </div>
      </div>
    </section>
  );
};

export default NewsletterBanner;
