"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import type { Product } from '@/lib/products';
import { track } from '@/lib/tracking';
import PriceTag, { priceChannelLine } from '@/components/PriceTag';
import LightboxGallery from '@/components/LightboxGallery';
import ProductActions, { type PurchaseSurface } from '@/components/ProductActions';
import {
  isUpcoming,
  storageOptionsOf,
  specSheetOf,
  variantPrice,
  defaultVersionOf,
  versionOf,
  type ResolvedPrice,
} from '@/lib/products';
import {
  productQuickLookMainAlt,
  productGalleryAlt,
  galleryAltOverride,
} from '@/lib/imageAlt';
import {
  Info,
  Monitor,
  Cpu,
  Camera,
  BatteryCharging,
  Box,
  Signal,
  Fingerprint,
  Sparkles,
  AlertTriangle,
  AppWindow,
  Car,
  Smartphone,
} from 'lucide-react';

/* ---------- color swatch helpers ---------- */

const COLOR_HEX: Record<string, string> = {
  black: '#111827',
  silver: '#c0c4cc',
  green: '#2f6b4f',
  white: '#f4f4f5',
  graphite: '#3f3f46',
  'pale grey': '#d4d4d8',
  blue: '#1d4ed8',
  red: '#dc2626',
};

// Marketing color names whose first word alone is not enough — matched on the
// full lowercase name first, then on any known color word inside the name.
const COLOR_HEX_EXTRA: Record<string, string> = {
  'titanium black': '#2e2e33',
  'titanium gray': '#8a8d93',
  'titanium silver': '#c7cbd1',
  'cosmic orange': '#e8722a',
  'deep blue': '#1e3a8a',
  'phantom black': '#151519',
  'mist blue': '#a8c0d8',
  'dune brown': '#8b6d4f',
  'cloud white': '#f2f2f0',
  'emerald lake green': '#2f6b4f',
  'galaxy black': '#18181b',
  'glacier white': '#eef2f5',
  'mist titanium': '#9aa3ad',
  'midnight black': '#131316',
  'fizz blue': '#38bdf8',
};

const COLOR_WORDS: Record<string, string> = {
  black: '#111827',
  silver: '#c0c4cc',
  green: '#2f6b4f',
  white: '#f4f4f5',
  graphite: '#3f3f46',
  'pale grey': '#d4d4d8',
  blue: '#1d4ed8',
  orange: '#e8722a',
  red: '#dc2626',
  brown: '#8b6d4f',
  gray: '#8a8d93',
  grey: '#8a8d93',
  titanium: '#9aa3ad',
};

function colorHex(name: string): string {
  const lower = name.toLowerCase().trim();
  if (COLOR_HEX[lower]) return COLOR_HEX[lower];
  if (COLOR_HEX_EXTRA[lower]) return COLOR_HEX_EXTRA[lower];
  for (const word of Object.keys(COLOR_WORDS)) {
    if (lower.includes(word)) return COLOR_WORDS[word];
  }
  return '#9ca3af';
}

/* ---------- presentational pieces ---------- */

const SECTION_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  'Basic Info': Info,
  'Display': Monitor,
  'Performance': Cpu,
  'Camera System': Camera,
  'Battery & Charging': BatteryCharging,
  'Build & Design': Box,
  'Connectivity': Signal,
  'Sensors': Fingerprint,
  'AI Features': Sparkles,
  'Notable Limitations': AlertTriangle,
  // Car-only section titles (present only when Product.carSpecs is set).
  'Engine & Performance': Cpu,
  'Fuel & Transmission': BatteryCharging,
  'Dimensions & Weight': Box,
  'Seats & Practicality': AppWindow,
  Safety: Fingerprint,
  Features: Sparkles,
};

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  const Icon = SECTION_ICON[title] ?? Info;
  return (
    <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-5">
      <h3 className="flex items-center gap-2 text-base font-semibold text-text-heading mb-3">
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-accent/10 text-accent">
          <Icon className="w-4 h-4" />
        </span>
        {title}
      </h3>
      {children}
    </div>
  );
}

function KeyValue({ label, value }: { label: string; value: string }) {
  // A field the manufacturer does not publish is left as an empty string in
  // the data and the ROW IS OMITTED here — that is how a spec we cannot
  // verify stays off the page instead of printing "TBD" or "N/A".
  if (!value || !value.trim()) return null;
  // The same rule applies to a value that is ONLY the "N/A" marker — the
  // devices with no display, RAM or storage (earbuds, power bank, robot
  // vacuum, watch) carry "N/A" in those fields, and a row reading "RAM: N/A"
  // is noise. A value that carries real words as well ("N/A (mains powered)")
  // still renders. Commas and spaces are stripped first, so a composed row
  // of nothing but markers ("N/A, N/A") is omitted too.
  if (/^n\/a$/i.test(value.replace(/[\s,]+/g, ''))) return null;
  // Two-column CSS GRID row (not flex): the label owns a fixed-width left
  // column (min 90px, max 35%), the value owns the rest — a long value can
  // only ever wrap WITHIN its own column, never below/into the label space
  // (the old flex-wrap made wrapped values stack under the label, reading
  // as one merged blob). items-start pins the label to the row top; the
  // border + padding keep even 3-line values reading as one pair.
  // SECONDARY compactness: very long values render one step smaller on
  // mobile only (md: restores the standard size) — no information trimmed.
  const long = value.length > 40;
  return (
    <div className="grid grid-cols-[minmax(90px,35%)_1fr] items-start gap-x-4 py-1.5 border-b border-text-heading/10 last:border-b-0">
      <span className="text-sm font-medium text-text-body">{label}</span>
      <span
        className={`min-w-0 break-words ${
          // long (wrapping) values read better left-aligned inside their
          // column; short ones keep the tidy right edge.
          long ? 'text-left text-[13px] md:text-sm' : 'text-right text-sm'
        } text-text-heading`}
      >
        {value}
      </span>
    </div>
  );
}

