import React from 'react';
import HomeSectionHeading from './HomeSectionHeading';

const WhyTrustUs: React.FC = () => {
  const trustPoints = [
    {
      id: 1,
      title: 'Sourced, Not Guessed',
      description:
        'Where we test a product ourselves, we say so. Otherwise our guides are based on manufacturer specifications and market research.',
      icon: '✅', // checkmark emoji
    },
    {
      id: 2,
      title: 'No Paid Placements',
      description: 'Brands cannot pay for coverage or a verdict — we take no sponsorships',
      icon: '🛡️', // shield emoji
    },
    {
      id: 3,
      title: 'Bangla Summaries',
      description: 'Selected guides include a short Bangla summary alongside the English article',
      icon: '🌐', // globe emoji (for language)
    },
    {
      id: 4,
      title: 'Community Driven',
      description: 'Built for and shaped by Bangladeshi tech users',
      icon: '👥', // people emoji
    },
  ];

  // mb-8 on mobile / mb-12 from sm up — tightens the About page's
  // stats→trust gap on phones (this component is shared with the Home
  // page; there it sits between 48px-rhythm sections, so the small
  // mobile reduction is invisible there, and desktop is untouched).
  return (
    <section className="mb-8 sm:mb-12 bg-bg-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Centered section heading pair via the SHARED homepage heading
            component (text unchanged). */}
        <HomeSectionHeading
          title="Why Trust Jupiter BD"
          support="Independent guides — no sponsorships, no paid placements"
        />
        {/* Mobile: 2x2 card grid (reference-style); sm+ keeps the previous
            2-col / lg 4-col desktop layout unchanged. */}
        <div className="grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trustPoints.map((point) => (
            <div key={point.id} className="flex flex-col items-center text-center p-4 bg-text-on-dark rounded-lg shadow hover:shadow-md transition-shadow duration-300">
              <div className="mb-4 text-2xl">
                {point.icon}
              </div>
              <h3 className="text-lg font-bold text-text-heading mb-2">
                {point.title}
              </h3>
              <p className="text-text-body text-sm">
                {point.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyTrustUs;
