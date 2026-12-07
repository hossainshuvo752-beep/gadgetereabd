"use client";

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { products, slugify } from '@/lib/products';
import { isPurchaseSurface } from '@/components/ProductActions';
import { supabase } from '@/lib/supabase';
import { track } from '@/lib/tracking';
import LegalLinks from '@/components/LegalLinks';

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const EMPTY_FORM: FormState = { name: '', email: '', subject: '', message: '' };

function ContactInner() {
  const searchParams = useSearchParams();
  // "Notify Me" on a product detail page lands here with the product slug and
  // the surface it was clicked from, so the message arrives pre-filled AND
  // the submit can be attributed to that placement.
  const notifySlug = searchParams.get('product') ?? '';
  const notifySurfaceParam = searchParams.get('surface');
  const notifySurface = isPurchaseSurface(notifySurfaceParam)
    ? notifySurfaceParam
    : '';
  const notifyProduct =
    searchParams.get('topic') === 'notify' && notifySlug
      ? products.find((p) => slugify(p.title) === notifySlug)
      : undefined;

  const [form, setForm] = useState<FormState>(() =>
    notifyProduct
      ? {
          name: '',
          email: '',
          subject: `Notify me when ${notifyProduct.title} is available`,
          message: `Please let me know when ${notifyProduct.title} becomes available in Bangladesh.`,
        }
      : EMPTY_FORM
  );
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Persists the message to Supabase (contact_messages, INSERT-only RLS —
  // the same pattern as the newsletter forms): inline validation, real
  // insert, friendly error messages, no native browser tooltips.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.message.trim().length < 5) {
      setError('Please write a slightly longer message.');
      return;
    }
    setSending(true);
    const { error: insertError } = await supabase.from('contact_messages').insert({
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    setSending(false);
    if (insertError) {
      setError('Something went wrong — please try again in a moment.');
      return;
    }
    setSubmitted(true);
    track(
      'contact_submit',
      notifyProduct
        ? { notify: true, product_id: notifyProduct.id, surface: notifySurface }
        : undefined
    );
  };

  const inputClasses =
    'w-full px-4 py-2 border border-text-heading/20 rounded-md text-text-heading placeholder-text-body focus:outline-none focus:ring-2 focus:ring-accent';

  return (
    <section className="min-h-[calc(100vh-64px)] bg-bg-light">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-text-heading mb-2">Contact Us</h1>
        <p className="text-text-body mb-10">
          Have a question, feedback, or a product you want us to review next? Tell us below —
          we read every message.
        </p>

        {notifyProduct && !submitted && (
          <div className="mb-6 rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-text-heading">
            You&apos;re asking to be notified about{' '}
            <span className="font-semibold">{notifyProduct.title}</span> — send
            the message below and we&apos;ll email you when it&apos;s available.
          </div>
        )}

        {/* items-start keeps both columns top-aligned. lg:mt-7 (28px) then anchors
            the sidebar to the FORM'S FIRST FIELD, not the column top: the Name
            label's line box (text-sm = 20px) + its mb-2 (8px) = 28px sit above the
            input, so the "Email us" card's top edge lands exactly on the input's
            top edge. If the Name label's size/margin ever changes, recompute this. */}
        <div className="grid gap-10 lg:grid-cols-5 lg:items-start">
          {/* Form (3/5 on desktop) */}
          <div className="lg:col-span-3">
            {submitted ? (
              <div
                role="status"
                className="bg-text-on-dark border border-text-heading/10 rounded-lg p-8 text-center"
              >
                <div className="text-3xl mb-3">🎉</div>
                <h2 className="text-xl font-bold text-text-heading mb-2">Message sent!</h2>
                <p className="text-text-body mb-6">
                  Thanks for reaching out — your message is in our inbox and
                  we&apos;ll get back to you soon.
                </p>
                <button
                  onClick={() => {
                    setForm(EMPTY_FORM);
                    setSubmitted(false);
                  }}
                  className="px-6 py-2.5 border border-accent text-accent font-medium rounded-md hover:bg-accent/10 transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-text-heading mb-2"
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-text-heading mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label
                    htmlFor="subject"
                    className="block text-sm font-medium text-text-heading mb-2"
                  >
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    required
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="What is it about?"
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-text-heading mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your message…"
                    className={inputClasses}
                  />
                </div>
                {error && (
                  <p role="alert" className="text-sm text-danger">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="px-6 py-2.5 bg-accent text-text-on-dark font-medium rounded-md hover:bg-accent-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {sending ? 'Sending…' : 'Send Message'}
                </button>
                <LegalLinks />
              </form>
            )}
          </div>

          {/* Contact info (2/5 on desktop) — mt only on lg+ where the columns
              sit side by side; on mobile the sidebar stacks below the form */}
          <div className="lg:col-span-2 lg:mt-7 space-y-6">
            <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-5">
              <h2 className="text-base font-semibold text-text-heading mb-2">Email us</h2>
              <a
                href="mailto:hossainshuvo752@gmail.com"
                className="text-accent hover:text-accent-hover font-medium"
              >
                hossainshuvo752@gmail.com
              </a>
              <p className="text-xs text-text-body mt-2">
                We read every message and reply as soon as we can.
              </p>
            </div>

            {/* The "Follow us" social block was removed on 2026-10-22: every
                icon was an href="#" dead link and no real profile URL exists
                yet. Restore it with real URLs, not placeholders. */}

          </div>
        </div>
      </div>
    </section>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <section className="min-h-[calc(100vh-64px)] bg-bg-light">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* The page's ONE H1 is repeated in this Suspense fallback so
                it also exists in the server-rendered HTML (the form itself
                needs useSearchParams, which suspends). Once the form is
                hydrated this fallback is replaced, so the page never shows
                two headings. */}
            <h1 className="text-3xl font-bold text-text-heading mb-2">Contact Us</h1>
            <p className="text-text-body mb-10">
              Have a question, feedback, or a product you want us to review next? Tell us below —
              we read every message.
            </p>
            {/* Server-rendered fallback — this is what a visitor (or a
                crawler) sees before hydration and what anyone with
                JavaScript disabled keeps. It names a real way to reach us
                instead of claiming a form is "loading" forever. */}
            <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-5 max-w-xl">
              <p className="text-text-body mb-2">The contact form needs JavaScript.</p>
              <p className="text-text-body">
                You can email us instead:{' '}
                <a
                  href="mailto:hossainshuvo752@gmail.com"
                  className="text-accent hover:text-accent-hover font-medium"
                >
                  hossainshuvo752@gmail.com
                </a>
              </p>
            </div>
          </div>
        </section>
      }
    >
      <ContactInner />
    </Suspense>
  );
}