function IconList({ items }: { items: string[] }) {
  if (items.length === 0) return <span className="text-sm text-text-body">None</span>;
  return (
    <ul className="space-y-1.5 mt-1">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-2 text-sm text-text-body">
          <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function VariantButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}              className={`tactile px-4 py-1.5 text-sm rounded-md border ${
        selected
          ? 'border-accent bg-accent/10 text-accent-hover font-semibold'
          : 'border-text-heading/20 bg-text-on-dark text-text-body hover:border-accent/50'
      }`}
    >
      {children}
    </button>
  );
}

/* ---------- detail view ---------- */

/**
 * FEATURE FLAG — availability/warranty/release-date pill row under the
 * product title. Currently OFF: the row kept overlapping on mobile, and its
 * info is redundant (CTA button row communicates availability; release
 * date + warranty live in Additional Info). Flip to true to restore the
 * pills everywhere (Quick Look + Shop detail share this component).
 */
const SHOW_AVAILABILITY_BADGES = false;

/** The ONE line a page shows when a selected configuration exists but has no
 *  verified Bangladesh price (car trims today, the realme C85 Pro's
 *  8GB/256GB from 7 December 2026). Same sentence on every surface. */
const NO_VARIANT_PRICE_LINE =
  '(Price not published for this variant — no verified Bangladesh figure)';

/**
 * Full Quick Look detail layout for any product: sticky gallery column on the
 * left (native CSS sticky), info column on the right, sectioned spec cards below.
 */
