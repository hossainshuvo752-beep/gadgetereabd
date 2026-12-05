import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Jupiter BD handles your data, cookies, and advertising.',
  alternates: { canonical: '/privacy-policy' },
};

/**
 * Privacy Policy — describes what the site ACTUALLY collects, checked against
 * the code on 5 December 2026:
 *   - contact form ................ contact_messages (name, email, subject, message)
 *   - newsletter .................. newsletter_subscribers (email, source)
 *   - account ..................... Supabase Auth (email + password hash) and
 *                                   profiles (display name, optional phone)
 *   - checkout / free order ....... orders, order_items, free_orders
 *                                   (name, phone, email, address, city, note,
 *                                   items, selected payment method)
 *   - analytics ................... first-party only (no GA/GTM/pixels):
 *                                   page views, scroll depth, time on page,
 *                                   device/OS/browser, country/city from the
 *                                   request headers, referring host, and
 *                                   anonymous localStorage ids. No IP stored.
 *   - ads ......................... Google AdSense (ca-pub-8171069652108687)
 *                                   loads site-wide; Google and third-party
 *                                   vendors may set advertising cookies.
 * Every statement below is limited to what those systems do. Update this file
 * whenever a new form, pixel or third-party script is added.
 */

const LAST_UPDATED = 'December 5, 2026';

type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

