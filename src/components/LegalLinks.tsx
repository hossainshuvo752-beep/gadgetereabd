import React from 'react';
import Link from 'next/link';

/**
 * The one privacy/terms line rendered next to every form that collects data
 * (contact, newsletter popup and banner, checkout, free order, register,
 * login). One component so the wording and the two links cannot drift.
 *
 * Colour is left to the caller with `className` — the newsletter forms sit on
 * the dark surface, the rest on the light one.
 */
const LegalLinks: React.FC<{ className?: string }> = ({ className = 'text-text-body' }) => (
  <p className={`text-xs leading-relaxed ${className}`}>
    By submitting this form you agree to our{' '}
    <Link href="/privacy-policy" className="underline hover:text-accent">
      Privacy Policy
    </Link>{' '}
    and{' '}
    <Link href="/terms" className="underline hover:text-accent">
      Terms &amp; Conditions
    </Link>
    .
  </p>
);

export default LegalLinks;