const QuickLookDetail: React.FC<{
  product: Product;
  /** Render the full-width sectioned Specifications below the CTA row?
   *  Quick Look pages keep it (default true); the Shop detail page ends at
   *  the Add to Cart / Buy Now / Notify Me buttons and omits it. */
  showFullSpecs?: boolean;
  /** Which detail surface this is — 'shop-detail' for /shop/[slug],
   *  'quick-look' for /quick-look/[slug]. Forwarded to ProductActions so
   *  Buy Now / Free Order / Notify Me clicks are attributed correctly. */
  surface?: PurchaseSurface;
}> = ({ product, showFullSpecs = true, surface = 'quick-look' }) => {
  // Gallery + variant state
  // Funnel signal (fire-and-forget, once per mount): a product detail page
  // was actually viewed with this product's data.
  useEffect(() => {
    track('product_view', { product_id: product.id, surface });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id, surface]);

  const [activeImage, setActiveImage] = useState(0);
  // Real photo gallery (hero first) when the product has one; empty for
  // products still on the placeholder flow (single gray box, no thumbs).
  const galleryImages: string[] =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : product.heroImage
        ? [product.heroImage]
        : [];
  // VERSIONS (Global / China) — the optional dimension ABOVE color. Products
  // without `versions` never render the Version row and keep the exact gallery,
  // color, storage and spec behavior they had before.
  const versions = product.versions ?? [];
  const hasVersions = versions.length > 0;
  const defaultVersion = defaultVersionOf(product);
  const [activeVersionId, setActiveVersionId] = useState(defaultVersion?.id ?? '');
  const version = versions.find((v) => v.id === activeVersionId) ?? defaultVersion;
  // Color→image sets for the SELECTED version. Absent/empty = the product has
  // no color-specific photos → NO color selector is rendered at all (nothing
  // meaningful to select) and the flat gallery shows instead.
  const colorImages = (version ? version.colorImages : product.colorImages) ?? [];
  const showColorSwatches = colorImages.length > 0;
  // `null` = the DEFAULT (numbered) gallery is showing. Only a product that
  // opts in with `defaultGalleryFirst` starts here; every other product starts
  // on its first colour, exactly as before.
  const [activeColor, setActiveColor] = useState<number | null>(
    product.defaultGalleryFirst && colorImages.length > 0 ? null : 0
  );
  const [activeStorage, setActiveStorage] = useState(0);
  // Deep link: /quick-look/<slug>?version=china opens on that version. Read on
  // the client (window.location) so the route stays statically rendered and
  // the server-rendered default / canonical URL stay version-free.
  useEffect(() => {
    if (!hasVersions) return;
    const requested = versionOf(product, new URLSearchParams(window.location.search).get('version'));
    if (requested && requested.id !== activeVersionId) {
      setActiveVersionId(requested.id);
      setActiveColor(product.defaultGalleryFirst ? null : 0);
      setActiveStorage(0);
      setActiveImage(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // While a color is selected, that color's images REPLACE the flat gallery.
  // Products with `defaultGalleryFirst` keep the numbered gallery as a state of
  // its own: clicking the active colour again (or the Default chip) returns to
  // it. Without the flag `activeColor` is always numeric and this is false, so
  // every existing page behaves byte for byte as before.
  const showingDefaultGallery = showColorSwatches && activeColor === null;
  const activeGallery: string[] =
    showColorSwatches && !showingDefaultGallery
      ? colorImages[activeColor as number]?.images ?? galleryImages
      : galleryImages;
  // Keeps prev/next + display consistent even if state ever overshoots.
  const activeIdx = activeGallery.length > 0 ? activeImage % activeGallery.length : 0;

  // The spec sheet for the SELECTED version: the base sheet with that
  // version's overrides merged (cameras, battery, charging, body…).
  const spec = specSheetOf(product, version?.id);
  // CAR-ONLY switch: when the product carries carSpecs the shared template
  // renders car labels/sections; every other product follows the unchanged
  // phone/PC path below.
  const baseCar = product.carSpecs;
  // CAR variants (engine/grade) — the shared "Choose Variant" card renders a
  // Variant row for these, and the selection drives BOTH the price and the
  // spec rows below. Absent = the single-spec page exactly as before.
  const carVariants = product.carVariants ?? [];
  const [activeCarVariant, setActiveCarVariant] = useState(0);
  const carVariant = carVariants.length
    ? carVariants[Math.min(activeCarVariant, carVariants.length - 1)]
    : undefined;
  const car = baseCar
    ? { ...baseCar, ...(carVariant?.specs ?? {}) }
    : undefined;

  // Storage/variant options (e.g. "256GB/512GB UFS 4.0" -> ["256GB", "512GB UFS 4.0"])
  // — the same split every surface uses via storageOptionsOf(). A version
  // product lists exactly its PRICED options instead, so an unpriced
  // combination can never be selected.
  const storageOptions: string[] = version
    ? version.variants.map((v) => v.label)
    : storageOptionsOf(product);

  // Selected-variant pricing — the displayed price follows the chosen option.
  // Package options (purchaseOptions) take priority when present; otherwise
  // the storage selection drives the price.
  const purchaseOptions: string[] = product.purchaseOptions ?? [];
  const [activePurchase, setActivePurchase] = useState(0);
  const selectedOptionLabel =
    purchaseOptions.length > 0
      ? purchaseOptions[Math.min(activePurchase, purchaseOptions.length - 1)]
      : storageOptions[activeStorage] ?? null;
  // A variant-level VAT note (when the source marks only one configuration
  // "+ VAT") wins over the product-level priceVatNote for that selection.
  const selectedVariantVatNote =
    version?.variants.find((v) => v.label === selectedOptionLabel)?.priceVatNote ??
    product.variants?.find((v) => v.label === selectedOptionLabel)?.priceVatNote;
  // A SELECTED car variant owns the price box; cars without variants and
  // every other product keep the existing variantPrice path byte for byte.
  const resolvedPrice: ResolvedPrice =
    car && carVariant
      ? {
          price: carVariant.price,
          oldPrice: null,
          priceEstimated:
            carVariant.price !== null && carVariant.priceEstimated !== false,
        }
      : variantPrice(product, selectedOptionLabel, version?.id);
  // The price box's ONE channel line — built by the shared price component
  // from priceChannel + brand + this selection, so Quick Look and Shop always
  // print the same sentence. null = no line (channel not recorded).
  const channelLine =
    car && carVariant
      ? carVariant.price === null
        ? NO_VARIANT_PRICE_LINE
        : product.priceEstimateLine ?? null
      : resolvedPrice.price === null
        ? /* A listed configuration nobody prices officially: no channel can
             be claimed for a figure that does not exist. */
          NO_VARIANT_PRICE_LINE
        : priceChannelLine(product, {
          variantLabel: selectedOptionLabel,
          version: version ?? null,
          // Only a versioned product passes this, so an approximate import
          // price is labelled as such while every other page keeps its
          // product-level wording.
          priceEstimated: version ? resolvedPrice.priceEstimated : undefined,
          priceVatNote: selectedVariantVatNote,
        });

  // One click on a version button swaps EVERYTHING that belongs to it: its
  // gallery (back to the first image), its colors (first preselected), its
  // priced storage options and, through `spec` above, its differing specs.
  const switchVersion = (id: string) => {
    setActiveVersionId(id);
    setActiveColor(product.defaultGalleryFirst ? null : 0);
    setActiveStorage(0);
    setActivePurchase(0);
    setActiveImage(0);
  };

  // Keep the color selection inside bounds (defensive; no render-phase setState).
  const safeActiveColor = showColorSwatches && !showingDefaultGallery
    ? Math.min(activeColor as number, colorImages.length - 1)
    : 0;
  // Alt label for a gallery image: the colour, plus the VERSION when this
  // product has versions, so every gallery/thumbnail/lightbox alt names both
  // ("Frost Blue (Global version)"). Products without versions pass the
  // colour alone — byte-identical alt text to before this change.
  const galleryVariantLabel = (color?: string) =>
    color ? `${color}${version ? ` (${version.shortLabel} version)` : ''}` : undefined;
  const activeColorName =
    showColorSwatches && !showingDefaultGallery ? colorImages[safeActiveColor]?.color : undefined;
  // Amazon-style "see all" lightbox for galleries with more than MAX_THUMBS images.
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const MAX_THUMBS = 3;
  // More than MAX_THUMBS + 1 images (>4): show 3 thumbs + the "+N" tile.
  // MAX_THUMBS + 1 or fewer (≤4): show them ALL inline, no tile.
  const showSeeAll = activeGallery.length > MAX_THUMBS + 1;
  const inlineThumbs = showSeeAll
    ? activeGallery.slice(0, MAX_THUMBS)
    : activeGallery;

  // Storage variants (see storageOptions above)

  // "Spec data completeness": how many of SIX key spec fields this page
  // actually fills — display type, processor, rear camera, battery capacity,
  // network and AI features. Not a score of the product: a percentage of a
  // fixed six-item checklist, computed from the SELECTED version's sheet so it
  // is per-version and deterministic (the Global sheet is the base, China's
  // overrides are merged in). A field holding the "None"/"N/A" marker or
  // nothing at all counts as unfilled; real data counts as filled. Because it
  // is six of the sheet's ~35 fields, most complete pages read 100% — that is
  // what the label says, and nothing more.
  const present = (v: string) => !!v && v.trim() !== '' && v !== 'None' && v !== 'N/A';
  const filled = [
    present(spec.display.type),
    present(spec.performance.processor),
    present(spec.cameraSystem.rear),
    present(spec.batteryCharging.capacity),
    present(spec.connectivity.network),
    spec.aiFeatures.length > 0,
  ].filter(Boolean).length;
  const specScore = Math.round((filled / 6) * 100);

  // The currently selected variant ("Titanium Black / 512GB"), composed once
  // and handed to ProductActions — Add to Cart, Buy Now and Free Order all
  // carry the same selection.
  // Does this product have anything to choose at all? Products whose data
  // has no color photos, no package options and no real storage dimension
  // (the HomeView) render no variant card, and the price card then takes
  // the full row instead of leaving an empty half-width box.
  const hasVariantChoices =
    showColorSwatches ||
    storageOptions.length > 0 ||
    purchaseOptions.length > 0 ||
    carVariants.length > 1;

  const selectedVariant = (() => {
    const chosenColor =
      showColorSwatches && !showingDefaultGallery
        ? colorImages[safeActiveColor]?.color ?? 'Standard'
        : 'Standard';
    const chosenStorage = storageOptions[activeStorage] ?? '';
    const chosenPackage = purchaseOptions[activePurchase] ?? '';
    return (
      [version?.shortLabel, chosenPackage || chosenColor, chosenStorage]
        .filter(Boolean)
        .join(' / ') || 'Standard'
    );
  })();

  return (
    <section className="py-5 md:py-10 bg-bg-light min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ===== Title block ===== */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-text-body mb-1">
              {car ? <Car className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
              <span className="font-semibold text-text-heading">{spec.basicInfo.brand}</span>
            </div>
            <h1 className="text-3xl font-bold text-text-heading">{product.h1 ?? product.title}</h1>
            {/* Optional per-product subtitle (muted H2 right under the H1).
                Only products whose data sets `h1Subtitle` render it. */}
            {product.h1Subtitle && (
              <h2 className="mt-1 text-base md:text-lg font-normal text-text-body">
                {product.h1Subtitle}
              </h2>
            )}
          </div>
        </div>

        {/* Status pills — TEMPORARILY HIDDEN via SHOW_AVAILABILITY_BADGES.
            Why: the row kept overlapping/clipping on mobile (long data-driven
            labels like "Upcoming — Pre-Order Open" + "Released Aug 2026"
            can't fit small screens), and the information is redundant —
            availability is already communicated by the CTA button row
            (Add to Cart / Buy Now / Pre-Order / Notify Me), while release
            date and warranty live in the Additional Info table.
            To restore: flip the flag below to true. */}
        {SHOW_AVAILABILITY_BADGES && (
          <div className="flex flex-nowrap items-center gap-1.5 md:gap-2 mb-3 md:mb-6 overflow-x-auto hide-scrollbar">
            <span className="inline-flex items-center gap-1 min-w-0 truncate px-2 py-0.5 text-[11px] md:px-3 md:py-1 md:text-xs rounded-full font-semibold bg-accent/10 text-accent-hover">
              {/* "Released" is the data's own status word, not a stock claim:
                  nothing here holds stock or ships. */}
              {isUpcoming(product) ? '◌ Upcoming — Announced' : '● Released'}
            </span>
            <span className="inline-flex items-center gap-1 min-w-0 truncate px-2 py-0.5 text-[11px] md:px-3 md:py-1 md:text-xs rounded-full font-semibold bg-bg-dark-secondary/10 text-text-heading border border-text-heading/10">
              Official Warranty
            </span>
            <span className="inline-flex items-center gap-1 min-w-0 truncate px-2 py-0.5 text-[11px] md:px-3 md:py-1 md:text-xs rounded-full font-semibold bg-bg-dark-secondary/10 text-text-heading border border-text-heading/10">
              Released {spec.basicInfo.releaseDate}
            </span>
          </div>
        )}

        {/* ===== Highlight strip ===== */}
        <div className="hidden lg:grid grid-cols-5 gap-4 mb-8">
          {(car
            ? [
                { icon: Cpu, value: car.engine.split(' — ')[0], label: 'Engine' },
                { icon: BatteryCharging, value: car.fuel.split(' or ')[0], label: 'Fuel' },
                { icon: Signal, value: car.transmission, label: 'Transmission' },
                { icon: AppWindow, value: car.seats.split(';')[0], label: 'Seats' },
                { icon: Box, value: car.drivetrain.split(' (')[0], label: 'Drive' },
              ]
            : [
                { icon: Cpu, value: spec.performance.processor, label: 'Processor' },
                { icon: Camera, value: spec.cameraSystem.rear.split('+')[0].trim(), label: 'Main Camera' },
                { icon: Monitor, value: spec.display.size, label: 'Display' },
                { icon: BatteryCharging, value: spec.batteryCharging.capacity, label: 'Battery' },
                { icon: AppWindow, value: spec.performance.os, label: 'OS' },
              ]
          ).map((h, i) => (
            <div key={i} className="flex items-center gap-3 bg-text-on-dark border border-text-heading/10 rounded-lg p-3">
              <h.icon className="w-6 h-6 text-accent shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-text-heading truncate">{h.value}</div>
                <div className="text-xs text-text-body">{h.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ===== Two-column hero: gallery left (sticky), info right ===== */}
        <div className="grid gap-4 md:gap-8 lg:grid-cols-5 mb-6 md:mb-10">
          {/* LEFT — gallery (2/5). Native CSS sticky below the 64px header
              (top-24 = 96px = 64px header + 32px gap); releases when the row ends.
              min-w-0: lets the column shrink below the gallery's min-content
              width on mobile — without it the thumb strip's intrinsic width
              pushed the whole grid past the viewport. */}
          <div className="lg:col-span-2 lg:sticky lg:top-24 lg:self-start min-w-0">
            {/* ONE framed gallery unit on every breakpoint: the main image
                and its thumbnails share a single bordered container. DOM
                order is [thumbs, main]; flex-col-reverse shows main on top
                with a horizontal thumb row below on mobile/tablet, while
                lg:flex-row moves the thumbs into a VERTICAL column on the
                LEFT of the main image (Amazon-style rail, scrollable when
                a future gallery grows past the column height). */}
            <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-2.5 md:p-4 min-w-0">
              <div className="flex flex-col-reverse gap-2 md:gap-3 min-w-0 lg:flex-row lg:gap-4 lg:items-start">
                {/* thumbnails — horizontal SCROLLABLE row on mobile (more
                    thumbs than fit swipe sideways instead of pushing the
                    page wide — the root cause of the mobile overflow),
                    vertical column on desktop; same "+N" see-all tile rule
                    as before */}
                {activeGallery.length > 0 ? (
                  <div className="flex gap-3 overflow-x-auto hide-scrollbar lg:flex-col lg:overflow-x-visible lg:w-20 lg:max-h-[26rem] lg:overflow-y-auto shrink-0 min-w-0">
                    {inlineThumbs.map((img, i) => (
                      <button
                        key={img}
                        onClick={() => setActiveImage(i)}
                        aria-label={`View image ${i + 1}`}
                        className={`tactile relative aspect-square w-16 md:w-20 shrink-0 rounded-md overflow-hidden border ${
                          activeIdx === i
                            ? 'border-accent bg-accent/10'
                            : 'border-text-heading/10 bg-text-on-dark hover:border-accent/50'
                        }`}
                      >
                        <Image
                          src={img}
                          alt={productGalleryAlt(product, i, activeGallery.length, galleryVariantLabel(activeColorName), img)}
                          fill
                          /* w-16 on phones, w-20 from md — declared 80px
                             made DPR-2 phones fetch the 256px variant for a
                             64px box. */
                          sizes="(max-width: 767px) 64px, 80px"
                          className="object-contain p-0.5"
                        />
                      </button>
                    ))}
                    {showSeeAll && (
                      <button
                        onClick={() => setLightboxOpen(true)}
                        aria-label={`See all ${activeGallery.length} images`}
                        className="relative aspect-square w-20 shrink-0 rounded-md overflow-hidden border transition-colors bg-bg-dark/60 hover:bg-bg-dark/80"
                      >
                        <Image
                          src={activeGallery[MAX_THUMBS]!}
                          alt=""
                          fill
                          sizes="80px"
                          className="object-cover opacity-40"
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-text-on-dark">
                          +{activeGallery.length - MAX_THUMBS}
                        </span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-3 overflow-x-auto hide-scrollbar lg:grid-cols-1 lg:overflow-x-visible lg:w-20 shrink-0 min-w-0">
                    {[0, 1, 2].map((i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImage(i)}                          className={`h-16 md:h-20 rounded-md flex items-center justify-center text-xs border transition-colors ${
                          activeImage === i
                            ? 'border-accent text-text-body bg-accent/10'
                            : 'border-text-heading/10 bg-text-on-dark text-text-body hover:border-accent/50'
                        }`}
                      >
                        {i === 0 ? product.imageAlt : `View ${i + 1}`}
                      </button>
                    ))}
                    <button
                      disabled
                      className="h-16 md:h-20 rounded-md flex items-center justify-center text-xs border border-text-heading/10 bg-text-on-dark text-text-body cursor-default"
                    >
                      +3
                    </button>
                  </div>
                )}

                {/* main image — Spec Score badge and prev/next arrows ride
                    on the image box itself (correct in both layouts) */}
                <div className="relative aspect-square w-full bg-bg-dark-secondary/10 flex items-center justify-center rounded-md overflow-hidden">
                  {/* Spec Score badge overlay — phone/PC pages only. A car
                      spec sheet is not graded by the phone-field formula. */}
                  {!car && (
                    <div className="absolute top-3 left-3 z-10 bg-bg-dark text-text-on-dark rounded-lg px-3 py-2 shadow-md">
                      <div className="text-[10px] uppercase tracking-wide leading-tight text-text-on-dark/70">Spec data completeness</div>
                      <div className="text-lg font-bold text-accent leading-none">{specScore}%</div>
                    </div>
                  )}
                  {activeGallery.length > 0 ? (
                    <>
                      {/* Quick Look main image carries the price-keyword alt
                          (exactly once per page, Quick Look ONLY). */}
                      <Image
                        src={activeGallery[activeIdx]!}
                        /* A per-image override describes the ACTIVE image; the
                           thumbnail above renders the same file on the same
                           page, so the main image adds its placement to stay
                           unique (duplicate alt on one page fails the build
                           guard). Products without galleryAlts are unchanged. */
                        alt={
                          galleryAltOverride(product, activeGallery[activeIdx])
                            ? `${galleryAltOverride(product, activeGallery[activeIdx])} — main product image`
                            : version && activeColorName
                              ? productQuickLookMainAlt(
                                  product,
                                  `${version.shortLabel} version in ${activeColorName}`
                                )
                              : productQuickLookMainAlt(product)
                        }
                        fill
                        /* Full-width single column below lg; from 1024 the
                           gallery sits beside the 80px thumb rail and the
                           price box, so the box is only ~235px at 1024 and
                           ~337px at 1280+ (was 100vw at exactly 1024). */
                        sizes="(max-width: 1023px) 100vw, (max-width: 1279px) 240px, 340px"
                        onClick={showSeeAll ? () => setLightboxOpen(true) : undefined}
                        className={`object-contain p-2 ${showSeeAll ? 'cursor-zoom-in' : ''}`}
                        priority
                      />
                    </>
                  ) : (
                    <span className="text-text-body text-sm">
                      {activeImage === 0 ? product.imageAlt : `View ${activeImage + 1}`}
                    </span>
                  )}
                  {/* prev / next */}
                  <button
                    aria-label="Previous image"
                    onClick={() =>
                      activeGallery.length > 0 &&
                      setActiveImage((activeImage + activeGallery.length - 1) % activeGallery.length)
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-text-on-dark border border-text-heading/10 shadow flex items-center justify-center text-text-body hover:text-accent"
                  >
                    ‹
                  </button>
                  <button
                    aria-label="Next image"
                    onClick={() =>
                      activeGallery.length > 0 && setActiveImage((activeImage + 1) % activeGallery.length)
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-text-on-dark border border-text-heading/10 shadow flex items-center justify-center text-text-body hover:text-accent"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>
            {/* Visible product-level gallery note (only when the data sets
                one — e.g. "Images are renders…" for the HomeView). */}
            {product.galleryNote && (
              <p className="mt-2 text-xs text-text-body">{product.galleryNote}</p>
            )}
          </div>

          {/* RIGHT — info (3/5) */}
          <div className="lg:col-span-3 space-y-4 md:space-y-6">
            {/* Variant (left) + Price (right) — side-by-side on desktop,
                stacked Variant-first on mobile. One grid row so both boxes
                stretch to equal height. */}
            <div
              className={
                hasVariantChoices
                  ? 'grid gap-4 md:gap-6 md:grid-cols-2 items-stretch'
                  : 'grid gap-4 md:gap-6 items-stretch'
              }
            >
              {/* variant selector — only when the product has something to
                  choose (color swatches, package options or storage). */}
              {hasVariantChoices && (
              <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-3.5 md:p-5">
                <h2 className="text-base font-semibold text-text-heading mb-3 md:mb-4">Choose Variant</h2>
                <div className="space-y-3 md:space-y-4">
                  {/* CAR variant — engine/grade selector. A vertical radio list
                      (the reference's variant panel) so the label, the price
                      and the estimated/unavailable state are readable at a
                      glance; selecting one swaps the price box and the car
                      spec rows. The rest of the page (gallery, guide, CTA)
                      is intentionally unchanged. */}
                  {carVariants.length > 1 && carVariant && (
                    <div>
                      <div className="text-sm font-medium text-text-body mb-2">
                        Variant: <span className="text-text-heading">{carVariant.label}</span>
                      </div>
                      <div role="radiogroup" aria-label="Vehicle variant" className="space-y-2">
                        {carVariants.map((v, i) => {
                          const selected = v.id === carVariant.id;
                          const variantPrice = {
                            price: v.price,
                            oldPrice: null,
                            priceEstimated:
                              v.price !== null && v.priceEstimated !== false,
                          } as ResolvedPrice;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => {
                                setActiveCarVariant(i);
                                setActiveImage(0);
                              }}
                              className={`tactile w-full flex items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-left ${
                                selected
                                  ? 'border-accent bg-accent/10'
                                  : 'border-text-heading/10 bg-text-on-dark hover:border-accent/50'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <span
                                  aria-hidden="true"
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                    selected ? 'border-accent' : 'border-text-heading/30'
                                  }`}
                                >
                                  {selected && (
                                    <span className="h-2 w-2 rounded-full bg-accent" />
                                  )}
                                </span>
                                <span
                                  className={`truncate text-sm ${
                                    selected
                                      ? 'font-semibold text-accent-hover'
                                      : 'font-medium text-text-heading'
                                  }`}
                                >
                                  {v.label}
                                </span>
                              </span>
                              <PriceTag
                                product={product}
                                resolved={variantPrice}
                                className="shrink-0 text-xs md:text-sm"
                              />
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-xs text-text-body leading-relaxed">
                        {carVariant.summary}
                      </p>
                    </div>
                  )}
                  {/* Version — first, because it decides the gallery, the
                      colors, the priced storage options and the specs below.
                      Rendered ONLY for products that declare versions. */}
                  {hasVersions && version && (
                    <div>
                      <div className="text-sm font-medium text-text-body mb-2">
                        Version: <span className="text-text-heading">{version.label}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {versions.map((v) => (
                          <VariantButton
                            key={v.id}
                            selected={v.id === version.id}
                            onClick={() => switchVersion(v.id)}
                          >
                            {v.label}
                          </VariantButton>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Color swatches — rendered ONLY when the product has
                      color-specific photos (colorImages). No color images =
                      no selector, per the catalog rule. */}
                  {showColorSwatches && (
                    <div>
                      <div className="text-sm font-medium text-text-body mb-2">
                        Color: <span className="text-text-heading">{activeColorName ?? 'Default'}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        {/* "Default" = the numbered gallery. Rendered only for a
                            product that opted into it (defaultGalleryFirst). */}
                        {product.defaultGalleryFirst && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveColor(null);
                              setActiveImage(0);
                            }}
                            aria-pressed={showingDefaultGallery}
                            aria-label="Default images"
                            title="Default images"
                            className={`px-2.5 h-8 rounded-full border text-xs font-medium transition-colors ${
                              showingDefaultGallery
                                ? 'border-accent text-accent-hover bg-accent/10 font-semibold'
                                : 'border-text-heading/20 text-text-body hover:border-accent/50'
                            }`}
                          >
                            Default
                          </button>
                        )}
                        {colorImages.map((ci, i) => (
                          <button
                            key={ci.color}
                            aria-label={ci.color}
                            title={ci.color}
                            onClick={() => {
                              setActiveColor(activeColor === i ? null : i);
                              setActiveImage(0); // restart on the new color's hero
                            }}
                            className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                              !showingDefaultGallery && safeActiveColor === i
                                ? 'border-accent scale-110'
                                : 'border-text-heading/10 hover:border-text-heading/40'
                            }`}
                            style={{ backgroundColor: colorHex(ci.color) }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Package/bundle options (e.g. DJI Standard vs Adventure
                      Combo) — a purchasable dimension, not a color. Drives
                      the variant price like storage does. */}
                  {purchaseOptions.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-text-body mb-2">Package:</div>
                      <div className="flex flex-wrap gap-2">
                        {purchaseOptions.map((opt, i) => (
                          <VariantButton
                            key={opt}
                            selected={activePurchase === i}
                            onClick={() => setActivePurchase(i)}
                          >
                            {opt}
                          </VariantButton>
                        ))}
                      </div>
                    </div>
                  )}
                  {storageOptions.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-text-body mb-2">Storage:</div>
                      <div className="flex flex-wrap gap-2">
                        {storageOptions.map((opt, i) => (
                          <VariantButton
                            key={opt}
                            selected={activeStorage === i}
                            onClick={() => setActiveStorage(i)}
                          >
                            {opt}
                          </VariantButton>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              )}

              {/* price info — no CTA ("Check Latest Price" removed); content
                  vertically centered to fill the space beside the variant box.
                  Shows the SELECTED VARIANT's price (variantPrice) — updates
                  immediately when storage changes. */}
              <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-3.5 md:p-5 flex flex-col justify-center">
                {/* Confirmed vs estimated price. */}
                <div className="text-3xl font-bold">
                  <PriceTag product={product} resolved={resolvedPrice} />
                </div>
                {/* ONE channel line under the price. It follows the selected
                    variant and version, and disappears entirely when the
                    product's channel is not recorded. */}
                {channelLine && (
                  <div className="text-sm text-text-body mt-1">{channelLine}</div>
                )}
              </div>
            </div>

            {/* key specifications (right column summary) */}
            <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-5">
              <h2 className="text-base font-semibold text-text-heading mb-4">Key Specifications</h2>
              <div className="space-y-1">
                {car ? (
                  <>
                    <KeyValue label="Engine" value={car.engine} />
                    <KeyValue label="Power" value={car.power} />
                    <KeyValue label="Fuel" value={car.fuel} />
                    <KeyValue label="Transmission" value={car.transmission} />
                    <KeyValue label="Drive" value={car.drivetrain} />
                    <KeyValue label="Seats" value={car.seats} />
                    <KeyValue label="Dimensions" value={car.dimensions} />
                  </>
                ) : (
                  <>
                    <KeyValue label="Display" value={`${spec.display.size}, ${spec.display.type}, ${spec.display.refreshRate}`} />
                    <KeyValue label="Processor" value={spec.performance.processor} />
                    <KeyValue label="RAM" value={spec.performance.ram} />
                    <KeyValue label="Storage" value={spec.performance.storage} />
                    <KeyValue label="Main Camera" value={spec.cameraSystem.rear} />
                    <KeyValue label="Battery" value={`${spec.batteryCharging.capacity}, ${spec.batteryCharging.charging}`} />
                    <KeyValue label="OS" value={spec.performance.os} />
                  </>
                )}
              </div>
            </div>

            {/* additional info */}
            <div className="bg-text-on-dark border border-text-heading/10 rounded-lg p-5">
              <h2 className="text-base font-semibold text-text-heading mb-4">Additional Info</h2>
              <div className="space-y-1">
                {car ? (
                  <>
                    <KeyValue label="Brand" value={spec.basicInfo.brand} />
                    <KeyValue label="Model" value={spec.basicInfo.model} />
                    <KeyValue label="Generation" value={car.generation} />
                    <KeyValue label="Body type" value={car.bodyType} />
                    <KeyValue label="Weight" value={car.weight} />
                    <KeyValue label="Fuel tank" value={car.fuelTank} />
                  </>
                ) : (
                  <>
                    <KeyValue label="Brand" value={spec.basicInfo.brand} />
                    <KeyValue label="Model" value={spec.basicInfo.model} />
                    <KeyValue label="Released" value={spec.basicInfo.releaseDate} />
                    <KeyValue label="Weight" value={spec.buildDesign.weight} />
                    <KeyValue label="Network" value={spec.connectivity.network} />
                    <KeyValue label="Bluetooth" value={spec.connectivity.bluetooth} />
                  </>
                )}
              </div>
            </div>

            {/* CTA buttons — the SHARED ProductActions row (Buy Now + Add to
                Cart, or Free Order only, plus Notify Me in both modes). Never
                hand-roll purchase buttons here. */}
            <ProductActions
              product={product}
              surface={surface}
              layout="detail"
              variant={selectedVariant}
              /* A version may have its own purchase mode: the Redmi Note 17
                 Pro's official unit buys normally, its China unit is
                 information only (Notify Me). Absent = product mode. A
                 configuration with no confirmed price can only be asked
                 about, never requested at a price — so it drops to Notify
                 Me, the existing no-price action. */
              purchaseMode={
                resolvedPrice.price === null ? 'notify' : version?.purchaseMode
              }
            />
          </div>
        </div>

        {showFullSpecs && (
        <>
        {/* ===== Full-width sectioned specifications ===== */}
        <h2 className="text-2xl font-bold text-text-heading mb-5">Specifications</h2>
        <div className="grid gap-5 md:grid-cols-2 mb-12">
          {car ? (
            <>
              <SectionCard title="Basic Info">
                <KeyValue label="Model" value={spec.basicInfo.model} />
                <KeyValue label="Brand" value={spec.basicInfo.brand} />
                <KeyValue label="Generation" value={car.generation} />
                <KeyValue label="Body type" value={car.bodyType} />
              </SectionCard>

              <SectionCard title="Engine & Performance">
                <KeyValue label="Engine" value={car.engine} />
                <KeyValue label="Power" value={car.power} />
                <KeyValue label="Torque" value={car.torque} />
                <KeyValue label="0–100 km/h" value={car.acceleration} />
                <KeyValue label="Top speed" value={car.topSpeed} />
                <KeyValue label="Fuel economy" value={car.fuelEconomy} />
              </SectionCard>

              <SectionCard title="Fuel & Transmission">
                <KeyValue label="Fuel" value={car.fuel} />
                <KeyValue label="Transmission" value={car.transmission} />
                <KeyValue label="Drive" value={car.drivetrain} />
                <KeyValue label="Fuel tank" value={car.fuelTank} />
              </SectionCard>

              <SectionCard title="Dimensions & Weight">
                <KeyValue label="Dimensions" value={car.dimensions} />
                <KeyValue label="Wheelbase" value={car.wheelbase} />
                <KeyValue label="Weight" value={car.weight} />
                <KeyValue label="Ground clearance" value={car.groundClearance} />
              </SectionCard>

              <SectionCard title="Seats & Practicality">
                <KeyValue label="Seats" value={car.seats} />
                <KeyValue label="Boot space" value={car.bootSpace} />
              </SectionCard>

              <SectionCard title="Safety">
                <IconList items={car.safety} />
              </SectionCard>

              <SectionCard title="Features">
                <IconList items={car.features} />
              </SectionCard>

              <SectionCard title="Notable Limitations">
                <IconList items={car.limitations} />
              </SectionCard>
            </>
          ) : (
            <>
              <SectionCard title="Basic Info">
                <KeyValue label="Model" value={spec.basicInfo.model} />
                <KeyValue label="Brand" value={spec.basicInfo.brand} />
                <KeyValue label="Release Date" value={spec.basicInfo.releaseDate} />
              </SectionCard>

              <SectionCard title="Display">
                <KeyValue label="Type" value={spec.display.type} />
                <KeyValue label="Size" value={spec.display.size} />
                <KeyValue label="Resolution" value={spec.display.resolution} />
                <KeyValue label="Refresh Rate" value={spec.display.refreshRate} />
                <KeyValue label="Protection" value={spec.display.protection} />
              </SectionCard>

              <SectionCard title="Performance">
                <KeyValue label="Processor" value={spec.performance.processor} />
                <KeyValue label="RAM" value={spec.performance.ram} />
                <KeyValue label="Storage" value={spec.performance.storage} />
                <KeyValue label="OS" value={spec.performance.os} />
              </SectionCard>

              <SectionCard title="Camera System">
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium text-text-body">Rear: </span>
                    <span className="text-text-heading">{spec.cameraSystem.rear}</span>
                  </div>
                  <div>
                    <span className="font-medium text-text-body">Front: </span>
                    <span className="text-text-heading">{spec.cameraSystem.front}</span>
                  </div>
                  <div>
                    <span className="font-medium text-text-body">Features:</span>
                    <IconList items={spec.cameraSystem.features} />
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Battery & Charging">
                <KeyValue label="Capacity" value={spec.batteryCharging.capacity} />
                <KeyValue label="Charging" value={spec.batteryCharging.charging} />
              </SectionCard>

              <SectionCard title="Build & Design">
                <KeyValue label="Dimensions" value={spec.buildDesign.dimensions} />
                <KeyValue label="Weight" value={spec.buildDesign.weight} />
                <KeyValue label="Materials" value={spec.buildDesign.materials} />
                <KeyValue label="Colors" value={spec.buildDesign.colors.join(', ')} />
              </SectionCard>

              <SectionCard title="Connectivity">
                <KeyValue label="Network" value={spec.connectivity.network} />
                <KeyValue label="Bluetooth" value={spec.connectivity.bluetooth} />
                <div className="grid grid-cols-[minmax(90px,35%)_1fr] items-start gap-x-4 py-1.5">
                  <span className="text-sm font-medium text-text-body">Ports</span>
                  <span className="text-sm text-text-heading text-right min-w-0 break-words">
                    {spec.connectivity.ports.join(', ')}
                  </span>
                </div>
              </SectionCard>

              <SectionCard title="Sensors">
                <IconList items={spec.sensors} />
              </SectionCard>

              <SectionCard title="AI Features">
                <IconList items={spec.aiFeatures} />
              </SectionCard>

              <SectionCard title="Notable Limitations">
                <IconList items={spec.notableLimitations} />
              </SectionCard>
            </>
          )}
        </div>
        </>
        )}
      </div>
      {/* Amazon-style see-all lightbox — only for galleries larger than the
          inline thumb row; opens on the currently active image. */}
      {lightboxOpen && activeGallery.length > 0 && (
        <LightboxGallery
          images={activeGallery}
          alts={activeGallery.map((img, i) => productGalleryAlt(product, i, activeGallery.length, galleryVariantLabel(activeColorName), img))}
          ariaLabelBase={product.title}
          initialIndex={activeIdx}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </section>
  );
};

export default QuickLookDetail;
