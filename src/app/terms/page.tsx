import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'The terms that govern your use of the Jupiter BD website.',
  alternates: { canonical: '/terms' },
};

/**
 * Terms & Conditions — describes how the site actually operates (5 December
 * 2026): an information publisher that does not sell or deliver products and
 * does not take payment. Keep this file in step with the checkout, Free Order
 * and contact copy whenever those flows change.
 */

const LAST_UPDATED = 'December 5, 2026';

type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

const SECTIONS: LegalSection[] = [
  {
    heading: '1. Acceptance of Terms',
    paragraphs: [
      'By accessing or using Jupiter BD, you agree to these Terms & Conditions. If you do not agree, please do not use the site.',
      'These terms apply to every page on https://jupiter.bd and to the forms on it. They do not affect any statutory rights you have under Bangladeshi law.',
    ],
  },
  {
    heading: '2. About Jupiter BD',
    paragraphs: [
      'Jupiter BD is an independent technology publication for readers in Bangladesh. We publish prices, specifications, guides, news and buying advice, focused first on phones, PCs, laptops and cars available in the Bangladeshi market.',
      'We are an information site. We do not sell, stock, ship or deliver products, and we do not take payment on this site.',
    ],
  },
  {
    heading: '3. Editorial Independence',
    paragraphs: [
      'Our content is written independently. We take no sponsorships or paid placements, and we do not accept payment in exchange for coverage. Manufacturers do not approve or preview our content before publication. Where we have tested a product ourselves, the article says so; where we have not, the guide is based on manufacturer specifications and market research. Where a product was loaned or provided free of charge for testing, that is disclosed in the article.',
    ],
  },
  {
    heading: '4. Product Pages, Prices and Requests',
    paragraphs: [
      'Product pages, prices and availability are information, not an offer for sale. Prices are checked against Bangladeshi retailers and brand listings on the date recorded on the page; they change often, and you should confirm the current price, warranty and stock with the retailer before buying.',
      'A price marked "Estimated" or "Price unavailable" means we have not confirmed a current Bangladesh figure. It is not a quotation.',
      'The cart, checkout and Free Order forms record a request only. Submitting one does not create a contract, reserve stock, oblige us or anyone else to supply the product, or transfer any payment. No payment is collected on this site.',
    ],
  },
  {
    heading: '5. Purchases from Third-Party Retailers',
    paragraphs: [
      'If we link to external retailers or marketplaces, any purchase you make is a transaction between you and that retailer, governed by their own terms, pricing, warranty, and return policies. Jupiter BD is not a party to those transactions and is not responsible for them.',
    ],
  },
  {
    heading: '6. Intellectual Property',
    paragraphs: [
      'All original content on this site — reviews, articles, guides, graphics, and code — is owned by Jupiter BD unless otherwise stated. You may share and quote our content with clear attribution and a link back. Republishing substantial portions of our content without permission is not allowed.',
      'Product names, brands, and trademarks mentioned on this site belong to their respective owners.',
    ],
  },
  {
    heading: '7. User Contributions',
    paragraphs: [
      'If you submit comments, feedback, review requests, or messages through our forms, you grant us a non-exclusive right to use and respond to that submission. Do not submit unlawful, defamatory, or infringing content.',
    ],
  },
  {
    heading: '8. Accuracy and Availability',
    paragraphs: [
      'We work hard to keep specs, prices, and availability accurate, but technology changes fast and errors happen. Content is provided for general information only — always verify critical details (price, warranty, spec) with the retailer or manufacturer before purchasing.',
    ],
  },
  {
    heading: '9. Disclaimers',
    paragraphs: [
      'The site and its content are provided "as is" without warranties of any kind, express or implied, including fitness for a particular purpose. Use of the site is at your own risk.',
    ],
  },
  {
    heading: '10. Limitation of Liability',
    paragraphs: [
      'To the maximum extent permitted by law, Jupiter BD and its contributors will not be liable for any indirect, incidental, or consequential damages arising from your use of the site or reliance on its content, including purchasing decisions.',
    ],
  },
  {
    heading: '11. Governing Law',
    paragraphs: [
      'These terms are governed by the laws of the People\'s Republic of Bangladesh. Any disputes will be handled in the courts of Bangladesh.',
    ],
  },
  {
    heading: '12. Changes to These Terms',
    paragraphs: [
      'We may update these Terms & Conditions as the site grows. The "Last updated" date above reflects the current version.',
    ],
  },
  {
    heading: '13. Privacy',
    paragraphs: [
      'Our Privacy Policy explains what information we collect through the forms and analytics on this site, who processes it, and how to have it deleted. It forms part of these terms and is available at /privacy-policy.',
    ],
  },
  {
    heading: '14. Contact',
    paragraphs: [
      'Questions about these terms can be sent to hossainshuvo752@gmail.com or through the contact page.',
    ],
  },
];

export default function TermsPage() {
  return (
    <section className="py-12 bg-bg-light min-h-[calc(100vh-64px)]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-text-heading mb-2">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-text-body mb-10">Last updated: {LAST_UPDATED}</p>

        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <div key={section.heading}>
              <h2 className="text-xl font-bold text-text-heading mb-3">
                {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph, i) => (
                <p key={i} className="text-text-body leading-relaxed mb-3">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc list-inside space-y-2 text-text-body">
                  {section.bullets.map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