const SECTIONS: LegalSection[] = [
  {
    heading: '1. Who We Are',
    paragraphs: [
      'Jupiter BD ("we", "our", "us") publishes gadget and car prices, specifications, reviews and buying guides for readers in Bangladesh at https://jupiter.bd. We are an information site: we do not sell or deliver products, and we do not take payment on this site.',
      'This Privacy Policy explains what information we collect, why we collect it, who processes it, and the choices you have. It applies to every page on jupiter.bd.',
    ],
  },
  {
    heading: '2. Information You Give Us',
    paragraphs: ['We only collect the details you type into our forms:'],
    bullets: [
      'Contact form — your name, email address, subject and message. Stored in our contact-messages table so we can read and reply to your enquiry.',
      'Newsletter — your email address, plus a note of which page the signup came from. Stored in our newsletter-subscriber list.',
      'Account registration — your email address and password, handled by our authentication provider (Supabase Auth). We never see or store your password in readable form. We also store the display name you choose and, if you provide it, a phone number.',
      'Checkout and Free Order forms — your name, phone number, email address, delivery address, city, an optional note, the items in your request, and the payment method you select. This is recorded as a request for our records; no payment is collected and nothing is shipped.',
    ],
  },
  {
    heading: '3. Information Collected Automatically',
    paragraphs: [
      'Our analytics are first-party and are written by our own code to our own database. We do not load Google Analytics, Google Tag Manager, Meta Pixel or any other third-party analytics or tracking pixel.',
      'When you browse the site we record:',
    ],
    bullets: [
      'Page views, scroll depth, time on page, and page-load timing.',
      'The page path, the host of the site that referred you, and which links or buttons you click (for example an outbound retailer link).',
      'Device type, operating system and browser, derived from your browser’s user-agent string.',
      'An approximate country and city, derived on our server from the request headers added by our hosting provider.',
      'A randomly generated session ID and an anonymous visitor ID, kept in your browser’s local storage so repeat visits are not counted twice.',
    ],
  },
  {
    heading: '4. Cookies, Local Storage and Web Beacons',
    paragraphs: [
      'A cookie is a small file a site stores in your browser. Local storage is a similar browser store. Web beacons are small transparent images that can record that a page or email was opened. This site uses all three in the limited ways below.',
    ],
    bullets: [
      'Essential storage — remembers your cart, your anonymous analytics IDs, and whether you have already seen the newsletter popup. These are set by us, not by advertisers.',
      'Analytics — the anonymous IDs described in section 3 let us count sessions and page views without identifying you.',
      'Advertising — Google AdSense is loaded on pages with editorial content. Google and its partners may set advertising cookies and web beacons when you visit those pages.',
    ],
  },
  {
    heading: '5. Google Advertising and Third-Party Vendors',
    paragraphs: [
      'We use Google AdSense (publisher ID ca-pub-8171069652108687) to display advertising on pages that carry our editorial content.',
      'Google, as a third-party vendor, uses cookies to serve ads on this site. Google’s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the internet.',
      'Third-party vendors and ad networks may also place and read their own cookies, web beacons or similar technologies on this site, and may collect your IP address and information about your browser as part of serving an ad. We do not control those technologies; their use is governed by their own privacy policies.',
      'You can opt out of personalised advertising from Google at https://adssettings.google.com, and opt out of participating third-party vendors’ use of cookies for personalised advertising at https://www.aboutads.info/choices. You can also block or delete cookies in your browser settings; the site remains readable, though your cart and preferences may not persist.',
    ],
  },
  {
    heading: '6. How We Use Information',
    paragraphs: ['We use the information described above only to:'],
    bullets: [
      'Answer your messages, review requests and corrections.',
      'Send the newsletter you asked for, and stop sending it when you unsubscribe.',
      'Create and secure your account, and show your own profile to you.',
      'Record a product request you submit, so we can follow it up.',
      'Understand which pages are useful, which are not, and where the site breaks.',
      'Protect the site against abuse, spam and fraud.',
      'Serve advertising through Google AdSense.',
    ],
  },
  {
    heading: '7. Who Processes Your Data',
    paragraphs: [
      'We do not sell your personal information, and we do not share it for others to use for their own marketing. We use a small number of service providers that process data on our instructions:',
    ],
    bullets: [
      'Supabase — our database and authentication provider, which stores the form submissions, accounts and analytics records described above.',
      'Vercel — our hosting provider, which serves the site and adds the coarse country/city request headers used by our analytics.',
      'Google — serves advertising through AdSense, as described in section 5.',
    ],
  },
  {
    heading: '8. International Processing',
    paragraphs: [
      'Our providers operate servers outside Bangladesh, so the information described in this policy may be stored or processed in another country. Wherever it is processed, it is handled under this policy and the provider’s own data-protection terms.',
    ],
  },
  {
    heading: '9. How Long We Keep It',
    paragraphs: [
      'We keep contact messages while your enquiry is open and for as long as we need them for reference. Newsletter subscriptions are kept until you unsubscribe. Account details are kept until you ask us to delete the account. Requests submitted through the checkout or Free Order forms are kept as a record of what was asked for.',
      'We do not yet run an automatic deletion schedule. We review stored data periodically and delete what is no longer needed. You can ask us to delete your information at any time using the contact details in section 12.',
    ],
  },
  {
    heading: '10. Security',
    paragraphs: [
      'Form submissions are stored in a database with row-level security, and the public site can insert records but cannot read other people’s records back. Admin access is password-protected, server-side, and uses a signed session cookie that cannot be read or forged from the browser. Passwords are handled by Supabase Auth and are never stored by us in readable form.',
      'No system is perfectly secure. If you believe your data has been exposed, contact us using the details below.',
    ],
  },
  {
    heading: '11. Your Choices and Rights',
    paragraphs: ['You can:'],
    bullets: [
      'Ask us what personal information we hold about you, and ask us to correct or delete it.',
      'Unsubscribe from the newsletter using the link in any email, or by emailing us.',
      'Opt out of personalised advertising at https://adssettings.google.com and https://www.aboutads.info/choices.',
      'Block or delete cookies and local storage in your browser at any time.',
      'Ask us to delete your account and its profile row.',
    ],
  },
  {
    heading: '12. Children',
    paragraphs: [
      'The site is not directed at children under 13, and we do not knowingly collect personal information from children. If you believe a child has sent us information, contact us and we will delete it.',
    ],
  },
  {
    heading: '13. Changes to This Policy',
    paragraphs: [
      'We may update this policy when the site changes — for example if we add a new form, a new provider or a new advertising partner. The "Last updated" date at the top of this page always reflects the current version.',
    ],
  },
  {
    heading: '14. Contact',
    paragraphs: [
      'Questions about this policy, or requests to access or delete your information, can be sent to hossainshuvo752@gmail.com or through the contact page.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <section className="py-12 bg-bg-light min-h-[calc(100vh-64px)]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-text-heading mb-2">Privacy Policy</h1>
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
