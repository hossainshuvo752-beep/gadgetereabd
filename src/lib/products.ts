import { carProducts } from './carProducts';

/**
 * CAR-ONLY specification block. Present only on Cars entries; its presence
 * switches the shared Quick Look detail template to car labels and sections
 * (engine, fuel, transmission, seats, drive, dimensions, safety). Every other
 * product has no `carSpecs` and renders the phone/PC template byte for byte.
 *
 * Values are verified facts for the generation named in `generation` — not a
 * claim about the exact used car in the photos. Empty strings omit a row.
 */
export interface CarSpecs {
  /** Generation and model years the images show, e.g. "4M pre-facelift, 2015–2019". */
  generation: string;
  bodyType: 'SUV' | 'Sedan' | 'MPV';
  /** Engine(s) offered in this generation; the common Bangladesh unit first. */
  engine: string;
  power: string;
  torque: string;
  fuel: string;
  transmission: string;
  drivetrain: string;
  seats: string;
  dimensions: string;
  wheelbase: string;
  weight: string;
  groundClearance: string;
  bootSpace: string;
  fuelTank: string;
  /** Manufacturer figures only; empty when sources disagree or none exist. */
  fuelEconomy: string;
  acceleration: string;
  topSpeed: string;
  safety: string[];
  features: string[];
  limitations: string[];
}

/**
 * A CAR variant (engine/grade) shown in the shared "Choose Variant" card.
 * Only products with `carVariants` render the car selector; selecting one
 * swaps the price and any spec fields that differ. `price: null` means no
 * reliable Bangladesh figure was found — the price box says "Price
 * unavailable" instead of inventing one.
 */
export interface CarVariant {
  id: string;
  /** Button label, e.g. "40 TFSI" or "3.0 TDI V6". */
  label: string;
  /** One line under the selector, e.g. "2.0 TFSI 252 hp, 8-speed automatic". */
  summary: string;
  /** Estimated Bangladesh market price; null = not reliably verified. */
  price: number | null;
  /** Default TRUE for a priced car variant (used-market figure). */
  priceEstimated?: boolean;
  /** Spec fields that differ for this variant, merged over `carSpecs`. */
  specs?: Partial<CarSpecs>;
}

export interface Product {
  id: number;
  title: string;
  /** OPTIONAL short product name people actually search ("PS5 Slim Disc",
   *  "Soundcore R50i", "Lenovo IdeaCentre AIO 27"). Used ONLY in the
   *  Quick Look meta title/description and the search-facing FAQ entries —
   *  never in the visible H1 or product name, which stay `title`. Absent =
   *  the SEO builders fall back to `title`. */
  seoName?: string;
  /** OPTIONAL visible H1 override for this product's detail page. Use ONLY
   *  when the owner specifies an exact H1 that is not the bare product name
   *  (the Realme C85 Pro's "<name> Price in Bangladesh"). Absent = the shared
   *  template renders `title`, exactly as every other product does. */
  h1?: string;
  /** OPTIONAL muted H2 rendered directly under the H1 (a one-line subtitle
   *  such as "Official price, specs, colors & variants in BDT"). Absent =
   *  nothing rendered, so every other product's title block is unchanged. */
  h1Subtitle?: string;
  category: string;
  /** Top-level Shop filter category — must match a node in the tree in
   *  src/lib/categories.ts (Mobile, Tablet, PC, ...). */
  topCategory: string;
  /** Sub-category within topCategory — normally the product's brand
   *  matching a sub in src/lib/categories.ts ('Other' catch-all exists
   *  under Gadget Accessories for products no named sub fits; a product
   *  whose brand isn't exposed as a sub-filter stays reachable via its
   *  top-level category). */
  subCategory: string;
  imageAlt: string;
  /** OPTIONAL hand-written alt that wins over the generated "name + type"
   *  alt for this product's MAIN/hero image. Leave unset on most products —
   *  the shared helper (imageAlt.ts) generates "<title> <category>"; set
   *  only when a specific product needs different wording. Gallery and
   *  color images always use the generated alt (variant/position based). */
  altOverride?: string;
  /** Real product photo — hero/main image (WebP, optimized). When present,
   *  all surfaces render it instead of the imageAlt placeholder box; the
   *  alt text remains the accessibility label. One shared copy per image,
   *  served from public/images/products/<slug>/ and used by Shop, Quick
   *  Look, and every other surface. */
  heroImage?: string;
  /** Gallery angles for detail pages (hero first). Products without real
   *  photos keep the placeholder gallery. */
  gallery?: string[];
  /** Per-storage-variant pricing. Each `label` must match a storage option
   *  derived from specSheet.performance.storage (the '/'-split segments) —
   *  or, for single-storage products whose purchasable options are another
   *  dimension (e.g. DJI Standard vs Adventure Combo), that dimension's
   *  label. Selecting a variant on the detail page shows THAT variant's
   *  price everywhere (price box, cart, checkout) via variantPrice().
   *  Absent = the product's flat price applies to every option.
   *  `price: null` = the option EXISTS (it is listed and sold) but no
   *  official-channel source prices that exact configuration, so the option
   *  stays selectable and the price box says "Price unavailable" with the
   *  no-verified-figure line — never a guessed number, and no purchase action
   *  (same rule the car variants already follow). */
  variants?: {
    label: string;
    price: number | null;
    oldPrice?: number;
    priceEstimated?: boolean;
    /** Per-variant VAT wording when the source marks only one configuration
     *  "+ VAT" (falls back to the product-level priceVatNote). */
    priceVatNote?: 'excluded' | 'included';
  }[];
  /** Non-color purchasable option dimension (e.g. DJI "Standard" vs
   *  "Adventure Combo" bundles) rendered as variant buttons on the detail
   *  page. Use this instead of stuffing bundle names into buildDesign.colors
   *  (which is a visual spec, not a purchasable choice). variantPrice()
   *  resolves these labels the same way as storage labels. */
  purchaseOptions?: string[];
  /** Per-image hand-written alt text for GALLERY images, keyed by image src
   *  (path). The shared helper (imageAlt.ts) uses the override for exactly
   *  that image and generates the standard text for every other image — set
   *  only when a gallery needs description beyond "photo N of M" (e.g. the
   *  HomeView renders). Never hardcode alt text in a component. */
  galleryAlts?: { src: string; alt: string }[];
  /** One short visible line rendered directly under a product's gallery —
   *  used by the HomeView renders to say so on the page. Absent = nothing
   *  rendered (default for every other product). */
  galleryNote?: string;
  /** The detail page's price-box line for a product with NO Bangladesh price
   *  (status 'not-launched', e.g. the Apple HomeView) — rendered verbatim by
   *  priceChannelLine(). Every other product's line is built from
   *  `priceChannel` + brand + the selected variant + `priceWarranty`, so this
   *  field no longer affects priced products. */
  priceDisplayNote?: string;
  /** Which channel sold the price in `price` — the ONLY input for the price
   *  box's channel line. 'official' = the brand's own Bangladesh price or an
   *  official distributor listing; 'unofficial' = grey import with no brand
   *  warranty. Declared, never inferred from the number: products whose
   *  priceStatus is 'on-sale' or 'retail' (discount/shop states, not channels)
   *  need it set explicitly, and a product without it shows NO channel line.
   *  'estimated' and 'not-launched' prices bypass it (they keep their honest
   *  wording). Absent = no channel line. */
  priceChannel?: 'official' | 'unofficial';
  /** Verified warranty wording for the price box's official line, e.g.
   *  'one-year warranty at Xiaomi Care'. Only text confirmed from a named
   *  source belongs here. Absent = the line carries the variant alone. */
  priceWarranty?: string;
  /** Optional VAT wording for the price box's official channel line.
   *  'excluded' = the source marks the listed price "+ VAT" (VAT applicable
   *  on top); 'included' = the source states VAT is included. Absent = no
   *  VAT wording verified, so the line is unchanged. Never store a VAT
   *  percentage or a VAT-inclusive total here. */
  priceVatNote?: 'excluded' | 'included';
  /** How the price number may be DESCRIBED in metadata (Quick Look
   *  description). Declared per product because "official" must never be
   *  assumed: the price note decides. 'official' = the brand's own Bangladesh
   *  price or an official reseller/distributor listing, 'unofficial' = grey
   *  channel with no brand warranty, 'retail' = a normal shop price with no
   *  official-channel claim, 'on-sale' = a genuine discount below the regular
   *  price, 'estimated' = our own figure, 'not-launched' = no Bangladesh
   *  price exists. Absent = the description prints the number with no status
   *  word at all. */
  priceStatus?:
    | 'official'
    | 'unofficial'
    | 'retail'
    | 'estimated'
    | 'on-sale'
    | 'not-launched';
  /** Emit NO Product JSON-LD for this product. Product pages still emit the
   *  other schema they carry (FAQPage). Set only when the product has no
   *  offers, rating or review to mark up, so the Product node cannot trigger
   *  a Search Console error. Absent = Product schema exactly as today. */
  noProductSchema?: boolean;
  /** Omit the Offer's `availability` value while keeping the offer itself.
   *  For products sold only through unofficial channels, where no source
   *  confirms stock. Absent = availability InStock, exactly as today. */
  omitSchemaAvailability?: boolean;
  /** Social-share (OG/Twitter) image URL for this product's pages when the
   *  square hero is the wrong card shape. Absent = heroImage, as today. */
  ogImage?: string;
  /** Opt-in: start the gallery on the product's FLAT numbered gallery instead
   *  of the first colour, and render a "Default" chip next to the colour
   *  swatches (clicking the active colour again also returns to it). Requires
   *  `colorImages`; products without this field keep the old behaviour — the
   *  first colour is preselected and no Default chip exists. Used by the JBL
   *  Tune 520BT page, whose folder supplies both a numbered set and one file
   *  per colour. */
  defaultGalleryFirst?: boolean;
  /** Color→image mapping for products whose photos are organized by color.
   *  Each `color` must match a buildDesign.colors entry exactly; while that
   *  color is selected on the detail page, `images` REPLACES the flat
   *  gallery (swatch switching). Absent = no color-specific photos exist →
   *  the detail page renders NO color selector at all (nothing meaningful
   *  to switch), and the flat gallery/heroImage is used for every color. */
  colorImages?: { color: string; images: string[] }[];
  /** VERSIONS of the SAME model (Global / China) — a THIRD variant
   *  dimension that sits ABOVE color and storage. One product page still
   *  covers exactly one model; the versions live inside it. Selecting a
   *  version swaps its gallery, its colors, its priced storage options and
   *  the spec values that differ (through specOverrides). Products without
   *  this field render no Version row and behave exactly as before.
   *  The BASE fields (gallery, colorImages, specSheet, price) always describe
   *  the DEFAULT version, so every non-version-aware consumer (cards, Shop,
   *  JSON-LD, search) keeps showing the default version unchanged. */
  versions?: {
    /** Stable id used in the data and by spec overrides, e.g. 'global'. */
    id: string;
    /** Button label, e.g. "Global Version". */
    label: string;
    /** Short label used in variant/cart strings, e.g. "Global". */
    shortLabel: string;
    /** Color→images for THIS version (same rules as colorImages). */
    colorImages: { color: string; images: string[] }[];
    /** Priced RAM/storage options for THIS version — a label here is the
     *  only way that option can be selected, so an unpriced combination is
     *  never shown. `price: null` keeps a listed-but-unpriced configuration
     *  selectable while the price box says "Price unavailable" and offers no
     *  purchase action. */
    variants: {
      label: string;
      price: number | null;
      oldPrice?: number;
      priceEstimated?: boolean;
      /** Per-variant VAT wording when the source marks only one configuration
       *  "+ VAT" (falls back to the product-level priceVatNote). */
      priceVatNote?: 'excluded' | 'included';
    }[];
    /** This version's sales channel when it differs from the product's (an
     *  official Bangladesh unit next to a grey import). Absent = the
     *  product-level `priceChannel`. */
    priceChannel?: 'official' | 'unofficial';
    /** How THIS version is sold, when it differs from the product's. Absent =
     *  the product-level mode from purchaseModeOf(). Used by the Xiaomi Redmi
     *  Note 17 Pro, where the official unit is buyable but the China unit is
     *  INFORMATION ONLY: its prices are approximate import figures, so it
     *  renders Notify Me instead of Add to Cart / Buy Now. */
    purchaseMode?: PurchaseMode;
    /** Spec fields that DIFFER for this version, merged over specSheet by
     *  specSheetOf(). Omitted fields keep the base (default-version) value. */
    specOverrides?: {
      basicInfo?: Partial<Product['specSheet']['basicInfo']>;
      display?: Partial<Product['specSheet']['display']>;
      performance?: Partial<Product['specSheet']['performance']>;
      cameraSystem?: Partial<Product['specSheet']['cameraSystem']>;
      batteryCharging?: Partial<Product['specSheet']['batteryCharging']>;
      buildDesign?: Partial<Product['specSheet']['buildDesign']>;
      connectivity?: Partial<Product['specSheet']['connectivity']>;
      sensors?: string[];
      notableLimitations?: string[];
    };
  }[];
  /** id of the version that renders by default (server-rendered state, the
   *  price above, JSON-LD and metadata all describe it). */
  defaultVersion?: string;
  /** SIMULATED popularity metric — dummy values, NOT real analytics.
   *  Replace with real view-tracking data when a backend exists. Drives
   *  the default most-viewed-first sort on the Homepage grid and the
   *  Shop listing (sorted within the active category filter). */
  views: number;
  /** Catalog entry date (ISO YYYY-MM-DD). Seeded products mirror their
   *  release date; when adding a new product, use the day it's added —
   *  the New Arrivals page sorts on this automatically (newest first).
   *  No manual "add to new arrivals" step exists or should exist. */
  dateAdded: string;
  /** OPTIONAL last material-update date (ISO YYYY-MM-DD). dateAdded stays
   *  the New Arrivals sort key; this only moves the page's sitemap lastmod
   *  when an existing product's data is substantively revised (the Apple
   *  HomeView launch update, for example). Absent = dateAdded, as today. */
  updatedAt?: string;
  /** True only for products with a genuine current discount
   *  (price < oldPrice). The Deals page reads this flag from the shared
   *  data — it keeps no product list of its own. Optional; omitted means
   *  not on deal. */
  isDeal?: boolean;
  price: number | null;
  /** Pre-discount price; when set together with `price`, the product is on deal. */
  oldPrice: number | null;
  /** True when `price` is an estimate (no confirmed Bangladesh price found). */
  priceEstimated: boolean;
  /** VERIFIED range behind an estimated market price (cars). Used by the
   *  generated Quick Look meta description so the snippet's two figures come
   *  from data, never typed into the copy. Absent = no range. */
  priceRange?: { low: number; high: number };
  /** Exact price-box line for an estimated MARKET price (used cars). Only
   *  rendered when `priceEstimated` / 'estimated' is true; absent = the
   *  shared estimated wording as before. */
  priceEstimateLine?: string;
  /** How this product is sold. 'buy' = normal cart/checkout flow (Buy Now +
   *  Add to Cart; Pre-Order while upcoming). 'free-order' = an order REQUEST
   *  with no payment and no cart (a single Free Order button) — used for
   *  products whose price is only an estimate, because nobody should be
   *  charged a guess. 'info' = no action of any kind (see PurchaseMode).
   *  Optional: purchaseModeOf() derives it from priceEstimated when unset, so
   *  estimated-price products are free-order automatically. Set it explicitly
   *  only to override that default. */
  purchaseMode?: PurchaseMode;
  /** INFORMATION-ONLY page: the product is documented on Quick Look but is
   *  not sold on this site. Excludes it from every buying surface — the /shop
   *  listing, /new-arrivals, /deals, the homepage "Trending Picks" row, the
   *  header search results and the /shop/<slug> twin page (which 404s), and
   *  keeps only its /quick-look/<slug> URL in sitemap.xml. It still appears in
   *  the Quick Look listing (that page is a spec sheet, not a shop).
   *  Pair it with `purchaseMode: 'info'` so the page carries no buttons. */
  quickLookOnly?: boolean;
  /** Quick Look indexability, for a car page that is still THIN (about
   *  450–550 words, no full guide). When true the /quick-look/<slug> page
   *  renders `robots: { index: false }` — it stays live and listed under
   *  Cars, but stays out of sitemap.xml until a full guide exists.
   *  Optional, defaults to false (indexable). Used: 12 cars without a full
   *  guide; the Audi Q7 has one and stays indexable. */
  quickLookNoindex?: boolean;
  /** 'available' = officially released/available in Bangladesh; 'upcoming' =
   *  announced but not yet officially available (pre-order stage). */
  status: 'available' | 'upcoming';
  /** Price source/context — tooltip everywhere, visible text on detail pages. */
  priceNote?: string;
  /** ISO date (YYYY-MM-DD) on which this product's price was last checked
   *  against its sources. Maintenance data: the detail price box does NOT
   *  render it (the guide's price section states the date in its own words).
   *  Absent = no date recorded (never an invented one). */
  priceCheckedAt?: string;
  /** CAR-ONLY: present = the shared detail template renders car labels and
   *  sections; absent = the existing phone/PC template, unchanged. */
  carSpecs?: CarSpecs;
  /** CAR-ONLY: priced engine/grade options for the variant selector. Absent
   *  or a single entry = no selector (the base price and specs are shown). */
  carVariants?: CarVariant[];
  specSheet: {
    basicInfo: {
      model: string;
      brand: string;
      releaseDate: string;
    };
    display: {
      type: string;
      size: string;
      resolution: string;
      refreshRate: string;
      protection: string;
    };
    performance: {
      processor: string;
      ram: string;
      storage: string;
      os: string;
    };
    cameraSystem: {
      rear: string;
      front: string;
      features: string[];
    };
    batteryCharging: {
      capacity: string;
      charging: string;
    };
    buildDesign: {
      dimensions: string;
      weight: string;
      materials: string;
      colors: string[];
    };
    connectivity: {
      network: string;
      bluetooth: string;
      ports: string[];
    };
    sensors: string[];
    aiFeatures: string[];
    notableLimitations: string[];
  };
}

/**
 * THE single source of truth for products. Everything reads from this one
 * array by id (Shop grid, ShopTeaser, New Arrivals, Deals, Quick Look listing
 * + /quick-look/[slug] detail via slugify(title), /shop/[id], search, cart,
 * checkout) — adding a product here automatically makes it appear everywhere.
 * No page or component may keep its own product list.
 *
 * Prices researched Sep 2026 from official BD channels + major retailers
 * (samsung.com/bd, vivo.com/bd, Tecno BD, Infinix BD, Star Tech, Sumash Tech,
 * Global Brand, Gadget & Gear, MobileDokan). priceEstimated=true marks the one
 * product with no confirmed BD price (HONOR — China-only launch). Buy Now is
 * only offered when the price is confirmed; estimated-price products keep
 * Coming Soon / Notify Me so users never "order" a guess. Products with
 * status 'upcoming' (announced but not officially available in Bangladesh)
 * show Pre-Order instead of Buy Now on every surface.
 */
export const products: Product[] = [
  {
    id: 1,
    title: 'HONOR Robot Phone',
    seoName: 'HONOR Robot Phone',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'HONOR',
    imageAlt: 'AI-generated illustration of the HONOR Robot Phone',
    /** AI-GENERATED RENDERS, not photographs (hero = 1.webp; rest are
     *  gallery angles). Supplied as concept art — files 2 and 5 carry
     *  garbled lens lettering and file 3 carries a non-HONOR logo, which is
     *  how they were recognised. They are declared as renders three ways,
     *  following the Apple HomeView page: the gallery note (visible under
     *  the gallery), every alt string below, and the copy. Never edit or
     *  re-upload these files without carrying the disclosure across.
     *  Served from public/images/products/honor-robot-phone/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/honor-robot-phone/1.webp',
    gallery: [
            "/images/products/honor-robot-phone/1.webp",
            "/images/products/honor-robot-phone/2.webp",
            "/images/products/honor-robot-phone/3.webp",
            "/images/products/honor-robot-phone/4.webp",
            "/images/products/honor-robot-phone/5.webp"
    ],
    galleryAlts: [
      { src: '/images/products/honor-robot-phone/1.webp', alt: 'AI-generated illustration, not a photograph: the HONOR Robot Phone with its gimbal camera raised above the screen' },
      { src: '/images/products/honor-robot-phone/2.webp', alt: 'AI-generated illustration, not a photograph: front and back views of the HONOR Robot Phone with the gimbal camera lifted' },
      { src: '/images/products/honor-robot-phone/3.webp', alt: 'AI-generated illustration, not a photograph: rear view of the HONOR Robot Phone on a stand, gimbal camera at the top' },
      { src: '/images/products/honor-robot-phone/4.webp', alt: 'AI-generated illustration, not a photograph: close view of the HONOR Robot Phone gimbal camera against a star field' },
      { src: '/images/products/honor-robot-phone/5.webp', alt: 'AI-generated illustration, not a photograph: two HONOR Robot Phones, one with the gimbal camera extended, on a space background' },
    ],
    galleryNote:
      'Images are AI-generated illustrations based on HONOR\'s announced design, not photographs. Final retail design may differ.',
    views: 5200,
    dateAdded: '2026-08-15',
    price: 179999,
    priceStatus: 'estimated',
    oldPrice: null,
    priceEstimated: true,
    status: 'upcoming',
    priceNote:
      'Estimated based on the China launch price of ¥9,999 (~$1,480) for the 12GB/512GB model. Not yet officially launched in Bangladesh — actual grey-market price may vary.',
    specSheet: {
      basicInfo: {
        model: 'HONOR Robot Phone',
        brand: 'HONOR',
        releaseDate: 'Aug 2026',
      },
      display: {
        type: 'LTPO OLED (1.5K)',
        size: '6.31 inches',
        resolution: '2640 x 1216 pixels',
        refreshRate: '120Hz',
        protection: 'HONOR NanoCrystal Shield',
      },
      performance: {
        processor: 'Snapdragon 8 Elite Gen 5',
        ram: '12GB LPDDR5X',
        storage: '512GB/1TB',
        os: 'Android 16, MagicOS 10',
      },
      cameraSystem: {
        rear: '200MP gimbal main (motorized 4-axis) + 200MP periscope telephoto + 50MP ultra-wide',
        front: '50MP',
        features: [
          'Motorized 4-axis gimbal camera',
          'OIS',
          'Laser autofocus',
          '8K video recording',
          'AI motion sensing capture',
        ],
      },
      batteryCharging: {
        capacity: '7060mAh',
        charging: '120W wired SuperCharge',
      },
      buildDesign: {
        /** HONOR's own global comparison data (151.43 x 72.86 x 9.59 mm,
         *  ~248 g), corroborated by WIRED and GSMArena. Depth is with the
         *  gimbal stowed; the camera housing bulges past it. */
        dimensions: '151.43 x 72.86 x 9.59 mm (gimbal stowed)',
        weight: '248g',
        materials: 'Aluminum frame, glass back',
        colors: ['Black', 'Silver', 'Green'],
      },
      connectivity: {
        network: '5G, 4G LTE',
        bluetooth: '5.3',
        ports: ['USB-C 3.2', 'No headphone jack'],
      },
      sensors: [
        'Fingerprint (under display, optical)',
        'Accelerometer',
        'Gyroscope',
        'Proximity',
        'Compass',
        'Color spectrum',
      ],
      aiFeatures: [
        'Magic Portal',
        'AI Subtitle',
        'AI Translation',
        'AI Noise Cancellation',
        'AI Photo Expansion',
        'AI Portrait',
      ],
      notableLimitations: [
        'No expandable storage',
        'No 3.5mm headphone jack',
        'Wireless charging only up to 66W',
      ],
    },
  },
  {
    id: 2,
    title: 'Samsung Galaxy S26 Ultra',
    seoName: 'Samsung Galaxy S26 Ultra',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Samsung',
    imageAlt: 'Samsung Galaxy S26 Ultra',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/samsung-galaxy-s26-ultra/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/samsung-galaxy-s26-ultra/1.webp',
    gallery: [
            "/images/products/samsung-galaxy-s26-ultra/1.webp",
            "/images/products/samsung-galaxy-s26-ultra/2.webp",
            "/images/products/samsung-galaxy-s26-ultra/3.webp",
            "/images/products/samsung-galaxy-s26-ultra/4.webp",
            "/images/products/samsung-galaxy-s26-ultra/5.webp",
            "/images/products/samsung-galaxy-s26-ultra/6.webp"
    ],
    views: 4800,
    dateAdded: '2026-02-20',
    price: 199999,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote:
      'Official Samsung Bangladesh price for 12GB/256GB (the 12GB/512GB variant is ৳228,999).',
    specSheet: {
      basicInfo: {
        model: 'Galaxy S26 Ultra',
        brand: 'Samsung',
        releaseDate: 'Feb 2026',
      },
      display: {
        type: 'Dynamic AMOLED 2X',
        size: '6.9 inches',
        resolution: 'QHD+ (3120 x 1440 pixels)',
        refreshRate: '120Hz',
        protection: 'Gorilla Armor 2',
      },
      performance: {
        processor: 'Snapdragon 8 Elite / Exynos 2600',
        ram: '12GB LPDDR5X',
        storage: '256GB/512GB/1TB',
        os: 'Android 16, One UI (7 years of updates)',
      },
      cameraSystem: {
        rear: '200MP (main) + periscope telephoto (10x optical zoom)',
        front: '12MP',
        features: [
          'OIS',
          'Laser autofocus',
          '8K video recording',
          '10x optical zoom',
          'AI photo editing',
        ],
      },
      batteryCharging: {
        capacity: '5000mAh',
        charging: '45W wired, wireless charging supported',
      },
      buildDesign: {
        /** Samsung's own spec table (163.6 x 78.1 x 7.9 mm, 214 g) and
         *  GSMArena agree exactly. */
        dimensions: '163.6 x 78.1 x 7.9 mm',
        weight: '214 g',
        materials: 'Armor Aluminum frame, Gorilla Armor 2 glass, IP68',
        colors: ['Titanium Black', 'Titanium Gray', 'Titanium Silver'],
      },
      connectivity: {
        network: '5G, 4G LTE',
        bluetooth: '5.4',
        ports: ['USB-C 3.2', 'No headphone jack'],
      },
      sensors: [
        'Fingerprint (under display, ultrasonic)',
        'Accelerometer',
        'Gyroscope',
        'Proximity',
        'Compass',
        'Barometer',
      ],
      aiFeatures: [
        'Galaxy AI',
        'Live Translate',
        'Circle to Search',
        'Note Assist',
        'Photo Assist',
      ],
      notableLimitations: [
        'No expandable storage',
        'No 3.5mm headphone jack',
        'Exynos 2600 variant in some regions (Snapdragon 8 Elite in others)',
      ],
    },
  },
  {
    id: 3,
    title: 'Apple iPhone 17 Pro Max',
    seoName: 'iPhone 17 Pro Max',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Apple',
    imageAlt: 'Apple iPhone 17 Pro Max',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/apple-iphone-17-pro-max/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/apple-iphone-17-pro-max/1.webp',
    gallery: [
            "/images/products/apple-iphone-17-pro-max/1.webp",
            "/images/products/apple-iphone-17-pro-max/2.webp",
            "/images/products/apple-iphone-17-pro-max/3.webp",
            "/images/products/apple-iphone-17-pro-max/4.webp",
            "/images/products/apple-iphone-17-pro-max/5.webp",
            "/images/products/apple-iphone-17-pro-max/6.webp",
            "/images/products/apple-iphone-17-pro-max/7.webp",
            "/images/products/apple-iphone-17-pro-max/8.webp"
    ],
    views: 6100,
    dateAdded: '2025-09-19',
    price: 249999,
    /** OFFICIAL: ৳249,999 is the official Bangladesh list price for the
     *  256GB model — the figure Apple's authorised reseller opened with at
     *  launch (reported by The Daily Star) and the regular price current
     *  listings still print. Re-checked 6 December 2026. Retailer cash
     *  offers run below the list price; the guide says so, without naming
     *  the shop. */
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote:
      'Official Apple Bangladesh list price for the 256GB model, re-checked on 6 December 2026. Retailer cash offers run below the list price.',
    priceCheckedAt: '2026-12-06',
    specSheet: {
      basicInfo: {
        model: 'iPhone 17 Pro Max',
        brand: 'Apple',
        releaseDate: 'Sep 2025',
      },
      display: {
        type: 'Super Retina XDR OLED (LTPO ProMotion)',
        size: '6.9 inches',
        resolution: '2868 x 1320 pixels',
        refreshRate: '120Hz (ProMotion)',
        protection: 'Ceramic Shield 2',
      },
      performance: {
        processor: 'Apple A19 Pro (6-core CPU, 6-core GPU)',
        ram: '12GB',
        storage: '256GB/512GB/1TB/2TB',
        os: 'iOS 26',
      },
      cameraSystem: {
        rear: '48MP (main) + 48MP (ultra-wide) + 48MP (4x telephoto)',
        front: '18MP Center Stage',
        features: [
          'Sensor-shift OIS',
          '4K 120fps Dolby Vision video',
          'ProRes recording',
          'Photographic Styles',
        ],
      },
      batteryCharging: {
        capacity: '4823mAh',
        charging: '40W wired, 25W MagSafe wireless',
      },
      buildDesign: {
        dimensions: '163.4 x 78.0 x 8.75 mm',
        weight: '233g',
        materials: 'Aluminum unibody, Ceramic Shield 2, IP68',
        colors: ['Cosmic Orange', 'Deep Blue', 'Silver'],
      },
      connectivity: {
        network: '5G, 4G LTE',
        bluetooth: '6.0',
        ports: ['USB-C (USB 3)', 'No headphone jack'],
      },
      sensors: [
        'Face ID',
        'Accelerometer',
        'Gyroscope',
        'Proximity',
        'Compass',
        'Barometer',
      ],
      aiFeatures: [
        'Apple Intelligence',
        'Writing Tools',
        'Clean Up (Photos)',
        'Visual Intelligence',
        'Live Translation',
      ],
      notableLimitations: [
        'No expandable storage',
        'No 3.5mm headphone jack',
        'Slower wired charging than Android flagships',
      ],
    },
  },
  {
    id: 4,
    title: 'Vivo X300 Pro',
    seoName: 'Vivo X300 Pro',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Vivo',
    imageAlt: 'Vivo X300 Pro',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/vivo-x300-pro/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/vivo-x300-pro/1.webp',
    gallery: [
            "/images/products/vivo-x300-pro/1.webp",
            "/images/products/vivo-x300-pro/2.webp",
            "/images/products/vivo-x300-pro/3.webp",
            "/images/products/vivo-x300-pro/4.webp",
            "/images/products/vivo-x300-pro/5.webp"
    ],
    views: 2200,
    dateAdded: '2025-10-30',
    price: 149999,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote:
      'Official vivo Bangladesh price for 16GB/512GB (+VAT). Unofficial 12GB/256GB units run around ৳110,000.',
    /** vivo Bangladesh's own page prints "BDT. 1,49,999+VAT". */
    priceVatNote: 'excluded',
    specSheet: {
      basicInfo: {
        model: 'X300 Pro',
        brand: 'Vivo',
        releaseDate: 'Oct 2025',
      },
      display: {
        type: 'LTPO AMOLED (up to 4500 nits peak)',
        size: '6.78 inches',
        resolution: '1260 x 2800 pixels',
        refreshRate: '120Hz',
        protection: 'Armor glass',
      },
      performance: {
        processor: 'MediaTek Dimensity 9500 (3nm)',
        ram: '12GB/16GB LPDDR5X',
        storage: '256GB/512GB/1TB UFS 4.1',
        os: 'Android 16, OriginOS 6 (China) / Funtouch OS 15 (global)',
      },
      cameraSystem: {
        rear: '50MP Sony LYT-828 (main) + 50MP (ultra-wide) + 200MP Zeiss APO periscope telephoto',
        front: '50MP',
        features: [
          'Zeiss optics',
          'OIS',
          'Laser autofocus',
          '8K video recording',
          'Dolby Vision HDR',
        ],
      },
      batteryCharging: {
        capacity: '6510mAh silicon-carbon',
        charging: '90W wired, 40W wireless',
      },
      buildDesign: {
        /** vivo's global and India spec pages (161.98 x 75.48 x 7.99 mm,
         *  226 g); GSMArena agrees on weight and depth and rounds the
         *  height to 161.2 mm, which contradicts vivo's own pages. */
        dimensions: '161.98 x 75.48 x 7.99 mm',
        weight: '226 g',
        materials: 'Aluminum frame, glass back, IP68/IP69',
        colors: ['Phantom Black', 'Mist Blue', 'Dune Brown', 'Cloud White'],
      },
      connectivity: {
        network: '5G, 4G LTE',
        bluetooth: '5.4',
        ports: ['USB-C 3.2', 'No headphone jack'],
      },
      sensors: [
        'Fingerprint (under display)',
        'Accelerometer',
        'Gyroscope',
        'Proximity',
        'Compass',
      ],
      aiFeatures: [
        'AI Erase',
        'AI Image Enhancement',
        'Live Translation',
        'Circle to Search support',
      ],
      notableLimitations: [
        'No expandable storage',
        'No 3.5mm headphone jack',
        'China (OriginOS) and global (Funtouch) software differ',
      ],
    },
  },
  {
    id: 5,
    title: 'Tecno Camon 40 Pro',
    seoName: 'Tecno Camon 40 Pro',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Tecno',
    imageAlt: 'Tecno Camon 40 Pro',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/tecno-camon-40-pro/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/tecno-camon-40-pro/1.webp',
    gallery: [
            "/images/products/tecno-camon-40-pro/1.webp",
            "/images/products/tecno-camon-40-pro/2.webp",
            "/images/products/tecno-camon-40-pro/3.webp"
    ],
    colorImages: [
      { color: 'Emerald Lake Green', images: ['/images/products/tecno-camon-40-pro/emerald-lake-green/1.webp'] },
      { color: 'Galaxy Black', images: ['/images/products/tecno-camon-40-pro/galaxy-black/1.webp'] },
      { color: 'Sandy Titanium', images: ['/images/products/tecno-camon-40-pro/sandy-titanium/1.webp'] },
    ],
    views: 1500,
    dateAdded: '2025-05-28',
    price: 27999,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    /** TWO sources minimum, one an official channel; verified 22 Oct 2026.
     *  TECNO's own Bangladesh product page returned no readable price, but
     *  Sumash Tech lists this exact model as "Official" at ৳27,999 with a
     *  1-year warranty, and Gadget & Gear and MRP both list ৳27,999 too.
     *  The ৳27,999 is the 4G model's price — the 5G model is ৳34,999. */
    priceNote:
      'Official TECNO Bangladesh price for the 8GB/256GB 4G model: ৳27,999 (Sumash Tech "Official", Gadget & Gear, MRP — checked 22 Oct 2026). Tecno\'s listed price; confirm VAT with the seller.',
    priceCheckedAt: '2026-10-22',
    /** 4G model only. Every value below was read on TECNO's own spec sheet
     *  (camon-40-pro) on 22 Oct 2026, except the weight, which TECNO does not
     *  publish and three Bangladesh retailers list as 178g. The 5G model is a
     *  DIFFERENT phone (Dimensity 7300 Ultimate, 144Hz) and gets its own page
     *  — none of its values belong here. TECNO's spec sheet lists no glass
     *  protection or Bluetooth version for the 4G model, so those rows are
     *  left empty (rendered omitted) rather than filled from the 5G sheet. */
    specSheet: {
      basicInfo: {
        model: 'Camon 40 Pro (4G)',
        brand: 'Tecno',
        releaseDate: 'May 2025',
      },
      display: {
        type: 'AMOLED, curved',
        size: '6.78 inches',
        resolution: '1080 x 2436 pixels',
        refreshRate: '120Hz',
        protection: '',
      },
      performance: {
        processor: 'MediaTek Helio G100 Ultimate',
        ram: '8GB + 8GB extended',
        storage: '256GB',
        os: 'Android 15',
      },
      cameraSystem: {
        rear: '50MP Sony LYT-700C (main, OIS) + 8MP ultra-wide',
        front: '50MP autofocus',
        features: [
          'OIS on the main camera',
          'Dual flash and flicker sensor',
          'One-Tap FlashSnap',
          'AutoSnap',
          'AI Eraser 2.0',
        ],
      },
      batteryCharging: {
        capacity: '5200mAh',
        charging: '45W Super Charge',
      },
      buildDesign: {
        dimensions: '164.44 x 74.32 x 7.31 mm',
        weight: '178g (Bangladesh retailer listings)',
        materials: 'IP68/IP69 dust and water resistance',
        colors: ['Emerald Lake Green', 'Galaxy Black', 'Sandy Titanium'],
      },
      connectivity: {
        network: '4G LTE (2G/3G/4G — no 5G)',
        bluetooth: '',
        ports: ['USB-C', 'OTG'],
      },
      sensors: [
        'Geomagnetic sensor',
        'Accelerometer and gyroscope (A+G)',
        'Ambient light and distance sensor',
        'Infrared remote control',
        'Electronic compass',
      ],
      aiFeatures: [
        'Ask Ella assistant',
        'AI Eraser 2.0',
        'AI Image Extender',
        'AI Perfect Face',
        'AI Call Translation and Summary',
      ],
      notableLimitations: [
        '4G only — the 5G model has a faster Dimensity 7300 chip',
        'No telephoto camera — the second lens is an 8MP ultra-wide',
        'Single memory option: 8GB (+8GB extended) with 256GB',
      ],
    },
  },
  {
    id: 6,
    title: 'Infinix Note 60 Pro',
    seoName: 'Infinix Note 60 Pro',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Infinix',
    imageAlt: 'Infinix Note 60 Pro',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/infinix-note-60-pro/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/infinix-note-60-pro/1.webp',
    gallery: [
            "/images/products/infinix-note-60-pro/1.webp",
            "/images/products/infinix-note-60-pro/2.webp",
            "/images/products/infinix-note-60-pro/3.webp",
            "/images/products/infinix-note-60-pro/4.webp",
            "/images/products/infinix-note-60-pro/5.webp",
            "/images/products/infinix-note-60-pro/6.webp"
    ],
    colorImages: [
      { color: 'Mist Titanium', images: ['/images/products/infinix-note-60-pro/mist-titanium/1.webp'] },
      { color: 'Frost Silver', images: ['/images/products/infinix-note-60-pro/frost-silver/1.webp'] },
      { color: 'Torino Black', images: ['/images/products/infinix-note-60-pro/torino-black/1.webp'] },
      { color: 'Solar Orange', images: ['/images/products/infinix-note-60-pro/solar-orange/1.webp'] },
    ],
    views: 1900,
    dateAdded: '2026-02-10',
    price: 49999,
    priceStatus: 'official',
    priceChannel: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    /** Rechecked 24 December 2026: Infinix Bangladesh's own listing shows
     *  BDT 49,999.00 for the 8GB(+8 extended)/256GB unit, and The Business
     *  Standard's 11 March 2026 launch report gives the same figure. The old
     *  ৳45,499 was Pickaboo's BDT 4,500 checkout discount on an Out of Stock
     *  listing, not a live purchasable price, so it is no longer shown. */
    priceNote:
      'Official Infinix Bangladesh price ৳49,999 for 8GB(+8 extended)/256GB (Infinix Bangladesh official listing and The Business Standard 11 March 2026 launch report, both checked 24 December 2026). Pickaboo\'s official-seller listing was out of stock and showed a separate BDT 4,500 checkout discount (~৳45,499) when checked on 24 December 2026, so no promo price is quoted here. Infinix\'s own listing states no VAT wording.',
    specSheet: {
      basicInfo: {
        model: 'Note 60 Pro',
        brand: 'Infinix',
        releaseDate: 'Feb 2026',
      },
      display: {
        type: 'AMOLED (up to 4500 nits peak)',
        size: '6.78 inches',
        resolution: '1208 x 2644 pixels',
        refreshRate: '144Hz',
        protection: 'Gorilla Glass 7i',
      },
      performance: {
        processor: 'Snapdragon 7s Gen 4 (4nm)',
        ram: '8GB/12GB',
        storage: '256GB',
        os: 'Android 16, XOS 16',
      },
      cameraSystem: {
        rear: '50MP (main, OIS) + 8MP (ultra-wide)',
        front: '32MP',
        features: [
          'OIS',
          '4K video recording',
          'AI camera modes',
        ],
      },
      batteryCharging: {
        capacity: '6500mAh',
        charging: '90W wired, 30W wireless',
      },
      buildDesign: {
        /** Infinix's own spec page (162.37 x 77.17 x 7.36 mm for Torino
         *  Black, 7.45 mm for the other colours; 201.7 g), corroborated by
         *  GSMArena and UL's database. */
        dimensions: '162.37 x 77.17 x 7.36 mm',
        weight: '201.7 g',
        materials: 'Gorilla Glass 7i front, aluminum frame, IP64',
        colors: ['Mist Titanium', 'Frost Silver', 'Torino Black', 'Solar Orange'],
      },
      connectivity: {
        network: '5G, 4G LTE',
        bluetooth: '5.4',
        ports: ['USB-C'],
      },
      sensors: [
        'Fingerprint (under display)',
        'Accelerometer',
        'Gyroscope',
        'Proximity',
        'Compass',
      ],
      aiFeatures: [
        'Folax AI assistant',
        'AI Eraser',
        'AI Writing Assistant',
      ],
      notableLimitations: [
        'Only IP64 water resistance',
        'Limited availability outside select markets',
      ],
    },
  },
  {
    id: 7,
    title: 'Samsung Galaxy Z Fold7 256GB',
    seoName: 'Samsung Galaxy Z Fold7',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Samsung',
    imageAlt: 'Samsung Galaxy Z Fold7',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/samsung-galaxy-z-fold7-256gb/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/samsung-galaxy-z-fold7-256gb/1.webp',
    gallery: [
            "/images/products/samsung-galaxy-z-fold7-256gb/1.webp",
            "/images/products/samsung-galaxy-z-fold7-256gb/2.webp",
            "/images/products/samsung-galaxy-z-fold7-256gb/3.webp",
            "/images/products/samsung-galaxy-z-fold7-256gb/4.webp",
            "/images/products/samsung-galaxy-z-fold7-256gb/5.webp"
    ],
    views: 2600,
    dateAdded: '2025-07-25',
    price: 154999,
    priceStatus: 'unofficial',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote:
      'Current market price at Sumash Tech for 12GB/256GB — sold via unofficial channels (no official Samsung BD launch), so no brand warranty.',
    specSheet: {
      basicInfo: {
        model: 'Galaxy Z Fold7 (256GB)',
        brand: 'Samsung',
        releaseDate: 'Jul 2025',
      },
      display: {
        type: 'Foldable Dynamic AMOLED 2X',
        size: '8.0 inches main (unfolded), 6.5 inches cover',
        resolution: '2184 x 1968 (main, QXGA+), FHD+ cover',
        refreshRate: '120Hz (both screens)',
        protection: 'Gorilla Glass Ceramic 2 (cover)',
      },
      performance: {
        processor: 'Snapdragon 8 Elite for Galaxy',
        ram: '12GB LPDDR5X',
        storage: '256GB UFS 4.0',
        os: 'Android 16, One UI 8',
      },
      cameraSystem: {
        rear: '200MP (main) + 12MP (ultra-wide) + 10MP (3x telephoto)',
        front: '10MP (cover), under-display (main screen)',
        features: [
          'OIS',
          'Galaxy AI photo editing',
          '8K video recording',
          'Dual Capture',
        ],
      },
      batteryCharging: {
        capacity: '4400mAh',
        charging: '25W wired, wireless charging supported',
      },
      buildDesign: {
        dimensions: 'Approx. 8.9mm folded / 4.2mm unfolded',
        weight: '215g',
        materials: 'Aluminum frame, Gorilla Glass Ceramic 2, IP48',
        colors: ['Blue Shadow', 'Silver Shadow', 'Jetblack'],
      },
      connectivity: {
        network: '5G, 4G LTE',
        bluetooth: '5.4',
        ports: ['USB-C', 'No headphone jack'],
      },
      sensors: [
        'Fingerprint (side-mounted)',
        'Accelerometer',
        'Gyroscope',
        'Proximity',
        'Compass',
      ],
      aiFeatures: [
        'Galaxy AI',
        'Circle to Search',
        'Live Translate',
        'Note Assist',
        'Generative photo edit',
      ],
      notableLimitations: [
        'IP48 — splash resistant only, not full submersion',
        'No S Pen support',
        '25W charging is slow for the class',
      ],
    },
  },
  {
    id: 8,
    title: 'Sony WH-1000XM5 Wireless Headphones',
    seoName: 'Sony WH-1000XM5',
    category: 'Accessories',
    topCategory: 'Gadget Accessories',
    subCategory: 'Sound',
    imageAlt: 'Sony WH-1000XM5 headphones',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/sony-wh-1000xm5-wireless-headphones/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/sony-wh-1000xm5-wireless-headphones/1.webp',
    gallery: [
            "/images/products/sony-wh-1000xm5-wireless-headphones/1.webp",
            "/images/products/sony-wh-1000xm5-wireless-headphones/2.webp",
            "/images/products/sony-wh-1000xm5-wireless-headphones/3.webp",
            "/images/products/sony-wh-1000xm5-wireless-headphones/4.webp",
            "/images/products/sony-wh-1000xm5-wireless-headphones/5.webp"
    ],
    views: 3100,
    dateAdded: '2022-05-20',
    isDeal: true,
    price: 29990,
    priceStatus: 'on-sale',
    oldPrice: 32990,
    priceEstimated: false,
    status: 'available',
    priceNote: 'Star Tech offer price (regular ৳33,090). Gadget & Gear lists it at ৳27,999.',
    specSheet: {
      basicInfo: {
        model: 'WH-1000XM5',
        brand: 'Sony',
        releaseDate: 'May 2022',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'N/A',
      },
      performance: {
        processor: 'Integrated Processor V1 + QN1 (dual noise-cancelling DSP)',
        ram: 'N/A',
        storage: 'N/A',
        os: 'N/A (Headphones Connect app optional)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'Up to 30 hours (ANC on)',
        charging: 'USB-C; 3-min quick charge for about 3 hours playback',
      },
      buildDesign: {
        dimensions: 'Over-ear, lays flat (does not fold)',
        weight: '250g',
        materials: 'Plastic frame, synthetic leather earpads',
        colors: ['Black', 'Platinum Silver', 'Midnight Blue', 'Smoky Pink'],
      },
      connectivity: {
        network: 'N/A (wireless only, no Wi-Fi)',
        bluetooth: '5.2 — multipoint (2 devices), LDAC support',
        ports: ['USB-C (charging)', '3.5mm (wired listening)'],
      },
      sensors: ['Wear detection'],
      aiFeatures: [
        'Adaptive Sound Control',
        'Speak-to-Chat',
        'DSEE Extreme AI upscaling',
        'AI noise reduction for calls',
      ],
      notableLimitations: [
        'Does not fold (flat only) — bulkier to carry',
        'Multipoint is unavailable while using LDAC',
        'Soft carrying case only',
      ],
    },
  },
  {
    id: 9,
    title: 'PlayStation 5 Slim Disc Console',
    seoName: 'PS5 Slim Disc',
    category: 'Gaming',
    topCategory: 'Gadget Accessories',
    subCategory: 'Other',
    imageAlt: 'PlayStation 5 Slim disc console',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/playstation-5-slim-disc-console/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/playstation-5-slim-disc-console/1.webp',
    gallery: [
            "/images/products/playstation-5-slim-disc-console/1.webp",
            "/images/products/playstation-5-slim-disc-console/2.webp",
            "/images/products/playstation-5-slim-disc-console/3.webp",
            "/images/products/playstation-5-slim-disc-console/4.webp",
            "/images/products/playstation-5-slim-disc-console/5.webp",
            "/images/products/playstation-5-slim-disc-console/6.webp",
            "/images/products/playstation-5-slim-disc-console/7.webp",
            "/images/products/playstation-5-slim-disc-console/8.webp"
    ],
    views: 5400,
    dateAdded: '2023-11-10',
    isDeal: true,
    price: 100000,
    priceStatus: 'on-sale',
    oldPrice: 105000,
    priceEstimated: false,
    status: 'available',
    priceNote: 'Star Tech price for the 1TB disc edition (regular ৳105,000).',
    specSheet: {
      basicInfo: {
        model: 'PS5 Slim (Disc Edition, 1TB)',
        brand: 'Sony',
        releaseDate: 'Nov 2023',
      },
      display: {
        type: 'None (outputs to external TV/monitor)',
        size: 'N/A',
        resolution: 'Up to 4K 120Hz output (8K nominal support)',
        refreshRate: 'Up to 120Hz output',
        protection: 'N/A',
      },
      performance: {
        processor: 'AMD Zen 2 8-core CPU + RDNA 2 GPU (10.28 TFLOPs)',
        ram: '16GB GDDR6',
        storage: '1TB custom NVMe SSD (expandable via M.2 slot)',
        os: 'PlayStation 5 system software',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'N/A (mains powered)',
        charging: 'DualSense controller charges via USB-C',
      },
      buildDesign: {
        dimensions: 'Approx. 358 x 96 x 216 mm (vertical, with disc drive)',
        weight: 'Approx. 3.2 kg',
        materials: 'Two-tone white shell, matte black center',
        colors: ['White'],
      },
      connectivity: {
        network: 'Wi-Fi 6, Gigabit Ethernet',
        bluetooth: '5.1',
        ports: [
          'USB-C (front)',
          'USB-A x2',
          'HDMI 2.1',
          'Gigabit Ethernet',
          'Detachable UHD Blu-ray disc drive',
        ],
      },
      sensors: [],
      aiFeatures: [],
      notableLimitations: [
        'Large and heavy for TV-stand placement',
        '1TB storage fills fast — M.2 expansion recommended',
        'Requires HDMI 2.1 display for 4K 120Hz output',
      ],
    },
  },
  {
    id: 10,
    title: 'UGREEN USB-C Hub 5-in-1',
    seoName: 'UGREEN USB-C Hub 5-in-1',
    category: 'Accessories',
    topCategory: 'Gadget Accessories',
    subCategory: 'Cables & Adapters',
    imageAlt: 'UGREEN USB-C 5-in-1 hub',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/ugreen-usb-c-hub-5-in-1/ — the
     *  single shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/ugreen-usb-c-hub-5-in-1/1.webp',
    gallery: [
      '/images/products/ugreen-usb-c-hub-5-in-1/1.webp',
      '/images/products/ugreen-usb-c-hub-5-in-1/2.webp',
      '/images/products/ugreen-usb-c-hub-5-in-1/3.webp',
      '/images/products/ugreen-usb-c-hub-5-in-1/4.webp',
    ],
    views: 800,
    dateAdded: '2024-03-15',
    price: 3000,
    priceStatus: 'retail',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote:
      'Global Brand BD price for the Ultra Slim 5-in-1 (CM418); comparable UGREEN 5-in-1 hubs run ৳2,650–৳3,500.',
    specSheet: {
      basicInfo: {
        model: 'USB-C Hub 5-in-1',
        brand: 'UGREEN',
        releaseDate: '2024',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'N/A',
      },
      performance: {
        processor: 'N/A (bus-powered hub controller)',
        ram: 'N/A',
        storage: 'N/A',
        os: 'Driver-free on Windows, macOS, iPadOS, Android',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'N/A (bus-powered)',
        charging: 'Up to 100W USB-C Power Delivery pass-through',
      },
      buildDesign: {
        dimensions: 'Compact palm-size',
        weight: 'Approx. 60g',
        materials: 'Aluminum alloy shell',
        colors: ['Gray'],
      },
      connectivity: {
        network: 'N/A',
        bluetooth: 'N/A',
        ports: [
          'HDMI (4K @ 60Hz)',
          'USB-A 3.0 x3 (5Gbps)',
          'USB-C PD pass-through',
        ],
      },
      sensors: [],
      aiFeatures: [],
      notableLimitations: [
        'No Ethernet port on this 5-in-1 variant',
        'Single external display only',
        'Host charging speed may drop while PD pass-through is in use',
      ],
    },
  },
  {
    id: 11,
    title: 'AULA F75 Pro Wireless Mechanical Keyboard',
    seoName: 'AULA F75 Pro',
    category: 'Gaming',
    topCategory: 'Gadget Accessories',
    subCategory: 'Computer Accessories',
    imageAlt: 'AULA F75 Pro wireless keyboard',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/aula-f75-pro-wireless-mechanical-keyboard/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/aula-f75-pro-wireless-mechanical-keyboard/1.webp',
    gallery: [
            "/images/products/aula-f75-pro-wireless-mechanical-keyboard/1.webp",
            "/images/products/aula-f75-pro-wireless-mechanical-keyboard/2.webp",
            "/images/products/aula-f75-pro-wireless-mechanical-keyboard/3.webp",
            "/images/products/aula-f75-pro-wireless-mechanical-keyboard/4.webp",
            "/images/products/aula-f75-pro-wireless-mechanical-keyboard/5.webp"
    ],
    views: 1200,
    dateAdded: '2024-06-01',
    // No deal: the price note describes ordinary Bangladesh retail pricing,
    // so there is no regular price to discount from. Cards and /deals read
    // this flag + oldPrice, so both surfaces show the plain ৳5,200 price.
    price: 5200,
    priceStatus: 'retail',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote:
      'Typical Bangladesh retail price (Creatus and others); the F75/F75 Pro line spans roughly ৳5,199–৳6,200 by switch variant.',
    specSheet: {
      basicInfo: {
        model: 'F75 Pro',
        brand: 'AULA',
        releaseDate: '2024',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'N/A',
      },
      performance: {
        processor: 'N/A',
        ram: 'N/A',
        storage: 'N/A',
        os: 'N/A (plug and play)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'Built-in rechargeable (tri-mode wireless use)',
        charging: 'USB-C charging',
      },
      buildDesign: {
        dimensions: '75% compact layout with media knob',
        weight: 'Approx. 950g',
        materials: 'PBT keycaps, gasket-mounted plate, hot-swappable switches',
        colors: ['Black', 'White'],
      },
      connectivity: {
        network: 'N/A',
        bluetooth: '5.0 (3-device memory)',
        ports: [
          'USB-C (wired mode / charging)',
          '2.4GHz USB-A receiver included',
        ],
      },
      sensors: [],
      aiFeatures: [],
      notableLimitations: [
        'Media knob is not remappable',
        'Hot-swap supports 3/5-pin mechanical switches only',
        'South-facing RGB can clash with some non-OEM switch designs',
      ],
    },
  },
  {
    id: 12,
    title: 'Samsung Galaxy Tab S10 Ultra',
    seoName: 'Galaxy Tab S10 Ultra',
    category: 'Tablets',
    topCategory: 'Tablet',
    subCategory: 'Samsung',
    imageAlt: 'Samsung Galaxy Tab S10 Ultra',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/samsung-galaxy-tab-s10-ultra/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/samsung-galaxy-tab-s10-ultra/1.webp',
    gallery: [
            "/images/products/samsung-galaxy-tab-s10-ultra/1.webp",
            "/images/products/samsung-galaxy-tab-s10-ultra/2.webp",
            "/images/products/samsung-galaxy-tab-s10-ultra/3.webp",
            "/images/products/samsung-galaxy-tab-s10-ultra/4.webp"
    ],
    views: 1400,
    dateAdded: '2024-10-05',
    price: 119999,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    /** Variant pricing: per-storage rows verified against Riointernational
     *  (wifi) and Star Tech (5G), Sep 2026. 512GB has no active BD listing.
     *  Base price mirrors the cheapest variant. */
    variants: [
      { label: '256GB', price: 119999 },
      { label: '512GB', price: 145999, priceEstimated: true },
    ],
    priceNote: 'Wi-Fi 256GB ৳119,999 (Riointernational, official BD). 5G 512GB ~৳145,999 (Star Tech listed ৳145,999-185,999 by config; estimated midpoint). 512GB Wi-Fi has no active BD listing — estimated +~৳26k over 256GB.',
    specSheet: {
      basicInfo: {
        model: 'Galaxy Tab S10 Ultra',
        brand: 'Samsung',
        releaseDate: 'Oct 2024',
      },
      display: {
        type: 'Dynamic AMOLED 2X',
        size: '14.6 inches',
        resolution: '2960 x 1848 pixels',
        refreshRate: '120Hz',
        protection: 'Anti-reflective coating',
      },
      performance: {
        processor: 'MediaTek Dimensity 9300+',
        ram: '12GB',
        storage: '256GB/512GB',
        os: 'Android 14, One UI 6.1',
      },
      cameraSystem: {
        rear: '13MP (main) + 8MP (ultra-wide)',
        front: '12MP + 12MP (ultra-wide)',
        features: ['S Pen included', 'Samsung DeX multitasking', '4K video recording'],
      },
      batteryCharging: {
        capacity: '11200mAh',
        charging: '45W wired',
      },
      buildDesign: {
        dimensions: '326.4 x 208.6 x 5.4 mm',
        weight: '718g',
        materials: 'Armor Aluminum frame, glass front',
        colors: ['Gray Platinum', 'Silver Blue'],
      },
      connectivity: {
        network: 'Wi-Fi 6E, optional 5G',
        bluetooth: '5.3',
        ports: ['USB-C 3.2', 'No headphone jack'],
      },
      sensors: ['Fingerprint (side-mounted)', 'Accelerometer', 'Gyroscope', 'Compass'],
      aiFeatures: ['Galaxy AI', 'Note Assist', 'Circle to Search', 'Sketch to Image'],
      notableLimitations: [
        'No headphone jack',
        'Keyboard cover sold separately',
        'Large size limits one-handed use',
      ],
    },
  },
  {
    id: 13,
    title: 'Apple iPad Air 11 (M3)',
    seoName: 'iPad Air 11 (M3)',
    category: 'Tablets',
    topCategory: 'Tablet',
    subCategory: 'Apple',
    imageAlt: 'Apple iPad Air 11 M3',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/apple-ipad-air-11-m3/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/apple-ipad-air-11-m3/1.webp',
    gallery: [
            "/images/products/apple-ipad-air-11-m3/1.webp",
            "/images/products/apple-ipad-air-11-m3/2.webp",
            "/images/products/apple-ipad-air-11-m3/3.webp",
            "/images/products/apple-ipad-air-11-m3/4.webp"
    ],
    colorImages: [
      { color: 'Blue', images: ['/images/products/apple-ipad-air-11-m3/blue/1.webp'] },
      { color: 'Purple', images: ['/images/products/apple-ipad-air-11-m3/purple/1.webp'] },
      { color: 'Space Gray', images: ['/images/products/apple-ipad-air-11-m3/space-gray/1.webp'] },
      { color: 'Starlight', images: ['/images/products/apple-ipad-air-11-m3/starlight/1.webp'] },
    ],
    views: 2000,
    dateAdded: '2025-03-12',
    price: 89999,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    /** Variant pricing: per-storage tiers from AppleGadgetsBD live listing,
     *  Sep 2026 (128GB Wi-Fi ৳89,999 … 1TB M2 ৳179,999). Base = cheapest. */
    variants: [
      { label: '128GB', price: 89999 },
      { label: '256GB', price: 100999 },
      { label: '512GB', price: 119999, priceEstimated: true },
      { label: '1TB', price: 179999 },
    ],
    priceNote: 'AppleGadgetsBD (official BD reseller): 128GB ৳89,999 · 256GB ৳100,999 · 1TB ৳179,999 (M2). 512GB currently out of stock there — estimated ৳119,999 between the 256GB and 1TB tiers. Cellular variants cost ~৳20k more.',
    specSheet: {
      basicInfo: {
        model: 'iPad Air 11 (M3)',
        brand: 'Apple',
        releaseDate: 'Mar 2025',
      },
      display: {
        type: 'Liquid Retina IPS LCD',
        size: '11 inches',
        resolution: '2360 x 1640 pixels',
        refreshRate: '60Hz',
        protection: 'Laminated, anti-reflective coating',
      },
      performance: {
        processor: 'Apple M3 (8-core CPU, 9-core GPU)',
        ram: '8GB',
        storage: '128GB/256GB/512GB/1TB',
        os: 'iPadOS 18',
      },
      cameraSystem: {
        rear: '12MP (wide)',
        front: '12MP Center Stage',
        features: ['Apple Pencil Pro support', 'Magic Keyboard support', '4K video recording'],
      },
      batteryCharging: {
        capacity: 'Up to 10 hours of web use (28.93 Wh)',
        charging: 'USB-C (20W+)',
      },
      buildDesign: {
        dimensions: '247.6 x 178.5 x 6.1 mm',
        weight: '462g',
        materials: 'Aluminum unibody',
        colors: ['Space Gray', 'Blue', 'Purple', 'Starlight'],
      },
      connectivity: {
        network: 'Wi-Fi 6E, optional 5G',
        bluetooth: '5.3',
        ports: ['USB-C (USB 2 speeds)', 'Smart Connector', 'No headphone jack'],
      },
      sensors: ['Touch ID (top button)', 'Accelerometer', 'Gyroscope', 'Barometer'],
      aiFeatures: ['Apple Intelligence', 'Writing Tools', 'Image Playground'],
      notableLimitations: [
        '60Hz display in this class',
        'USB-C limited to USB 2 speeds',
        'No Face ID',
      ],
    },
  },
  {
    id: 14,
    title: 'ASUS Vivobook 15 (X1504VA)',
    seoName: 'ASUS Vivobook 15 X1504VA',
    category: 'Laptops',
    topCategory: 'PC',
    subCategory: 'Laptop',
    imageAlt: 'ASUS Vivobook 15 laptop',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/asus-vivobook-15-x1504va/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/asus-vivobook-15-x1504va/1.webp',
    gallery: [
            "/images/products/asus-vivobook-15-x1504va/1.webp",
            "/images/products/asus-vivobook-15-x1504va/2.webp",
            "/images/products/asus-vivobook-15-x1504va/3.webp",
            "/images/products/asus-vivobook-15-x1504va/4.webp",
            "/images/products/asus-vivobook-15-x1504va/5.webp",
            "/images/products/asus-vivobook-15-x1504va/6.webp"
    ],
    colorImages: [
      { color: 'Cool Silver', images: ['/images/products/asus-vivobook-15-x1504va/cool-silver/1.webp', '/images/products/asus-vivobook-15-x1504va/cool-silver/2.webp'] },
      { color: 'Quiet Blue', images: ['/images/products/asus-vivobook-15-x1504va/quiet-blue/1.webp', '/images/products/asus-vivobook-15-x1504va/quiet-blue/2.webp'] },
      { color: 'Terra Cotta', images: ['/images/products/asus-vivobook-15-x1504va/terra-cotta/1.webp', '/images/products/asus-vivobook-15-x1504va/terra-cotta/2.webp'] },
    ],
    views: 900,
    dateAdded: '2023-06-15',
    price: 62000,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote:
      'Retail listings for the X1504VA show the Core i3-1315U / 8GB / 512GB configuration at ৳62,000 (official BD warranty).',
    specSheet: {
      basicInfo: {
        model: 'Vivobook 15 X1504VA',
        brand: 'ASUS',
        releaseDate: '2023',
      },
      display: {
        type: 'IPS LCD (anti-glare)',
        size: '15.6 inches',
        resolution: '1920 x 1080 pixels',
        refreshRate: '60Hz',
        protection: 'N/A',
      },
      performance: {
        processor: 'Intel Core i3-1315U (13th Gen)',
        ram: '8GB DDR4',
        storage: '512GB NVMe SSD',
        os: 'Windows 11 Home',
      },
      cameraSystem: {
        rear: 'None',
        front: '720p webcam with privacy shutter',
        features: [],
      },
      batteryCharging: {
        capacity: '42Wh',
        charging: '45W USB-C adapter',
      },
      buildDesign: {
        dimensions: '35.97 x 23.25 x 1.79 cm',
        weight: '1.7kg',
        materials: 'Plastic chassis, backlit keyboard',
        colors: ['Quiet Blue', 'Cool Silver', 'Terra Cotta'],
      },
      connectivity: {
        network: 'Wi-Fi 6E',
        bluetooth: '5.3',
        ports: [
          'USB-C 3.2',
          'USB-A x2',
          'HDMI 1.4',
          '3.5mm combo jack',
          'microSD reader',
        ],
      },
      sensors: [],
      aiFeatures: ['Windows Studio Effects (supported apps)'],
      notableLimitations: [
        '60Hz basic panel',
        'No dedicated GPU',
        'RAM partially soldered depending on SKU',
      ],
    },
  },
  {
    id: 15,
    title: 'Lenovo IdeaCentre AIO 27\u2033',
    seoName: 'Lenovo IdeaCentre AIO 27',
    category: 'Desktops',
    topCategory: 'PC',
    subCategory: 'Desktop',
    imageAlt: 'Lenovo IdeaCentre AIO 27 desktop',
    /** Real product photos — see the field docs on the Product interface. */
    heroImage: '/images/products/lenovo-ideacentre-aio-27/1.webp',
    gallery: [
        '/images/products/lenovo-ideacentre-aio-27/1.webp',
        '/images/products/lenovo-ideacentre-aio-27/2.webp',
        '/images/products/lenovo-ideacentre-aio-27/3.webp',
        '/images/products/lenovo-ideacentre-aio-27/4.webp',
        '/images/products/lenovo-ideacentre-aio-27/5.webp',
        '/images/products/lenovo-ideacentre-aio-27/6.webp',
        '/images/products/lenovo-ideacentre-aio-27/7.webp',
        '/images/products/lenovo-ideacentre-aio-27/8.webp',
    ],
    colorImages: [
      { color: 'Dark Grey', images: ['/images/products/lenovo-ideacentre-aio-27/dark-grey/1.webp', '/images/products/lenovo-ideacentre-aio-27/dark-grey/2.webp', '/images/products/lenovo-ideacentre-aio-27/dark-grey/3.webp', '/images/products/lenovo-ideacentre-aio-27/dark-grey/4.webp'] },
      { color: 'Light Silver', images: ['/images/products/lenovo-ideacentre-aio-27/light-silver/1.webp', '/images/products/lenovo-ideacentre-aio-27/light-silver/2.webp', '/images/products/lenovo-ideacentre-aio-27/light-silver/3.webp', '/images/products/lenovo-ideacentre-aio-27/light-silver/4.webp'] },
    ],
    views: 600,
    dateAdded: '2024-01-20',
    price: 82000,
    priceStatus: 'estimated',
    oldPrice: null,
    priceEstimated: true,
    status: 'available',
    priceNote: 'No live BD listing found for the 27″ IdeaCentre AIO. Estimated ~৳82,000 from Lenovo BD\u2019s 23.8″ AIO (৳69,000) plus ~৳13,000 typical 27″/RAM uplift — confirm with a Lenovo BD retailer before launch.',
    specSheet: {
      basicInfo: {
        model: 'IdeaCentre AIO 27 (Gen 8)',
        brand: 'Lenovo',
        releaseDate: '2024',
      },
      display: {
        type: 'IPS LCD (all-in-one)',
        size: '27 inches',
        resolution: '1920 x 1080 pixels',
        refreshRate: '60Hz',
        protection: 'N/A',
      },
      performance: {
        processor: 'Intel Core i5-13420H',
        ram: '16GB DDR4',
        storage: '512GB NVMe SSD',
        os: 'Windows 11 Home',
      },
      cameraSystem: {
        rear: 'None',
        front: '5MP pop-up privacy camera',
        features: [],
      },
      batteryCharging: {
        capacity: 'N/A (mains powered)',
        charging: '135W power adapter',
      },
      buildDesign: {
        dimensions: 'All-in-one with slim bezels',
        weight: 'Approx. 6.6 kg',
        materials: 'Aluminum stand, plastic chassis; wireless keyboard + mouse included',
        colors: ['Dark Grey', 'Light Silver'],
      },
      connectivity: {
        network: 'Wi-Fi 6, Ethernet',
        bluetooth: '5.1',
        ports: [
          'USB-A x3',
          'USB-C (data)',
          'HDMI out',
          '3.5mm combo jack',
          'Ethernet',
        ],
      },
      sensors: [],
      aiFeatures: [],
      notableLimitations: [
        '1080p on a 27-inch panel is low pixel density',
        'Integrated graphics only',
        'No battery — desk-bound',
      ],
    },
  },
  {
    id: 16,
    title: 'Xiaomi Redmi Watch 5',
    seoName: 'Xiaomi Redmi Watch 5',
    category: 'Wearables',
    topCategory: 'Smart Watch',
    subCategory: 'Xiaomi',
    imageAlt: 'Xiaomi Redmi Watch 5',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/xiaomi-redmi-watch-5/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/xiaomi-redmi-watch-5/1.webp',
    gallery: [
            "/images/products/xiaomi-redmi-watch-5/1.webp",
            "/images/products/xiaomi-redmi-watch-5/2.webp",
            "/images/products/xiaomi-redmi-watch-5/3.webp"
    ],
    colorImages: [
      { color: 'Lavender Purple', images: ['/images/products/xiaomi-redmi-watch-5/lavender-purple/1.webp'] },
      { color: 'Obsidian Black', images: ['/images/products/xiaomi-redmi-watch-5/obsidian-black/1.webp'] },
      { color: 'Silver Gray', images: ['/images/products/xiaomi-redmi-watch-5/silver-gray/1.webp'] },
    ],
    views: 1700,
    dateAdded: '2025-01-15',
    // ৳13,999 matches the official price in the note below — the old ৳14,000
    // was a rounding that made the listing disagree with its own source.
    price: 13999,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote: 'official BD price: ৳13,999 (BT Calling, all colors same price).',
    specSheet: {
      basicInfo: {
        model: 'Redmi Watch 5',
        brand: 'Xiaomi',
        releaseDate: 'Jan 2025',
      },
      display: {
        type: 'AMOLED',
        size: '2.07 inches',
        resolution: '432 x 514 pixels',
        refreshRate: '60Hz',
        protection: '2.5D glass',
      },
      performance: {
        processor: 'N/A (wearable SoC)',
        ram: 'N/A',
        storage: 'N/A',
        os: 'Xiaomi HyperOS (wearable)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'Up to 24 days typical use',
        charging: 'Magnetic charging dock',
      },
      buildDesign: {
        dimensions: 'Approx. 46.2 x 39.6 x 10.5 mm',
        weight: '36.3g (without strap)',
        materials: 'Aluminum alloy frame, 2.5D glass, 5ATM water resistance',
        colors: ['Obsidian Black', 'Silver Gray', 'Lavender Purple'],
      },
      connectivity: {
        network: 'N/A (no cellular)',
        bluetooth: '5.3',
        ports: ['Magnetic charging pins'],
      },
      sensors: ['Heart rate', 'SpO2', 'Accelerometer', 'Gyroscope'],
      aiFeatures: [],
      notableLimitations: [
        'No NFC payments in most regions',
        'Proprietary magnetic charger',
        'No third-party app support',
      ],
    },
  },
  {
    id: 17,
    title: 'Apple AirPods Pro 3',
    seoName: 'AirPods Pro 3',
    category: 'Audio',
    topCategory: 'Earbuds',
    subCategory: 'AirPods',
    imageAlt: 'Apple AirPods Pro 3',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/apple-airpods-pro-3/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/apple-airpods-pro-3/1.webp',
    gallery: [
            "/images/products/apple-airpods-pro-3/1.webp",
            "/images/products/apple-airpods-pro-3/2.webp",
            "/images/products/apple-airpods-pro-3/3.webp",
            "/images/products/apple-airpods-pro-3/4.webp"
    ],
    views: 3600,
    dateAdded: '2025-09-24',
    price: 33500,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote: 'Gadget & Gear (official BD Apple reseller) lists ৳33,500; AppleGadgetsBD currently shows ৳35,000-36,000.',
    specSheet: {
      basicInfo: {
        model: 'AirPods Pro 3',
        brand: 'Apple',
        releaseDate: 'Sep 2025',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'IP57 (buds and case)',
      },
      performance: {
        processor: 'Apple H2 chip',
        ram: 'N/A',
        storage: 'N/A',
        os: 'N/A (iOS 18.4+ for all features)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'Up to 8 hours (ANC on); 24 hours with case',
        charging: 'USB-C case (MagSafe/Qi wireless supported)',
      },
      buildDesign: {
        dimensions: 'In-ear with foam-tipped ear tips (XS–L)',
        weight: '5.55g per bud',
        materials: 'Plastic, sweat and water resistant (IP57)',
        colors: ['White'],
      },
      connectivity: {
        network: 'N/A',
        bluetooth: '5.3',
        ports: ['USB-C case port'],
      },
      sensors: ['Heart rate sensor', 'Skin-detect sensor', 'Accelerometer', 'Vent system'],
      aiFeatures: [
        'Adaptive Audio',
        'Conversation Awareness',
        'Live Translation (Apple Intelligence)',
        'Hearing Aid feature',
      ],
      notableLimitations: [
        'No lossless audio over Bluetooth',
        'Best features require Apple devices',
        'No physical volume controls on buds',
      ],
    },
  },
  {
    id: 18,
    title: 'Anker Soundcore R50i Earbuds',
    seoName: 'Soundcore R50i',
    category: 'Audio',
    topCategory: 'Earbuds',
    subCategory: 'Bluetooth Earbuds',
    imageAlt: 'Anker Soundcore R50i earbuds',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/anker-soundcore-r50i-earbuds/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/anker-soundcore-r50i-earbuds/1.webp',
    gallery: [
            "/images/products/anker-soundcore-r50i-earbuds/1.webp",
            "/images/products/anker-soundcore-r50i-earbuds/2.webp",
            "/images/products/anker-soundcore-r50i-earbuds/3.webp",
            "/images/products/anker-soundcore-r50i-earbuds/4.webp",
            "/images/products/anker-soundcore-r50i-earbuds/5.webp",
            "/images/products/anker-soundcore-r50i-earbuds/6.webp"
    ],
    colorImages: [
      { color: 'Black', images: ['/images/products/anker-soundcore-r50i-earbuds/black/1.webp', '/images/products/anker-soundcore-r50i-earbuds/black/2.webp'] },
      { color: 'Navy Blue', images: ['/images/products/anker-soundcore-r50i-earbuds/navi-blue/1.webp', '/images/products/anker-soundcore-r50i-earbuds/navi-blue/2.webp'] },
      { color: 'White', images: ['/images/products/anker-soundcore-r50i-earbuds/white/1.webp', '/images/products/anker-soundcore-r50i-earbuds/white/2.webp'] },
    ],
    views: 950,
    dateAdded: '2023-08-10',
    price: 2590,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote: 'Ryans Archives (official BD distributor pricing): ৳2,590.',
    specSheet: {
      basicInfo: {
        model: 'Soundcore R50i',
        brand: 'Anker (Soundcore)',
        releaseDate: '2023',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'IPX5 (buds)',
      },
      performance: {
        processor: 'N/A',
        ram: 'N/A',
        storage: 'N/A',
        os: 'Soundcore app (iOS/Android)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'Up to 10 hours per charge; 42 hours total with case',
        charging: 'USB-C',
      },
      buildDesign: {
        dimensions: 'In-ear stem design',
        weight: 'Approx. 4g per bud',
        materials: 'Plastic',
        colors: ['Black', 'White', 'Navy Blue'],
      },
      connectivity: {
        network: 'N/A',
        bluetooth: '5.3',
        ports: ['USB-C case port'],
      },
      sensors: [],
      aiFeatures: ['22 preset EQ modes via app', 'Custom EQ'],
      notableLimitations: [
        'No active noise cancelling',
        'No wireless charging on the case',
        'Average mic quality for calls',
      ],
    },
  },
  {
    id: 19,
    title: 'DJI Osmo Action 5 Pro',
    seoName: 'DJI Osmo Action 5 Pro',
    category: 'Cameras',
    topCategory: 'Camera',
    subCategory: 'Action Camera',
    imageAlt: 'DJI Osmo Action 5 Pro',
    /** Purchasable package bundles — a real option dimension (affects price),
     *  unlike colors. Rendered as "Package:" buttons on the detail page. */
    purchaseOptions: ['Standard', 'Adventure Combo'],
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/dji-osmo-action-5-pro/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/dji-osmo-action-5-pro/1.webp',
    gallery: [
            "/images/products/dji-osmo-action-5-pro/1.webp",
            "/images/products/dji-osmo-action-5-pro/2.webp",
            "/images/products/dji-osmo-action-5-pro/3.webp",
            "/images/products/dji-osmo-action-5-pro/4.webp"
    ],
    views: 1100,
    dateAdded: '2024-09-18',
    price: 36500,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    /** Variant pricing: DJI\u2019s purchasable dimension is the bundle
     *  (purchaseOptions), so variant labels are 'Standard' / 'Adventure Combo'.
     *  Both from Star Tech\u2019s live listing, Sep 2026. */
    variants: [
      { label: 'Standard', price: 36500 },
      { label: 'Adventure Combo', price: 45500 },
    ],
    priceNote: 'Star Tech (official BD): Standard Combo ৳36,500 · Adventure Combo ৳45,500.',
    specSheet: {
      basicInfo: {
        model: 'Osmo Action 5 Pro',
        brand: 'DJI',
        releaseDate: 'Sep 2024',
      },
      display: {
        type: 'Dual OLED touchscreens (front + rear)',
        size: '1.4 inches (front) / 2.0 inches (rear)',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'Waterproof to 20m without housing',
      },
      performance: {
        processor: 'N/A (DJI imaging SoC)',
        ram: 'N/A',
        storage: '47GB built-in + microSD',
        os: 'N/A',
      },
      cameraSystem: {
        rear: '1/1.3-inch sensor, up to 4K @ 120fps',
        front: 'Uses the same main sensor (dual-screen action cam)',
        features: [
          'RockSteady 3.0 stabilization',
          '47GB internal storage',
          'Up to 4 hours recording per charge',
          'Waterproof to 20m without case',
        ],
      },
      batteryCharging: {
        capacity: 'Up to 4 hours recording',
        charging: 'USB-C',
      },
      buildDesign: {
        dimensions: 'Compact action-cam body',
        weight: '146g',
        materials: 'Waterproof body, magnetic quick-release mount',
        colors: ['Black'],
      },
      connectivity: {
        network: 'Wi-Fi + Bluetooth (DJI Mimo app)',
        bluetooth: '5.0',
        ports: ['USB-C'],
      },
      sensors: [],
      aiFeatures: ['Subject tracking', 'AI highlighting (Mimo auto-edit)'],
      notableLimitations: [
        'Fixed focal length (no optical zoom)',
        'microSD needed beyond 47GB internal storage',
        'No built-in ND filter',
      ],
    },
  },
  {
    id: 20,
    title: 'Anker PowerCore 20000 Power Bank',
    seoName: 'Anker PowerCore 20000',
    category: 'Accessories',
    topCategory: 'Gadget Accessories',
    subCategory: 'Charging',
    imageAlt: 'Anker PowerCore 20000 power bank',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/anker-powercore-20000-power-bank/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/anker-powercore-20000-power-bank/1.webp',
    gallery: [
            "/images/products/anker-powercore-20000-power-bank/1.webp",
            "/images/products/anker-powercore-20000-power-bank/2.webp",
            "/images/products/anker-powercore-20000-power-bank/3.webp"
    ],
    views: 1300,
    dateAdded: '2023-02-01',
    price: 4400,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote: 'Star Tech: Anker A1344 20,000mAh 22.5W — ৳4,400 (official BD warranty).',
    specSheet: {
      basicInfo: {
        model: 'PowerCore Select 20000',
        brand: 'Anker',
        releaseDate: '2023',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'N/A (MultiProtect safety system)',
      },
      performance: {
        processor: 'N/A',
        ram: 'N/A',
        storage: 'N/A',
        os: 'N/A (plug and play)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: '20000mAh cell (≈74Wh)',
        charging: '22.5W max output; USB-C PD input/output; ~5h full recharge',
      },
      buildDesign: {
        dimensions: 'Compact brick form factor',
        weight: 'Approx. 445g',
        materials: 'Plastic shell',
        colors: ['Black'],
      },
      connectivity: {
        network: 'N/A',
        bluetooth: 'N/A',
        ports: ['USB-C (PD in/out)', 'USB-A'],
      },
      sensors: [],
      aiFeatures: [],
      notableLimitations: [
        'Charger not included',
        'No capacity display on the base model',
        '22.5W cap — not for full-speed laptop charging',
      ],
    },
  },
  {
    id: 21,
    title: 'Xiaomi Robot Vacuum S10',
    seoName: 'Xiaomi Robot Vacuum S10',
    category: 'Smart Home',
    topCategory: 'Home Accessories',
    subCategory: 'Cleaning Robot',
    imageAlt: 'Xiaomi Robot Vacuum S10',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/xiaomi-robot-vacuum-s10/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/xiaomi-robot-vacuum-s10/1.webp',
    gallery: [
            "/images/products/xiaomi-robot-vacuum-s10/1.webp",
            "/images/products/xiaomi-robot-vacuum-s10/2.webp",
            "/images/products/xiaomi-robot-vacuum-s10/3.webp",
            "/images/products/xiaomi-robot-vacuum-s10/4.webp"
    ],
    colorImages: [
      { color: 'Black', images: ['/images/products/xiaomi-robot-vacuum-s10/black/1.webp', '/images/products/xiaomi-robot-vacuum-s10/black/2.webp'] },
      { color: 'White', images: ['/images/products/xiaomi-robot-vacuum-s10/white/1.webp', '/images/products/xiaomi-robot-vacuum-s10/white/2.webp'] },
    ],
    views: 1000,
    dateAdded: '2022-08-20',
    price: 28500,
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceNote: 'Sumash Tech (official BD warranty): ৳28,500 (previously ৳33,000).',
    specSheet: {
      basicInfo: {
        model: 'Robot Vacuum S10',
        brand: 'Xiaomi',
        releaseDate: '2022',
      },
      display: {
        type: 'None (LED status indicator)',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'N/A',
      },
      performance: {
        processor: 'N/A',
        ram: 'N/A',
        storage: 'N/A (on-device map storage)',
        os: 'Mi Home / Xiaomi Home app',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: '5200mAh (up to ~130 min per charge)',
        charging: 'Auto-recharge and resume cleaning',
      },
      buildDesign: {
        dimensions: '353 x 350 x 94.5 mm',
        weight: 'Approx. 3.6 kg',
        materials: 'White plastic body with LDS turret',
        colors: ['White', 'Black'],
      },
      connectivity: {
        network: 'Wi-Fi 2.4GHz (app control)',
        bluetooth: 'N/A',
        ports: ['Charging dock'],
      },
      sensors: ['LDS laser distance sensor', 'Cliff sensors', 'Wall sensor'],
      aiFeatures: [
        'LDS laser navigation and mapping',
        'Room zoning and no-go zones',
        'Google Assistant / Alexa voice control',
      ],
      notableLimitations: [
        'Basic flat mop (no vibration or lift)',
        '2.4GHz Wi-Fi only',
        'No auto-empty dock',
      ],
    },
  },
  {
    id: 22,
    title: 'Xiaomi Smart TV X Pro 55',
    seoName: 'Xiaomi X Pro 55 TV',
    category: 'Appliances',
    topCategory: 'Home Appliances',
    subCategory: 'Smart TV',
    imageAlt: 'Xiaomi Smart TV X Pro 55',
    /** Real product photos (hero = 1.webp; rest are gallery angles).
     *  Served from public/images/products/xiaomi-smart-tv-x-pro-55/ — the single
     *  shared copy used by Shop, Quick Look, and every other surface. */
    heroImage: '/images/products/xiaomi-smart-tv-x-pro-55/1.webp',
    gallery: [
            "/images/products/xiaomi-smart-tv-x-pro-55/1.webp",
            "/images/products/xiaomi-smart-tv-x-pro-55/2.webp",
            "/images/products/xiaomi-smart-tv-x-pro-55/3.webp",
            "/images/products/xiaomi-smart-tv-x-pro-55/4.webp"
    ],
    views: 1500,
    dateAdded: '2023-04-18',
    price: 85000,
    priceStatus: 'estimated',
    oldPrice: null,
    priceEstimated: true,
    status: 'available',
    priceNote: 'Estimated ~৳85,000 — the exact X Pro 55 has no active BD listing. Anchored to its official sibling, the Xiaomi TV A Pro 55″ QLED 2026 at ৳74,999 (Sumash Tech, official BD), plus a typical ~৳10k step up for the higher X Pro tier. Confirm with a Xiaomi BD retailer before launch.',
    specSheet: {
      basicInfo: {
        model: 'Smart TV X Pro 55',
        brand: 'Xiaomi',
        releaseDate: '2023',
      },
      display: {
        type: 'QLED',
        size: '55 inches',
        resolution: '3840 x 2160 pixels (4K)',
        refreshRate: '120Hz',
        protection: 'N/A',
      },
      performance: {
        processor: 'Quad-core media SoC',
        ram: '2GB',
        storage: '32GB',
        os: 'Google TV (Android TV)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'N/A (mains powered)',
        charging: 'N/A',
      },
      buildDesign: {
        dimensions: 'Slim bezel design with metal stand',
        weight: 'Approx. 12 kg (with stand)',
        materials: 'Plastic frame, metal stand',
        colors: ['Black'],
      },
      connectivity: {
        network: 'Dual-band Wi-Fi, Ethernet',
        bluetooth: '5.0',
        ports: [
          'HDMI 2.1 (eARC/ALLM)',
          'USB-A x2',
          'Ethernet',
          'Optical audio out',
        ],
      },
      sensors: [],
      aiFeatures: ['Dolby Vision IQ', 'Google Assistant', 'Chromecast built-in'],
      notableLimitations: [
        'Average 30W speaker system',
        'Google TV ads/sponsored content',
        'Only one HDMI 2.1 port',
      ],
    },
  },
  {
    id: 23,
    title: 'Apple HomeView Smart Display',
    seoName: 'Apple HomeView',
    category: 'Smart Home',
    topCategory: 'Home Accessories',
    subCategory: 'Smart Home Devices',
    imageAlt: 'Apple HomeView Smart Display',
    /** Muted H2 under the H1 (rendered only when set). States the launch
     *  status plainly, because the H1 is the product name and the page has
     *  no Bangladesh price to put in a "price in Bangladesh" wrapper. */
    h1Subtitle: 'Launched 13 November 2026 — not sold in Bangladesh',
    /** AI-generated renders supplied for this product — the only product
     *  images on the site that are not photographs. They are declared as
     *  renders three ways: this note (visible under the gallery), every alt
     *  string below, and the price/spec copy. Numeric names like the rest of
     *  the catalog, inside a NEW product folder so no other product's cached
     *  1.webp can be served here; 1024x1024 WebP, sharp-converted.
     *  Order: 1 = tabletop silver (main), 2 = starlight, 3 = rose pink,
     *  4 = space gray, 5-6 = wall-mounted. The supplied files' colour names
     *  were paired with the wrong renders (the pink-based file was called
     *  silver, the cream one starlight, and so on), so each file was matched
     *  to the colour it actually shows before numbering. */
    heroImage: '/images/products/apple-homeview-smart-display/1.webp',
    gallery: [
      '/images/products/apple-homeview-smart-display/1.webp',
      '/images/products/apple-homeview-smart-display/2.webp',
      '/images/products/apple-homeview-smart-display/3.webp',
      '/images/products/apple-homeview-smart-display/4.webp',
      '/images/products/apple-homeview-smart-display/5.webp',
      '/images/products/apple-homeview-smart-display/6.webp',
    ],
    galleryAlts: [
      {
        src: '/images/products/apple-homeview-smart-display/1.webp',
        alt: 'AI render of the Apple HomeView tabletop display in silver',
      },
      {
        src: '/images/products/apple-homeview-smart-display/2.webp',
        alt: 'AI render of the Apple HomeView tabletop display in starlight',
      },
      {
        src: '/images/products/apple-homeview-smart-display/3.webp',
        alt: 'AI render of the Apple HomeView tabletop display in rose pink',
      },
      {
        src: '/images/products/apple-homeview-smart-display/4.webp',
        alt: 'AI render of the Apple HomeView tabletop display in space gray',
      },
      {
        src: '/images/products/apple-homeview-smart-display/5.webp',
        alt: 'AI render of the wall-mounted Apple HomeView on a wall',
      },
      {
        src: '/images/products/apple-homeview-smart-display/6.webp',
        alt: 'AI render of the wall-mounted Apple HomeView shown closer up',
      },
    ],
    galleryNote:
      'Images are renders based on Apple\'s announced design, not photographs.',
    priceDisplayNote:
      'No Bangladesh price yet — HomeView launched on 13 November 2026; Apple\'s US price is $299 for both versions, before tax and shipping.',
    /** No offers, rating or review exist for this product, so a Product node
     *  would be incomplete — opt out and keep the page's FAQPage only. */
    noProductSchema: true,
    /** 1200x630 card cropped centred from the hero render (the site's OG
     *  card format) instead of the square hero, which social crawlers
     *  letterbox. */
    ogImage: '/og/apple-homeview-smart-display-20261018.png',
    views: 1200,
    dateAdded: '2026-10-18',
    updatedAt: '2026-11-14',
    price: null,
    priceStatus: 'not-launched',
    oldPrice: null,
    /** No Bangladesh price exists — deliberately NOT set to a converted US
     *  figure. purchaseMode 'free-order' keeps the page to a single Free
     *  Order request button (no Buy Now, no cart, no payment). */
    priceEstimated: true,
    purchaseMode: 'free-order',
    status: 'upcoming',
    priceNote:
      'No Bangladesh price exists: Apple has never announced one, and Bangladesh is not in HomeView\'s market list or Apple\'s Siri AI language list. HomeView launched on 13 November 2026 at $299 in the US and £299 in the UK for both versions (Apple Newsroom, 13 Nov 2026); the other launch markets are Australia, Canada, India, New Zealand, Singapore and, through Apple Authorized Resellers, South Africa.',
    specSheet: {
      basicInfo: {
        model: 'HomeView',
        brand: 'Apple',
        releaseDate: 'Nov 13, 2026',
      },
      display: {
        type: 'Liquid Retina (LED-backlit IPS, square)',
        size: '7 inches (6.98 inches measured diagonally)',
        resolution: '1088 x 1088 pixels (220 ppi)',
        refreshRate: 'Not listed by Apple',
        protection: 'Not listed by Apple',
      },
      performance: {
        processor: 'A18 chip',
        ram: 'Not listed by Apple',
        storage: 'Not listed by Apple',
        os: 'HomeView software (version 27.2 at launch) — setup needs a paired iPhone or iPad on iOS or iPadOS 27.2 or later',
      },
      cameraSystem: {
        // A smart display has no rear camera — 'None' is the catalog's
        // non-applicable marker (filtered out of generated descriptions).
        rear: 'None',
        front: '12MP Center Stage camera (ƒ/2.4)',
        features: [
          'Center Stage keeps you framed during FaceTime calls',
          'Home Camera face shows up to nine video feeds at once',
        ],
      },
      batteryCharging: {
        // Apple lists no battery; both versions are mains powered.
        capacity: 'No battery listed by Apple — mains powered',
        charging:
          'Tabletop: 30W power adapter and 1.5 m USB-C cable included. Wall-mounted: compatible mount, USB-C cable and a 20W-or-higher power adapter sold separately',
      },
      buildDesign: {
        dimensions:
          'Tabletop: 5.73 in x 5.38–6.82 in x 3.78–5.13 in; wall-mounted: 5.73 in x 5.73 in x 0.39 in',
        weight: 'Tabletop 2.1 lb (952 g); wall-mounted 0.63 lb (286 g)',
        materials: 'Not listed by Apple',
        colors: ['Silver', 'Starlight', 'Rose Pink', 'Space Gray'],
      },
      connectivity: {
        network: 'Wi-Fi 6E (802.11ax) with MIMO, Thread networking',
        bluetooth: '6.0',
        ports: ['USB-C'],
      },
      sensors: [
        'Four beamforming microphones for far-field Siri',
        '12MP Center Stage camera',
        'Ambient light sensor, temperature and humidity sensor, accelerometer',
      ],
      aiFeatures: [
        'Siri AI with broad world knowledge and natural conversation',
        'Personal context when paired with an Apple Intelligence-enabled iPhone or iPad',
        'Personalized Home Screen for up to six recognized people',
        'Siri AI music discovery',
        'Faces including Photos, Flow and Snoopy',
        'Home Camera face showing up to nine video feeds at once',
        'Siri AI shipped in beta in HomeView software version 27.2',
      ],
      notableLimitations: [
        'Not sold in Bangladesh — Apple lists no local price, date or warranty, so every unit here is an import',
        'No App Store: third-party apps are limited to CarPlay-based audio and video apps, and the major streaming services had no native app at launch',
        'Not available for sale in the European Union, because Siri AI is unavailable in iOS there',
        'Server-side Apple Intelligence features are subject to daily usage limits, with paid expanded access announced for the future',
        'Wall-mounted version ships without a mount, USB-C cable or power adapter',
        'Personal context needs an Apple Intelligence-enabled iPhone or iPad — without one, Siri AI is limited to world knowledge and music discovery',
        'Power Mount PoE Wired arrives only in early 2027',
        'No ultra-wideband (UWB) listed in Apple\'s wireless specifications',
      ],
    },
  },
  {
    id: 24,
    title: 'Redmi Note 14 Pro Plus 5G',
    seoName: 'Redmi Note 14 Pro+ 5G',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Xiaomi',
    imageAlt: 'Redmi Note 14 Pro+ 5G',
    /** Base image = the DEFAULT version's first color (Global, Frost Blue).
     *  Every non-version-aware surface (cards, Shop, JSON-LD) shows this. */
    heroImage: '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/1.webp',
    gallery: [
            "/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/1.webp",
            "/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/2.webp",
            "/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/3.webp",
            "/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/4.webp",
            "/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/5.webp"
    ],
    /** Default-version colors (Global). The detail page reads the SELECTED
     *  version's own colorImages, so its swatches swap with the version. */
    colorImages: [
      {
        color: 'Frost Blue',
        images: [
          '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/1.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/2.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/3.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/4.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/5.webp',
        ],
      },
      {
        color: 'Midnight Black',
        images: [
          '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/1.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/2.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/3.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/4.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/5.webp',
        ],
      },
      {
        color: 'Lavender Purple',
        images: [
          '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/1.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/2.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/3.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/4.webp',
          '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/5.webp',
        ],
      },
    ],
    views: 900,
    dateAdded: '2026-10-22',
    price: 37500,
    priceStatus: 'unofficial',
    oldPrice: null,
    priceEstimated: false,
    /**
     * NOTIFY-ONLY on every surface: no Add to Cart, no Buy Now, no Free Order
     * (the owner left the button choice open, so the page asks for a stock
     * alert instead of taking orders for an unofficially imported phone).
     */
    purchaseMode: 'notify',
    status: 'available',
    /** No source confirms stock, so the Product schema carries the offer but
     *  no availability value. */
    omitSchemaAvailability: true,
    /** TWO sources per priced variant, every one of them re-opened on
     *  22-23 October 2026 (the most recent, Rio International, on 23 Oct).
     *  Xiaomi's own Bangladesh site does not sell this model, so every figure
     *  below is UNOFFICIAL — there is no Xiaomi Bangladesh price to quote. */
    priceNote:
      'Unofficial Bangladesh price (no Xiaomi Bangladesh listing exists for this model). Global version: 8GB/256GB ৳37,500 and 12GB/512GB ৳43,500 (MobileDokan.com, updated 27 Sep 2026; Rio International lists ৳35,999 and ৳44,999 on 23 Oct 2026), 12GB/256GB ৳39,500 (MobileDokan.com 27 Sep 2026; Rio International ৳39,499 on 23 Oct 2026). China version: 12GB/256GB ৳35,000 (MobileDokan.com, updated 19 Oct 2026; MobileDokan.co ৳34,000 on 2 Sep 2026, Rio International ৳34,999 and RMTI ৳34,000 on 23 Oct 2026). Prices vary by seller and by version — ask which model number you are being sold.',
    priceCheckedAt: '2026-10-23',
    /**
     * Global version = the base spec sheet: Xiaomi Global's own spec page
     * (mi.com/global/product/redmi-note-14-pro-plus-5g/specs/, opened
     * 22 Oct 2026) — 6.67-inch 1.5K 120Hz AMOLED, Snapdragon 7s Gen 3,
     * 200MP OIS + 8MP ultra-wide + 2MP macro, 20MP front, 5110mAh/120W,
     * IP68. The China version's differences live in `versions` below.
     */
    specSheet: {
      basicInfo: {
        model: 'Redmi Note 14 Pro+ 5G (Global)',
        brand: 'Xiaomi',
        releaseDate: 'January 2025',
      },
      display: {
        type: 'CrystalRes AMOLED, Dolby Vision',
        size: '6.67 inches',
        resolution: '2712 x 1220 pixels (1.5K)',
        refreshRate: '120Hz',
        protection: 'Corning Gorilla Glass Victus 2',
      },
      performance: {
        processor: 'Qualcomm Snapdragon 7s Gen 3 (4nm)',
        ram: '8GB/12GB',
        storage: '256GB/512GB',
        os: 'Android 14, HyperOS',
      },
      cameraSystem: {
        rear: '200MP main (OIS) + 8MP ultra-wide + 2MP macro',
        front: '20MP',
        features: [
          'OIS on the 200MP main camera',
          '4K video at 24/30fps, 1080p slow motion at 120fps',
          'Motion tracking focus and Lightning Burst',
          'Dual speakers with Dolby Atmos',
        ],
      },
      batteryCharging: {
        capacity: '5110mAh',
        charging: '120W HyperCharge',
      },
      buildDesign: {
        dimensions: '162.53 x 74.67 x 8.75 mm',
        weight: '210g',
        materials: 'Glass front (Gorilla Glass Victus 2) and glass back, IP68',
        colors: ['Frost Blue', 'Midnight Black', 'Lavender Purple'],
      },
      connectivity: {
        network: '5G (2G/3G/4G/5G)',
        bluetooth: 'Bluetooth 5.4',
        ports: ['USB Type-C 2.0'],
      },
      sensors: [
        'In-screen fingerprint sensor',
        'AI Face Unlock',
        'IR blaster',
        'Gyroscope and electronic compass',
        'X-axis linear motor',
      ],
      aiFeatures: [
        'Circle to Search with Google',
        'Google Gemini',
        'AI Interpreter and AI Subtitles',
        'AI Notes and AI Recorder',
        'AI image editing',
      ],
      notableLimitations: [
        'Not sold officially in Bangladesh — no Xiaomi Bangladesh price and no manufacturer warranty here',
        'Unofficial import: the seller, not Xiaomi, is your only warranty route',
        'The Global version uses LPDDR4X memory and UFS 2.2 storage, slow for the money in 2026',
        'No 3.5mm headphone jack',
        'The 8GB/128GB listing some shops show is not a Xiaomi Global configuration (Global lists 8GB/256GB, 12GB/256GB and 12GB/512GB)',
      ],
    },
    /**
     * TWO VERSIONS of ONE model. Verified 22 Oct 2026: Xiaomi Global's spec
     * page for the Global figures; the China figures come from
     * MobileDokan.com's China listing (updated 19 Oct 2026: 6200mAh, 90W,
     * IP68/IP69K, 50MP f/1.6 main + 50MP 2.5x telephoto + 8MP ultra-wide),
     * corroborated by Gadget Man's 6200mAh/90W entry and Xiaomi India's page
     * for the same hardware.
     *
     * PRICING RULE APPLIED: a storage option appears only when two sources
     * listed it. China 12GB/512GB (৳36,500 on MobileDokan.com, 26 Aug 2026)
     * had ONE source and is therefore NOT offered here.
     */
    versions: [
      {
        id: 'global',
        label: 'Global Version',
        shortLabel: 'Global',
        colorImages: [
          {
            color: 'Frost Blue',
            images: [
              '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/1.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/2.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/3.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/4.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/frost-blue/5.webp',
            ],
          },
          {
            color: 'Midnight Black',
            images: [
              '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/1.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/2.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/3.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/4.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/midnight-black/5.webp',
            ],
          },
          {
            color: 'Lavender Purple',
            images: [
              '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/1.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/2.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/3.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/4.webp',
              '/images/products/redmi-note-14-pro-plus-5g/global/lavender-purple/5.webp',
            ],
          },
        ],
        /** MobileDokan.com Global listing (updated 27 Sep 2026), each
         *  cross-checked against a second Bangladesh listing: Rio
         *  International's variant matrix (23 Oct 2026) for 8/256 and
         *  12/512, Rio International for 12/256. Where the two differed by
         *  under 5% the more recently updated MobileDokan figure is used, as
         *  the price rule asks. */
        variants: [
          { label: '8GB/256GB', price: 37500 },
          { label: '12GB/256GB', price: 39500 },
          { label: '12GB/512GB', price: 43500 },
        ],
      },
      {
        id: 'china',
        label: 'China Version',
        shortLabel: 'China',
        colorImages: [
          {
            color: 'Black',
            images: [
              '/images/products/redmi-note-14-pro-plus-5g/china/black/1.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/black/2.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/black/3.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/black/4.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/black/5.webp',
            ],
          },
          {
            color: 'White',
            images: [
              '/images/products/redmi-note-14-pro-plus-5g/china/white/1.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/white/2.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/white/3.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/white/4.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/white/5.webp',
            ],
          },
          {
            color: 'Green',
            images: [
              '/images/products/redmi-note-14-pro-plus-5g/china/green/1.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/green/2.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/green/3.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/green/4.webp',
              '/images/products/redmi-note-14-pro-plus-5g/china/green/5.webp',
            ],
          },
        ],
        /** MobileDokan.com China listing (updated 19 Oct 2026) ৳35,000,
         *  confirmed by MobileDokan.co (৳34,000, 2 Sep 2026), Rio
         *  International (৳34,999) and RMTI (৳34,000) on 23 Oct 2026. The
         *  China 12GB/512GB figure (৳36,500) appeared on one listing only,
         *  so it is NOT offered here. */
        variants: [{ label: '12GB/256GB', price: 35000 }],
        specOverrides: {
          basicInfo: {
            model: 'Redmi Note 14 Pro+ 5G (China)',
          },
          performance: {
            ram: '12GB',
            storage: '256GB',
          },
          cameraSystem: {
            rear: '50MP main (f/1.6, OIS) + 50MP 2.5x telephoto + 8MP ultra-wide',
            front: '20MP',
            features: [
              'OIS on the 50MP main camera',
              '50MP 2.5x telephoto, rated for 5x lossless zoom',
              '4K video at 24/30fps, 1080p slow motion at 120fps',
              'Dual speakers with Dolby Atmos',
            ],
          },
          batteryCharging: {
            capacity: '6200mAh',
            charging: '90W wired',
          },
          buildDesign: {
            dimensions: '162.5 x 74.7 x 8.7 mm',
            weight: '210.8g',
            materials: 'Glass front (Gorilla Glass Victus 2) and glass back, IP68',
            colors: ['Black', 'White', 'Green'],
          },
          notableLimitations: [
            'Not sold officially in Bangladesh — no Xiaomi Bangladesh price and no manufacturer warranty here',
            'Unofficial import: the seller, not Xiaomi, is your only warranty route',
            'Google Mobile Services on the China version was not confirmed by any source we opened — ask the seller before buying',
            'No 3.5mm headphone jack',
            'Only one storage option (12GB/256GB) had two independent Bangladesh price sources, so it is the only one shown',
          ],
        },
      },
    ],
    defaultVersion: 'global',
  },
  {
    id: 25,
    title: 'Redmi Note 15 5G',
    seoName: 'Redmi Note 15 5G',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Xiaomi',
    imageAlt: 'Redmi Note 15 5G',
    /** Hero = the default colour's front-and-back view (Glacier Blue), the
     *  same convention the other colour-mapped phones use. */
    heroImage: '/images/products/redmi-note-15-5g/glacier-blue/1.webp',
    gallery: [
      '/images/products/redmi-note-15-5g/glacier-blue/1.webp',
      '/images/products/redmi-note-15-5g/glacier-blue/2.webp',
      '/images/products/redmi-note-15-5g/glacier-blue/3.webp',
      '/images/products/redmi-note-15-5g/glacier-blue/4.webp',
      '/images/products/redmi-note-15-5g/glacier-blue/5.webp',
    ],
    /** Three official colours, each with its own five-image set:
     *  1 front and back with the screen on, 2 rear-camera close-up,
     *  3 top and bottom edges, 4 water-splash shot, 5 pocket shot. */
    colorImages: [
      {
        color: 'Glacier Blue',
        images: [
          '/images/products/redmi-note-15-5g/glacier-blue/1.webp',
          '/images/products/redmi-note-15-5g/glacier-blue/2.webp',
          '/images/products/redmi-note-15-5g/glacier-blue/3.webp',
          '/images/products/redmi-note-15-5g/glacier-blue/4.webp',
          '/images/products/redmi-note-15-5g/glacier-blue/5.webp',
        ],
      },
      {
        color: 'Mist Purple',
        images: [
          '/images/products/redmi-note-15-5g/mist-purple/1.webp',
          '/images/products/redmi-note-15-5g/mist-purple/2.webp',
          '/images/products/redmi-note-15-5g/mist-purple/3.webp',
          '/images/products/redmi-note-15-5g/mist-purple/4.webp',
          '/images/products/redmi-note-15-5g/mist-purple/5.webp',
        ],
      },
      {
        color: 'Black',
        images: [
          '/images/products/redmi-note-15-5g/black/1.webp',
          '/images/products/redmi-note-15-5g/black/2.webp',
          '/images/products/redmi-note-15-5g/black/3.webp',
          '/images/products/redmi-note-15-5g/black/4.webp',
          '/images/products/redmi-note-15-5g/black/5.webp',
        ],
      },
    ],
    /** One hand-written alt per supplied image, describing only what that
     *  file shows (official Xiaomi product images, so no render wording).
     *  All different, all under 100 characters — the shared helper uses these
     *  instead of its generic "photo N of M" text. */
    galleryAlts: [
      { src: '/images/products/redmi-note-15-5g/glacier-blue/1.webp', alt: 'Redmi Note 15 5G in Glacier Blue, front and back with the screen on' },
      { src: '/images/products/redmi-note-15-5g/glacier-blue/2.webp', alt: 'Redmi Note 15 5G in Glacier Blue, close-up of the rear camera deco' },
      { src: '/images/products/redmi-note-15-5g/glacier-blue/3.webp', alt: 'Redmi Note 15 5G in Glacier Blue, top and bottom edges side by side' },
      { src: '/images/products/redmi-note-15-5g/glacier-blue/4.webp', alt: 'Redmi Note 15 5G in Glacier Blue with water splashing across the frame' },
      { src: '/images/products/redmi-note-15-5g/glacier-blue/5.webp', alt: 'Redmi Note 15 5G in Glacier Blue sliding into a denim pocket' },
      { src: '/images/products/redmi-note-15-5g/mist-purple/1.webp', alt: 'Redmi Note 15 5G in Mist Purple, front and back with the screen on' },
      { src: '/images/products/redmi-note-15-5g/mist-purple/2.webp', alt: 'Redmi Note 15 5G in Mist Purple, close-up of the rear camera deco' },
      { src: '/images/products/redmi-note-15-5g/mist-purple/3.webp', alt: 'Redmi Note 15 5G in Mist Purple, top and bottom edges side by side' },
      { src: '/images/products/redmi-note-15-5g/mist-purple/4.webp', alt: 'Redmi Note 15 5G in Mist Purple with water splashing across the frame' },
      { src: '/images/products/redmi-note-15-5g/mist-purple/5.webp', alt: 'Redmi Note 15 5G in Mist Purple sliding into a denim pocket' },
      { src: '/images/products/redmi-note-15-5g/black/1.webp', alt: 'Redmi Note 15 5G in Black, front and back with the screen on' },
      { src: '/images/products/redmi-note-15-5g/black/2.webp', alt: 'Redmi Note 15 5G in Black, close-up of the rear camera deco' },
      { src: '/images/products/redmi-note-15-5g/black/3.webp', alt: 'Redmi Note 15 5G in Black, top and bottom edges side by side' },
      { src: '/images/products/redmi-note-15-5g/black/4.webp', alt: 'Redmi Note 15 5G in Black with water splashing across the frame' },
      { src: '/images/products/redmi-note-15-5g/black/5.webp', alt: 'Redmi Note 15 5G in Black sliding into a denim pocket' },
    ],
    views: 760,
    dateAdded: '2026-10-23',
    price: 36999,
    /** Official: Star Tech (authorised Bangladesh retailer) lists the
     *  8GB/256GB unit at ৳36,999, and MobileDokan records the same official
     *  figure for the same configuration. */
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    purchaseMode: 'buy',
    status: 'available',
    priceNote:
      'Official Bangladesh price: ৳36,999 for 8GB/256GB (Star Tech product listing and MobileDokan official price, both checked 24 October 2026; the MobileDokan page was updated 21 September 2026). Unofficial imports: 6GB/128GB ৳24,000 and 8GB/256GB ৳31,000 (MobileDokan.co, page updated 24 October 2026; Apple Gadgets BD lists 6GB/128GB at ৳30,499 and 8GB/256GB at ৳29,499, Rio International lists both within ৳25,499–৳34,499, all checked 24 October 2026), while MobileDokan.com lists the 8GB/256GB import at ৳34,000 (page updated 21 September 2026). Only import sizes with a MobileDokan price and a second Bangladesh retailer are offered. Imports carry no Xiaomi Bangladesh warranty.',
    /** Xiaomi Bangladesh's own phone listing prints "BDT 36,999 (+VAT)";
     *  the official version is the priced one, imports stay unofficial. */
    priceVatNote: 'excluded',
    priceCheckedAt: '2026-10-24',
    /**
     * Verified on Xiaomi Global's own Redmi Note 15 5G spec page (opened
     * 23 Oct 2026) and cross-checked against Star Tech's specification table
     * and MobileDokan's listing. Rows Xiaomi does not publish (glass brand,
     * Bluetooth profiles) are left out rather than filled in.
     */
    specSheet: {
      basicInfo: {
        model: 'Redmi Note 15 5G',
        brand: 'Xiaomi',
        releaseDate: 'January 2026',
      },
      display: {
        type: 'AMOLED, 120Hz, 3200 nits peak',
        size: '6.77 inches',
        resolution: '2392 x 1080 (FHD+)',
        refreshRate: '120Hz',
        protection: 'High-durability display glass',
      },
      performance: {
        processor: 'Qualcomm Snapdragon 6 Gen 3 (4nm)',
        ram: '8GB',
        storage: '256GB',
        os: 'Android 15, HyperOS 2',
      },
      cameraSystem: {
        rear: '108MP main (f/1.7, 1/1.67-inch) + 8MP ultra-wide (f/2.2)',
        front: '20MP (f/2.2)',
        features: [
          '108MP main sensor with 9-in-1 pixel binning, 1.92μm output',
          '8MP ultra-wide with a 16mm-equivalent field of view',
          '4K video at 30fps from the rear camera',
          '1080p video at 30fps from the front camera',
        ],
      },
      batteryCharging: {
        capacity: '5520mAh',
        charging: '45W turbo charging',
      },
      buildDesign: {
        dimensions: '164 x 75.42 x 7.35mm',
        weight: '178g',
        materials: 'Glass front, plastic frame and plastic back (MobileDokan)',
        colors: ['Glacier Blue', 'Mist Purple', 'Black'],
      },
      connectivity: {
        network: '5G (2G/3G/4G/5G)',
        bluetooth: 'Bluetooth 5.1',
        ports: ['USB Type-C', 'microSD up to 1TB (shared SIM slot)'],
      },
      sensors: [
        'In-screen fingerprint sensor',
        'AI face unlock',
        'IR blaster',
        'Gyroscope and electronic compass',
        'Virtual proximity sensor',
      ],
      /** Read on Xiaomi's own product page (opened 23 Oct 2026), which lists
       *  these tools by name. Nothing here is inferred from other models. */
      aiFeatures: [
        'AI Erase, which removes unwanted objects and fills in the background',
        'AI image editing tools for photos',
        'Google Gemini with Gemini Live and the Gemini overlay',
      ],
      notableLimitations: [
        'No power adapter in the box — Xiaomi states none is included',
        'IP66 only: splash and dust resistant, not rated for submersion',
        'LPDDR4X memory and UFS 2.2 storage',
        'The official Bangladesh configuration is 8GB/256GB only; other memory sizes come through imports',
      ],
    },
    /**
     * TWO VERSIONS of ONE model, because the same phone reaches Bangladesh on
     * two different channels: an official unit at a fixed price with Xiaomi
     * Care cover, and grey imports in memory sizes Xiaomi does not sell here.
     *
     * PRICING RULE APPLIED: an import variant is offered only when it has a
     * MobileDokan price AND a second Bangladesh retailer price. 6GB/128GB and
     * 8GB/256GB both qualify (MobileDokan.co updated 24 Oct 2026; Apple
     * Gadgets BD and Rio International checked the same day). 8GB/128GB and
     * 12GB/256GB are listed by retailers but carry no MobileDokan price, so
     * they are NOT offered.
     */
    versions: [
      {
        id: 'official',
        label: 'Official (Bangladesh)',
        shortLabel: 'Official',
        priceChannel: 'official',
        colorImages: [
          {
            color: 'Glacier Blue',
            images: [
              '/images/products/redmi-note-15-5g/glacier-blue/1.webp',
              '/images/products/redmi-note-15-5g/glacier-blue/2.webp',
              '/images/products/redmi-note-15-5g/glacier-blue/3.webp',
              '/images/products/redmi-note-15-5g/glacier-blue/4.webp',
              '/images/products/redmi-note-15-5g/glacier-blue/5.webp',
            ],
          },
          {
            color: 'Mist Purple',
            images: [
              '/images/products/redmi-note-15-5g/mist-purple/1.webp',
              '/images/products/redmi-note-15-5g/mist-purple/2.webp',
              '/images/products/redmi-note-15-5g/mist-purple/3.webp',
              '/images/products/redmi-note-15-5g/mist-purple/4.webp',
              '/images/products/redmi-note-15-5g/mist-purple/5.webp',
            ],
          },
          {
            color: 'Black',
            images: [
              '/images/products/redmi-note-15-5g/black/1.webp',
              '/images/products/redmi-note-15-5g/black/2.webp',
              '/images/products/redmi-note-15-5g/black/3.webp',
              '/images/products/redmi-note-15-5g/black/4.webp',
              '/images/products/redmi-note-15-5g/black/5.webp',
            ],
          },
        ],
        variants: [{ label: '8GB/256GB', price: 36999 }],
      },
      {
        id: 'import',
        label: 'Unofficial import',
        shortLabel: 'Import',
        priceChannel: 'unofficial',
        /** Same three colours, same image files — the import units are the
         *  same handset, so nothing is duplicated on disk. */
        colorImages: [
          {
            color: 'Glacier Blue',
            images: [
              '/images/products/redmi-note-15-5g/glacier-blue/1.webp',
              '/images/products/redmi-note-15-5g/glacier-blue/2.webp',
              '/images/products/redmi-note-15-5g/glacier-blue/3.webp',
              '/images/products/redmi-note-15-5g/glacier-blue/4.webp',
              '/images/products/redmi-note-15-5g/glacier-blue/5.webp',
            ],
          },
          {
            color: 'Mist Purple',
            images: [
              '/images/products/redmi-note-15-5g/mist-purple/1.webp',
              '/images/products/redmi-note-15-5g/mist-purple/2.webp',
              '/images/products/redmi-note-15-5g/mist-purple/3.webp',
              '/images/products/redmi-note-15-5g/mist-purple/4.webp',
              '/images/products/redmi-note-15-5g/mist-purple/5.webp',
            ],
          },
          {
            color: 'Black',
            images: [
              '/images/products/redmi-note-15-5g/black/1.webp',
              '/images/products/redmi-note-15-5g/black/2.webp',
              '/images/products/redmi-note-15-5g/black/3.webp',
              '/images/products/redmi-note-15-5g/black/4.webp',
              '/images/products/redmi-note-15-5g/black/5.webp',
            ],
          },
        ],
        variants: [
          { label: '6GB/128GB', price: 24000 },
          { label: '8GB/256GB', price: 31000 },
        ],
        specOverrides: {
          basicInfo: { model: 'Redmi Note 15 5G (import unit)' },
          performance: {
            ram: '6GB/8GB',
            storage: '128GB/256GB',
          },
          notableLimitations: [
            'Import units carry no Xiaomi Bangladesh warranty — the seller’s cover is the only warranty',
            'China and International stock are sold side by side: Rio International lists the China unit with a 50MP main camera and the International unit with the 108MP one, so check the region on the box',
            'The official Bangladesh unit is 8GB/256GB only; imports are also sold as 6GB/128GB',
          ],
        },
      },
    ],
    defaultVersion: 'official',
  },
  {
    id: 26,
    title: 'Redmi Note 15 Pro Plus 5G',
    seoName: 'Redmi Note 15 Pro+ 5G',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Xiaomi',
    imageAlt: 'Redmi Note 15 Pro+ 5G',
    /** Hero = the default colour's back-and-front view (Glacier Blue), the
     *  same convention the other colour-mapped phones use. */
    heroImage: '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/1.webp',
    gallery: [
      '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/1.webp',
      '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/2.webp',
      '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/3.webp',
      '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/4.webp',
    ],
    /** Three colour sets, each four real product photos. The file names in
     *  the supplied folder are the colour names, so the data matches them
     *  exactly (Xiaomi's own wording for the black one is plain "Black"). */
    colorImages: [
      {
        color: 'Glacier Blue',
        images: [
          '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/1.webp',
          '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/2.webp',
          '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/3.webp',
          '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/4.webp',
        ],
      },
      {
        color: 'Matte Black',
        images: [
          '/images/products/redmi-note-15-pro-plus-5g/matte-black/1.webp',
          '/images/products/redmi-note-15-pro-plus-5g/matte-black/2.webp',
          '/images/products/redmi-note-15-pro-plus-5g/matte-black/3.webp',
          '/images/products/redmi-note-15-pro-plus-5g/matte-black/4.webp',
        ],
      },
      {
        color: 'Mocha Brown',
        images: [
          '/images/products/redmi-note-15-pro-plus-5g/mocha-brown/1.webp',
          '/images/products/redmi-note-15-pro-plus-5g/mocha-brown/2.webp',
          '/images/products/redmi-note-15-pro-plus-5g/mocha-brown/3.webp',
          '/images/products/redmi-note-15-pro-plus-5g/mocha-brown/4.webp',
        ],
      },
    ],
    /** One alt per supplied photo, describing only what that file shows. */
    galleryAlts: [
      { src: '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/1.webp', alt: 'Redmi Note 15 Pro+ 5G in Glacier Blue, back and front side by side on a marble table' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/2.webp', alt: 'Redmi Note 15 Pro+ 5G in Glacier Blue standing beside its retail box' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/3.webp', alt: 'Redmi Note 15 Pro+ 5G in Glacier Blue held in one hand against orange panels' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/glacier-blue/4.webp', alt: 'Redmi Note 15 Pro+ 5G in Glacier Blue held sideways, rear camera facing the camera' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/matte-black/1.webp', alt: 'Redmi Note 15 Pro+ 5G in Matte Black, back and front side by side on a wooden table' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/matte-black/2.webp', alt: 'Redmi Note 15 Pro+ 5G in Matte Black standing beside its retail box' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/matte-black/3.webp', alt: 'Redmi Note 15 Pro+ 5G in Matte Black held in one hand against orange panels' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/matte-black/4.webp', alt: 'Redmi Note 15 Pro+ 5G in Matte Black held sideways, rear camera facing the camera' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/mocha-brown/1.webp', alt: 'Redmi Note 15 Pro+ 5G in Mocha Brown, back and front side by side on a marble table' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/mocha-brown/2.webp', alt: 'Redmi Note 15 Pro+ 5G in Mocha Brown standing beside its retail box' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/mocha-brown/3.webp', alt: 'Redmi Note 15 Pro+ 5G in Mocha Brown held in one hand against orange panels' },
      { src: '/images/products/redmi-note-15-pro-plus-5g/mocha-brown/4.webp', alt: 'Redmi Note 15 Pro+ 5G in Mocha Brown held sideways, rear camera facing the camera' },
    ],
    views: 720,
    dateAdded: '2026-10-24',
    price: 46999,
    /** OFFICIAL: Xiaomi Bangladesh lists ৳46,999 for 8GB/256GB and ৳59,999
     *  for 12GB/512GB on its own product page, and MobileDokan records the
     *  same two official figures. */
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    purchaseMode: 'buy',
    status: 'available',
    priceNote:
      'Official Bangladesh prices: ৳46,999 for 8GB/256GB and ৳59,999 for 12GB/512GB (Xiaomi Bangladesh product page, opened 24 October 2026; MobileDokan.com official listing, page updated 27 September 2026). Star Tech lists the 12GB/512GB unit in stock at ৳59,999 with a one-year warranty at Xiaomi Care, and Gadget & Gear lists the 8GB/256GB at ৳46,999 while showing it out of stock (both opened 24 October 2026). Xiaomi also lists a 12GB/256GB configuration, but no Bangladesh price was published for it. China version (unofficial import): 12GB/256GB ৳40,000 on MobileDokan.co (page updated 27 August 2026) and ৳41,500 at Diamu, whose listing states the price excludes VAT (opened 24 October 2026); MobileDokan.co also lists a China 12GB/512GB at ৳46,000, a single-source figure that is not quoted as a price here. Import prices vary by seller. VAT: MobileDokan marks its official figures +VAT and Xiaomi does not state whether VAT is included, so confirm the final total with the seller.',
    priceCheckedAt: '2026-10-24',
    /**
     * Verified on Xiaomi Bangladesh's own Redmi Note 15 Pro+ 5G page (opened
     * 24 October 2026) and cross-checked against Star Tech's and Gadget &
     * Gear's specification tables. Xiaomi's page contradicts itself on the
     * charger (see notableLimitations), so the box contents are stated as
     * the page states them rather than reconciled silently.
     */
    specSheet: {
      basicInfo: {
        model: 'Redmi Note 15 Pro+ 5G',
        brand: 'Xiaomi',
        releaseDate: 'January 2026',
      },
      display: {
        type: 'CrystalRes AMOLED, 120Hz, HDR10+ and Dolby Vision',
        size: '6.83 inches',
        resolution: '2772 x 1280 pixels (1.5K)',
        refreshRate: '120Hz',
        protection: 'Corning Gorilla Glass Victus 2',
      },
      performance: {
        processor: 'Qualcomm Snapdragon 7s Gen 4 (4nm)',
        ram: '8GB/12GB (LPDDR4X)',
        storage: '256GB/512GB',
        os: 'Android 15, Xiaomi HyperOS 2',
      },
      cameraSystem: {
        rear: '200MP main (f/1.7, 1/1.4-inch, OIS) + 8MP ultra-wide (f/2.2)',
        front: '32MP (f/2.2)',
        features: [
          'OIS on the 200MP main camera, with a 1/1.4-inch sensor',
          'Up to 4x optical-level zoom from the 200MP sensor and its AI engine',
          '4K video at 30fps, 1080p at 30/60/120fps with gyro-EIS',
          'AI Image Enhancement, AI Remove Reflection and an AI film camera mode',
        ],
      },
      batteryCharging: {
        capacity: '6500mAh silicon-carbon',
        charging: '100W HyperCharge wired, 22.5W reverse wired',
      },
      buildDesign: {
        dimensions:
          '163.34 x 78.31 x 8.19mm (Black, Glacier Blue); 8.47mm (Mocha Brown)',
        weight: '207.1g (Black, Glacier Blue); 208.0g (Mocha Brown)',
        materials:
          'Gorilla Glass Victus 2 front; fiberglass back on Black and Glacier Blue, eco-leather back on Mocha Brown',
        colors: ['Glacier Blue', 'Matte Black', 'Mocha Brown'],
      },
      connectivity: {
        network: '5G (2G/3G/4G/5G), dual nano-SIM or nano-SIM + eSIM',
        bluetooth: 'Bluetooth 5.4',
        ports: ['USB Type-C 2.0', 'No microSD slot'],
      },
      sensors: [
        'In-screen fingerprint sensor',
        'AI face unlock',
        'IR blaster',
        'Gyroscope and electronic compass',
        'Ambient light and proximity sensors',
      ],
      aiFeatures: [
        'Google Gemini with Gemini Live and the Gemini overlay',
        'AI Writing and AI Speech Recognition',
        'AI Interpreter for offline face-to-face translation',
        'AI Image Enhancement and AI Remove Reflection',
      ],
      notableLimitations: [
        'No power adapter in the box according to one Xiaomi Bangladesh footnote, although the same page lists a 100W in-box charger and an adapter in its package contents — check the box with the seller',
        'LPDDR4X memory and UFS 2.2 storage, older than the LPDDR5X and UFS 3.1 parts some rivals use at this price',
        'No microSD card slot',
        'No 3.5mm headphone jack',
        'The China version sold by importers has a different camera setup, battery and colour list',
      ],
    },
    /**
     * NO versions: the supplied folder holds ONE image set (three colours of
     * the official handset), while the China unit is sold in five differently
     * named colours and has a different rear camera array. Showing these
     * photos under a China version would be untruthful, so the China import
     * is covered in the price table, the comparison table and the guide text
     * only — see the guide in quickLookContent.ts.
     *
     * PRICING RULE APPLIED: the official 8GB/256GB and 12GB/512GB both have a
     * Xiaomi Bangladesh price plus a MobileDokan official price, so both are
     * offered. The 12GB/256GB configuration is listed by Xiaomi but priced
     * nowhere, so it is not offered.
     */
    variants: [
      /** Xiaomi Bangladesh's phone listing prints "Starting from BDT 46,999
       *  (+VAT)" — the 8GB/256GB starting configuration only. */
      { label: '256GB', price: 46999, priceVatNote: 'excluded' },
      { label: '512GB', price: 59999 },
    ],
  },
  {
    id: 27,
    title: 'Realme C85 Pro',
    seoName: 'Realme C85 Pro',
    /** Owner-specified title block: the page's H1 is the price phrase, not
     *  the bare product name, with the one-line subtitle under it. Both
     *  fields are per-product, so no other page's title block changes. */
    h1: 'Realme C85 Pro Price in Bangladesh',
    h1Subtitle: 'Official price, specs, colors & variants in BDT',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Realme',
    imageAlt: 'Realme C85 Pro',
    /** Hero = the default colour's first photo (Parrot Purple), the same
     *  convention the other colour-mapped phones use. */
    heroImage: '/images/products/realme-c85-pro/parrot-purple/1.webp',
    gallery: [
      '/images/products/realme-c85-pro/parrot-purple/1.webp',
      '/images/products/realme-c85-pro/parrot-purple/2.webp',
      '/images/products/realme-c85-pro/parrot-purple/3.webp',
    ],
    /** Two colour sets, three supplied photos each. The file names in the
     *  supplied folder are the colour names, so the data matches them
     *  exactly. Both colours are offered for every memory variant — no
     *  source ties a colour to one configuration. */
    colorImages: [
      {
        color: 'Parrot Purple',
        images: [
          '/images/products/realme-c85-pro/parrot-purple/1.webp',
          '/images/products/realme-c85-pro/parrot-purple/2.webp',
          '/images/products/realme-c85-pro/parrot-purple/3.webp',
        ],
      },
      {
        color: 'Peacock Green',
        images: [
          '/images/products/realme-c85-pro/peacock-green/1.webp',
          '/images/products/realme-c85-pro/peacock-green/2.webp',
          '/images/products/realme-c85-pro/peacock-green/3.webp',
        ],
      },
    ],
    /** One alt per supplied photo, describing only what that file shows. */
    galleryAlts: [
      { src: '/images/products/realme-c85-pro/parrot-purple/1.webp', alt: 'Realme C85 Pro in Parrot Purple, front and back side by side' },
      { src: '/images/products/realme-c85-pro/parrot-purple/2.webp', alt: 'Realme C85 Pro in Parrot Purple, rear panel resting on white feathers' },
      { src: '/images/products/realme-c85-pro/parrot-purple/3.webp', alt: 'Realme C85 Pro in Parrot Purple standing upright, screen turned toward the viewer' },
      { src: '/images/products/realme-c85-pro/peacock-green/1.webp', alt: 'Realme C85 Pro in Peacock Green, front and back side by side' },
      { src: '/images/products/realme-c85-pro/peacock-green/2.webp', alt: 'Realme C85 Pro in Peacock Green, rear panel resting on white feathers' },
      { src: '/images/products/realme-c85-pro/peacock-green/3.webp', alt: 'Realme C85 Pro in Peacock Green standing upright, screen facing forward' },
    ],
    views: 300,
    dateAdded: '2026-10-30',
    price: 29999,
    /** OFFICIAL: realme Bangladesh's own C85 Pro listing shows ৳29,999 for
     *  6GB/128GB and ৳32,999 for 8GB/128GB (+ VAT applicable), up from the
     *  ৳20,999/৳22,999/৳24,999 November 2025 launch prices this page used to
     *  carry. The 8GB/256GB configuration is NOT priced by realme Bangladesh
     *  or by any official-channel retailer we could open, so it carries
     *  `price: null` and the page shows no figure for it. Re-checked 7
     *  December 2026. */
    priceStatus: 'official',
    oldPrice: null,
    priceEstimated: false,
    purchaseMode: 'buy',
    status: 'available',
    /** No retailer we opened confirms current stock for this handset, so the
     *  offer keeps its price but claims no availability value. */
    omitSchemaAvailability: true,
    priceChannel: 'official',
    /** Verified warranty wording: Bangladesh retailers list the unit with a
     *  one-year official warranty claimed at a realme service centre, which
     *  matches realme's 12-month handset term. */
    priceWarranty: 'one-year official warranty at a realme service centre',
    /** realme Bangladesh's own BDT 29,999 / 32,999 listing is marked
     *  "+ VAT Applicable". */
    priceVatNote: 'excluded',
    priceNote:
      'Official realme Bangladesh prices, checked on 7 December 2026: ৳29,999 for 6GB/128GB and ৳32,999 for 8GB/128GB (+ VAT applicable) on realme’s own Bangladesh listing. realme Bangladesh publishes no price for 8GB/256GB and no official-channel retailer prices it either, so no figure is shown for that configuration. The launch prices of ৳20,999/৳22,999/৳24,999 (November 2025) are history and no longer the current prices. Retail prices may vary slightly by seller.',
    priceCheckedAt: '2026-12-07',
    /**
     * Verified on realme Bangladesh's own Realme C85 Pro specification page
     * and cross-checked against GSMArena, gsmarena.com.bd and the Bangladesh
     * launch coverage — every value below appears on at least two of them.
     * Fields no source publishes (glass protection, frame and back material,
     * card slot) are left empty rather than guessed, and KeyValue omits an
     * empty row instead of printing TBD.
     */
    specSheet: {
      basicInfo: {
        model: 'Realme C85 Pro',
        brand: 'Realme',
        releaseDate: 'November 2025',
      },
      display: {
        type: 'AMOLED, 120Hz, 4000 nits peak',
        size: '6.8 inches',
        resolution: '1080 x 2344 pixels (FHD+)',
        refreshRate: '120Hz (60Hz and 120Hz modes, 180Hz touch sampling)',
        protection: '',
      },
      performance: {
        processor: 'Qualcomm Snapdragon 685 (6nm)',
        ram: '6GB/8GB (up to 24GB dynamic RAM advertised)',
        storage: '128GB/256GB',
        os: 'Android 15, realme UI 6.0',
      },
      cameraSystem: {
        rear: '50MP main (f/1.8, 75° field of view, autofocus)',
        front: '8MP (f/2.0, 80° field of view)',
        features: [
          'One rear camera only — no ultra-wide, macro or depth sensor',
          'Rear video up to 1080p at 30fps, with 720p slow motion at 120fps',
          'Front camera records 1080p video at 30fps',
          '5P lens on the rear camera and 4P on the front',
        ],
      },
      batteryCharging: {
        capacity: '7000mAh silicon-carbon (typical)',
        charging: '45W wired (maximum), 10W reverse wired, bypass charging',
      },
      buildDesign: {
        dimensions: '164.40 x 77.99 x 8.09mm',
        weight: '205g',
        materials: '',
        colors: ['Parrot Purple', 'Peacock Green'],
      },
      connectivity: {
        network: '4G LTE (2G/3G/4G), dual nano-SIM, no 5G',
        bluetooth: 'Bluetooth 5.0',
        ports: [
          'USB Type-C 2.0 with OTG',
          'Wi-Fi 5 (802.11 a/b/g/n/ac), dual-band',
          'No 3.5mm headphone jack',
          'No NFC on the Bangladesh unit (realme Bangladesh lists it as unsupported)',
        ],
      },
      sensors: [
        'Side-mounted fingerprint sensor on the power button (Bangladesh retailer listings)',
        'Accelerometer, proximity sensor, ambient light sensor and e-compass',
        'RGB pulse-light notification on the back',
        'One loudspeaker (realme lists “Loudspeaker: yes”; stereo is not confirmed)',
      ],
      /** realme Bangladesh's specification page names no AI tool for this
       *  model, so nothing is claimed here — the card says exactly that. */
      aiFeatures: [
        'No AI feature is named on realme Bangladesh’s specification page for this phone',
      ],
      notableLimitations: [
        'No 5G: the Snapdragon 685 is a 4G-only chip, and realme sells the 5G sibling separately as the C85 5G',
        'One rear camera — there is no ultra-wide, macro or telephoto lens',
        'No NFC on the Bangladesh unit, and no 3.5mm headphone jack',
        'Bluetooth 5.0 and Wi-Fi 5 only, older than the Bluetooth 5.3 of the C85 5G',
        'realme does not publish a memory-card slot for this model; GSMArena and some retailers say a hybrid SIM slot takes one — confirm with the seller',
        '205g and 8.09mm thick, heavier than most phones at this price',
      ],
    },
    /**
     * ONE version, because a plain product's storage selector can only split
     * specSheet.performance.storage (128GB/256GB), which cannot tell the
     * 6GB/128GB and 8GB/128GB prices apart. RAM+storage labels live in the
     * versions structure elsewhere in this catalog, so the single official
     * channel is declared here — no new data shape, no template change.
     */
    versions: [
      {
        id: 'official',
        label: 'Official (Bangladesh)',
        shortLabel: 'Official',
        priceChannel: 'official',
        colorImages: [
          {
            color: 'Parrot Purple',
            images: [
              '/images/products/realme-c85-pro/parrot-purple/1.webp',
              '/images/products/realme-c85-pro/parrot-purple/2.webp',
              '/images/products/realme-c85-pro/parrot-purple/3.webp',
            ],
          },
          {
            color: 'Peacock Green',
            images: [
              '/images/products/realme-c85-pro/peacock-green/1.webp',
              '/images/products/realme-c85-pro/peacock-green/2.webp',
              '/images/products/realme-c85-pro/peacock-green/3.webp',
            ],
          },
        ],
        /** Two configurations priced by realme Bangladesh itself; the
         *  8GB/256GB one is listed there as a storage size but carries no
         *  Bangladesh price, and the only ৳29,999 figures for it come from
         *  third-party price aggregators (which copy the 6GB/128GB number).
         *  So it stays selectable with `price: null` — "Price unavailable". */
        variants: [
          { label: '6GB/128GB', price: 29999 },
          { label: '8GB/128GB', price: 32999 },
          { label: '8GB/256GB', price: null },
        ],
      },
    ],
    defaultVersion: 'official',
  },
  {
    id: 28,
    title: 'Xiaomi Redmi Note 17 Pro',
    seoName: 'Xiaomi Redmi Note 17 Pro',
    /** Owner-specified exact H1 (the shared template would print the title). */
    h1: 'Xiaomi Redmi Note 17 Pro Price in Bangladesh',
    /** Owner-specified muted H2 rendered directly under that H1. */
    h1Subtitle: 'Official and China version prices, specs and colors',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Xiaomi',
    imageAlt: 'Xiaomi Redmi Note 17 Pro',
    /** Hero = the default colour's rear view, because the global photo set
     *  has no combined front-and-back frame — the rear is the only angle that
     *  shows the phone's own design and colour.
     *  Paths follow the same version/colour/angle layout as the Redmi Note 14
     *  Pro+ 5G page: <slug>/<global|china>/<colour>/<n>.webp */
    heroImage: '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/2.webp',
    gallery: [
      '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/2.webp',
      '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/1.webp',
      '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/3.webp',
      '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/4.webp',
    ],
    /** Four colours per version, each with four angles, mapped from the
     *  supplied files: global 1 = front, 2 = rear, 3 = side edges,
     *  4 = top and bottom edges; China 1 = rear and front side by side,
     *  2 = rear, 3 = side edges, 4 = top and bottom edges. */
    colorImages: [
      {
        color: 'Sky Blue',
        images: [
          '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/1.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/2.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/3.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/4.webp',
        ],
      },
      {
        color: 'Satin Orange',
        images: [
          '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/1.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/2.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/3.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/4.webp',
        ],
      },
      {
        color: 'Purple',
        images: [
          '/images/products/xiaomi-redmi-note-17-pro/global/purple/1.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/purple/2.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/purple/3.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/purple/4.webp',
        ],
      },
      {
        color: 'Black',
        images: [
          '/images/products/xiaomi-redmi-note-17-pro/global/black/1.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/black/2.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/black/3.webp',
          '/images/products/xiaomi-redmi-note-17-pro/global/black/4.webp',
        ],
      },
    ],
    /** One hand-written alt per image, describing only what that file shows
     *  and naming its version and colour. No image carries a caption. */
    galleryAlts: [
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/1.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Sky Blue, front view with blue wallpaper' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/2.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Sky Blue, rear view showing the camera' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/3.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Sky Blue, side edges and buttons' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/4.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Sky Blue, top and bottom edges' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/1.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Satin Orange, front view with the screen on' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/2.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Satin Orange, rear view with a wavy texture' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/3.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Satin Orange, side edges showing the buttons' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/4.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Satin Orange, top and bottom edges' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/purple/1.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Purple, front view with the screen on' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/purple/2.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Purple, rear view with the REDMI logo' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/purple/3.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Purple, side edges showing the button layout' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/purple/4.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Purple, top and bottom edges' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/black/1.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Black, front view with the screen on' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/black/2.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Black, rear view showing the camera island' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/black/3.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Black, side edges showing the buttons' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/global/black/4.webp', alt: 'Xiaomi Redmi Note 17 Pro global version in Black, top and bottom edges' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/black/1.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Black, rear and front side by side' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/black/2.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Black, rear view showing the camera island' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/black/3.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Black, side edges showing the buttons' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/black/4.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Black, top and bottom edges' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/purple/1.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Purple, rear and front side by side' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/purple/2.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Purple, rear view with the REDMI logo' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/purple/3.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Purple, side edges showing the buttons' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/purple/4.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Purple, top and bottom edges' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/blue/1.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Blue, rear and front side by side' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/blue/2.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Blue, rear view showing the camera island' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/blue/3.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Blue, side edges showing the buttons' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/blue/4.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in Blue, top and bottom edges' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/white/1.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in White, rear and front side by side' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/white/2.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in White, rear view showing the camera island' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/white/3.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in White, side edges showing the buttons' },
      { src: '/images/products/xiaomi-redmi-note-17-pro/china/white/4.webp', alt: 'Xiaomi Redmi Note 17 Pro China version in White, top and bottom edges' },
    ],
    views: 900,
    dateAdded: '2026-11-05',
    price: 54999,
    oldPrice: null,
    priceEstimated: false,
    /** The official Bangladesh variant is bought through the normal cart and
     *  checkout; the China version carries its own 'notify' mode below. */
    purchaseMode: 'buy',
    status: 'available',
    priceStatus: 'official',
    priceChannel: 'official',
    priceNote:
      'The Official/Global version price is the official Bangladesh launch price for the 8GB + 256GB variant. China-version prices are approximate unofficial market prices as of early October 2026 and vary by seller.',
    /** Xiaomi Bangladesh's own phone listing prints "BDT 54,999 (+VAT)"
     *  (the official/global version; the China import stays unofficial). */
    priceVatNote: 'excluded',
    priceCheckedAt: '2026-11-06',
    specSheet: {
      basicInfo: {
        model: 'Redmi Note 17 Pro',
        brand: 'Xiaomi',
        releaseDate: 'September 2026 (Bangladesh)',
      },
      display: {
        type: 'AMOLED, 120Hz, 3,500 nits peak',
        size: '6.83 inches',
        resolution: '1280 x 2772 (1.5K)',
        refreshRate: '120Hz',
        protection: 'Gorilla Glass Victus 2',
      },
      performance: {
        processor: 'Qualcomm Snapdragon 6s Gen 4 (4nm)',
        ram: '8GB',
        storage: '256GB',
        os: 'Android 16, HyperOS 3',
      },
      cameraSystem: {
        rear: '50MP main (f/1.8, OIS) + 8MP ultra-wide',
        front: '16MP',
        features: [
          'Optical image stabilisation on the 50MP main camera',
          '8MP 120° ultra-wide, with no telephoto lens',
          'Video recording up to 1080p at 30fps',
        ],
      },
      batteryCharging: {
        capacity: '8,340mAh',
        charging: '67W wired, 22.5W reverse wired',
      },
      buildDesign: {
        dimensions: '163.5 x 78.3 x 8.6 mm',
        weight: '223g',
        materials: 'Glass front (Gorilla Glass Victus 2), plastic back and frame',
        colors: ['Sky Blue', 'Satin Orange', 'Purple', 'Black'],
      },
      connectivity: {
        network: '5G (2G/3G/4G/5G), nano-SIM + nano-SIM or nano-SIM + eSIM',
        bluetooth: 'Bluetooth 5.1',
        ports: [
          'USB Type-C 2.0 with OTG',
          'Wi-Fi 5 (802.11 a/b/g/n/ac), dual-band',
          'No microSD card slot',
          'No 3.5mm headphone jack',
        ],
      },
      sensors: [
        'Under-display optical fingerprint sensor',
        'Accelerometer, gyro, compass and ultrasonic proximity sensor',
      ],
      /** Xiaomi does not name an AI feature for this model on the spec pages
       *  we checked, so nothing is claimed here. */
      aiFeatures: [
        'No AI feature is named for this model on the specification pages we checked',
      ],
      notableLimitations: [
        'The Snapdragon 6s Gen 4 is an entry-level chip — not a gaming phone',
        'Only one official variant in Bangladesh: 8GB RAM + 256GB',
        'No microSD slot, so storage is fixed at purchase',
        'Video recording tops out at 1080p at 30fps',
      ],
    },
    /**
     * TWO versions of the same model. The official Bangladesh unit is the
     * base (defaultVersion) and the only one that can be bought; the China
     * unit is information only — approximate import prices, its own colours,
     * its own battery/weight/thickness, and Notify Me instead of Add to Cart.
     */
    versions: [
      {
        id: 'global',
        label: 'Official / Global',
        shortLabel: 'Global',
        priceChannel: 'official',
        colorImages: [
          {
            color: 'Sky Blue',
            images: [
              '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/1.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/2.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/3.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/sky-blue/4.webp',
            ],
          },
          {
            color: 'Satin Orange',
            images: [
              '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/1.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/2.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/3.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/satin-orange/4.webp',
            ],
          },
          {
            color: 'Purple',
            images: [
              '/images/products/xiaomi-redmi-note-17-pro/global/purple/1.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/purple/2.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/purple/3.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/purple/4.webp',
            ],
          },
          {
            color: 'Black',
            images: [
              '/images/products/xiaomi-redmi-note-17-pro/global/black/1.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/black/2.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/black/3.webp',
              '/images/products/xiaomi-redmi-note-17-pro/global/black/4.webp',
            ],
          },
        ],
        /** Owner-supplied official Bangladesh launch price — one variant. */
        variants: [{ label: '8GB/256GB', price: 54999 }],
      },
      {
        id: 'china',
        label: 'China (unofficial)',
        shortLabel: 'China',
        priceChannel: 'unofficial',
        /** INFORMATION ONLY: no cart, no Buy Now, no order. Approximate
         *  import prices are shown by Notify Me being the only action. */
        purchaseMode: 'notify',
        colorImages: [
          {
            color: 'Black',
            images: [
              '/images/products/xiaomi-redmi-note-17-pro/china/black/1.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/black/2.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/black/3.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/black/4.webp',
            ],
          },
          {
            color: 'Purple',
            images: [
              '/images/products/xiaomi-redmi-note-17-pro/china/purple/1.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/purple/2.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/purple/3.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/purple/4.webp',
            ],
          },
          {
            color: 'Blue',
            images: [
              '/images/products/xiaomi-redmi-note-17-pro/china/blue/1.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/blue/2.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/blue/3.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/blue/4.webp',
            ],
          },
          {
            color: 'White',
            images: [
              '/images/products/xiaomi-redmi-note-17-pro/china/white/1.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/white/2.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/white/3.webp',
              '/images/products/xiaomi-redmi-note-17-pro/china/white/4.webp',
            ],
          },
        ],
        /** Owner-supplied approximate unofficial prices, early Oct 2026. */
        variants: [
          { label: '8GB/128GB', price: 32000, priceEstimated: true },
          { label: '8GB/256GB', price: 35000, priceEstimated: true },
          { label: '12GB/256GB', price: 39000, priceEstimated: true },
        ],
        specOverrides: {
          basicInfo: {
            model: 'Redmi Note 17 Pro (China)',
            releaseDate: 'July 2026 (China)',
          },
          performance: {
            ram: '8GB or 12GB',
            storage: '128GB / 256GB',
          },
          /** The China unit's second rear lens is a 2MP depth camera, not the
           *  global 8MP ultra-wide, and its selfie camera is 8MP. */
          cameraSystem: {
            rear: '50MP main + 2MP depth',
            front: '8MP',
            features: [
              '50MP main camera with a 2MP depth sensor beside it',
              'No ultra-wide lens on the China version',
              'Video recording up to 1080p at 30fps',
            ],
          },
          batteryCharging: {
            capacity: '9,000mAh',
            charging: '67W wired, 22.5W reverse wired',
          },
          buildDesign: {
            dimensions: '163.45 x 78.27 x 8.5 mm',
            weight: 'about 226g',
            colors: ['Black', 'Purple', 'Blue', 'White'],
          },
          connectivity: {
            network: '5G (2G/3G/4G/5G), dual nano-SIM',
          },
          notableLimitations: [
            'Not sold officially in Bangladesh — no Xiaomi Bangladesh warranty',
            'Approximate import prices only, and they vary by seller',
            '50MP + 2MP depth rear camera: no ultra-wide, and the selfie camera is 8MP',
            'Ships with China-market software — check Google services and the IMEI status with the seller before paying',
          ],
        },
      },
    ],
    defaultVersion: 'global',
  },

  /**
   * Realme Neo 8 — a China-market phone we do NOT sell. There is no official
   * realme Bangladesh launch, so this entry is INFORMATION ONLY:
   *   - `quickLookOnly` keeps it off /shop, /new-arrivals, /deals, the homepage
   *     "Trending Picks" row, the header search results and the /shop/<slug>
   *     twin page (which 404s); only its /quick-look URL is in sitemap.xml.
   *   - `purchaseMode: 'info'` removes every action button, including Notify
   *     Me: nobody can take an order or promise stock for a phone we cannot
   *     supply.
   * The ৳55,000 is the owner's approximate unofficial market figure for the
   * 12GB/256GB China configuration (October 2026), marked as an estimate so
   * nothing treats it as a confirmed price. The other China configurations
   * (16GB/256GB, 12GB/512GB, 16GB/512GB, 16GB/1TB) exist but have no
   * Bangladesh availability or price, so they are never offered here.
   */
  {
    id: 29,
    title: 'Realme Neo 8',
    seoName: 'Realme Neo 8',
    /** Owner-specified title block: price phrase as H1, one-line subtitle. */
    h1: 'Realme Neo 8 Price in Bangladesh',
    h1Subtitle: 'Unofficial price, specs, colors & variants in BDT',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Realme',
    imageAlt: 'Realme Neo 8 smartphone',
    /** Hero = the default colour's first photo (Cyber Purple), the same
     *  convention the other colour-mapped phones use. */
    heroImage: '/images/products/realme-neo-8/cyber-purple/1.webp',
    gallery: [
      '/images/products/realme-neo-8/cyber-purple/1.webp',
      '/images/products/realme-neo-8/cyber-purple/2.webp',
      '/images/products/realme-neo-8/cyber-purple/3.webp',
      '/images/products/realme-neo-8/cyber-purple/4.webp',
    ],
    /** Three supplied colour sets, four studio photos each (the file names in
     *  the supplied folder are the colour names, so the data matches them).
     *  Every colour is offered for the priced configuration — no source ties
     *  a colour to one memory size. */
    colorImages: [
      {
        color: 'Cyber Purple',
        images: [
          '/images/products/realme-neo-8/cyber-purple/1.webp',
          '/images/products/realme-neo-8/cyber-purple/2.webp',
          '/images/products/realme-neo-8/cyber-purple/3.webp',
          '/images/products/realme-neo-8/cyber-purple/4.webp',
        ],
      },
      {
        color: 'Mecha Gray',
        images: [
          '/images/products/realme-neo-8/mecha-gray/1.webp',
          '/images/products/realme-neo-8/mecha-gray/2.webp',
          '/images/products/realme-neo-8/mecha-gray/3.webp',
          '/images/products/realme-neo-8/mecha-gray/4.webp',
        ],
      },
      {
        color: 'Origin White',
        images: [
          '/images/products/realme-neo-8/origin-white/1.webp',
          '/images/products/realme-neo-8/origin-white/2.webp',
          '/images/products/realme-neo-8/origin-white/3.webp',
          '/images/products/realme-neo-8/origin-white/4.webp',
        ],
      },
    ],
    /** Unique alt per image, naming the colour and only what the file shows.
     *  Images 2 in every set are the angled front with the purple "8"
     *  wallpaper; images 1/3/4 show that colour's own body. */
    galleryAlts: [
      {
        src: '/images/products/realme-neo-8/cyber-purple/1.webp',
        alt: 'Realme Neo 8 in Cyber Purple, rear and front side by side',
      },
      {
        src: '/images/products/realme-neo-8/cyber-purple/2.webp',
        alt: 'Realme Neo 8 in Cyber Purple, angled front view with purple wallpaper',
      },
      {
        src: '/images/products/realme-neo-8/cyber-purple/3.webp',
        alt: 'Realme Neo 8 in Cyber Purple, rear panel with triple camera module',
      },
      {
        src: '/images/products/realme-neo-8/cyber-purple/4.webp',
        alt: 'Realme Neo 8 in Cyber Purple, front edge and rear camera angles',
      },
      {
        src: '/images/products/realme-neo-8/mecha-gray/1.webp',
        alt: 'Realme Neo 8 in Mecha Gray, rear and front side by side',
      },
      {
        src: '/images/products/realme-neo-8/mecha-gray/2.webp',
        alt: 'Realme Neo 8 in Mecha Gray, angled front view with purple wallpaper',
      },
      {
        src: '/images/products/realme-neo-8/mecha-gray/3.webp',
        alt: 'Realme Neo 8 in Mecha Gray, rear panel with gold camera accents',
      },
      {
        src: '/images/products/realme-neo-8/mecha-gray/4.webp',
        alt: 'Realme Neo 8 in Mecha Gray, front edge and rear camera angles',
      },
      {
        src: '/images/products/realme-neo-8/origin-white/1.webp',
        alt: 'Realme Neo 8 in Origin White, rear and front side by side',
      },
      {
        src: '/images/products/realme-neo-8/origin-white/2.webp',
        alt: 'Realme Neo 8 in Origin White, angled front view with purple wallpaper',
      },
      {
        src: '/images/products/realme-neo-8/origin-white/3.webp',
        alt: 'Realme Neo 8 in Origin White, rear panel with 120X camera label',
      },
      {
        src: '/images/products/realme-neo-8/origin-white/4.webp',
        alt: 'Realme Neo 8 in Origin White, front edge and rear camera angles',
      },
    ],
    views: 700,
    dateAdded: '2026-11-09',
    price: 55000,
    oldPrice: null,
    /** An approximate unofficial market figure, never a confirmed price — so
     *  no Offer is emitted in the Product JSON-LD (see lib/schema.ts). */
    priceEstimated: true,
    purchaseMode: 'info',
    /** Documented on Quick Look only: not sold on this site. */
    quickLookOnly: true,
    /** Stocked by nobody we can vouch for; the page never claims stock. */
    status: 'available',
    priceStatus: 'estimated',
    /** Declared so the price box prints the unofficial-estimate wording
     *  instead of "not yet sold in Bangladesh" (it IS sold here, unofficially). */
    priceChannel: 'unofficial',
    priceNote:
      'The price is an approximate unofficial market price for the China version as of October 2026 and varies by seller. We found no official Realme Bangladesh launch of the Neo 8.',
    specSheet: {
      basicInfo: {
        model: 'Neo 8',
        brand: 'Realme',
        releaseDate: 'January 2026 (China)',
      },
      display: {
        type: 'AMOLED (Samsung M14 panel), up to 165Hz',
        size: '6.78 inches',
        resolution: '1272 x 2772 (1.5K, 450ppi)',
        refreshRate: '165Hz maximum (120Hz default)',
        protection: '',
      },
      performance: {
        processor: 'Qualcomm Snapdragon 8 Gen 5 (3nm)',
        ram: '12GB LPDDR5X',
        storage: '256GB UFS 4.1',
        os: 'Android 16, realme UI 7.0',
      },
      cameraSystem: {
        rear: '50MP main (f/1.8, OIS) + 50MP periscope telephoto (f/2.8, 3.5x, OIS) + 8MP ultra-wide (f/2.2, 112°)',
        front: '16MP (f/2.4)',
        features: [
          '3.5x optical zoom and up to 120x digital zoom',
          'Optical image stabilisation on the main and telephoto cameras',
          'Rear video up to 4K at 60fps',
        ],
      },
      batteryCharging: {
        capacity: '8,000mAh (silicon-carbon, 7,750mAh rated)',
        charging: '80W wired SuperVOOC, with bypass charging',
      },
      buildDesign: {
        dimensions: '162.0 x 77.07 x 8.3 mm',
        weight: 'about 215g',
        materials: 'Glass front and back, metal frame',
        colors: ['Cyber Purple', 'Mecha Gray', 'Origin White'],
      },
      connectivity: {
        network: '5G (2G/3G/4G/5G), dual nano-SIM',
        bluetooth: 'Bluetooth 6.0',
        ports: ['USB Type-C', 'No 3.5mm headphone jack'],
      },
      sensors: [
        'Ultrasonic in-display fingerprint sensor',
        'Accelerometer, gyroscope, proximity sensor, compass',
        'Colour temperature sensor',
        'Infrared remote control',
      ],
      aiFeatures: [
        'Realme markets AI writing tools on the China software build; they were not verified on a Bangladesh unit',
      ],
      notableLimitations: [
        'Not sold officially in Bangladesh — no Realme Bangladesh warranty on any unit',
        'Ships with China-market software: check Google services on the exact handset',
        'Only the 12GB/256GB configuration is priced here; other China memory sizes are not confirmed in Bangladesh',
        'No memory card slot',
        'No 3.5mm headphone jack',
      ],
    },
  },

  /**
   * Vivo V80 — an OFFICIAL Bangladesh launch (9 November 2026), sold by vivo
   * through its brand shops and authorised retailers. Two configurations only:
   * 8GB/128GB and 8GB/256GB. A plain product's storage selector can only
   * split specSheet.performance.storage (128GB/256GB), which cannot print the
   * "8GB/128GB" label the price box must carry, so the two priced RAM+storage
   * labels live in the same ONE-version structure the Realme C85 Pro uses —
   * no new data shape and no template change.
   * This page is the V80, NOT the Vivo V80 Lite 5G, which vivo Bangladesh also
   * lists as a separate, cheaper handset with a different chip and battery.
   * No warranty term is stored: vivo's Bangladesh V80 page publishes none.
   */
  {
    id: 30,
    title: 'Vivo V80',
    seoName: 'Vivo V80',
    /** Owner-specified title block: price phrase as H1, one-line subtitle. */
    h1: 'Vivo V80 Price in Bangladesh',
    h1Subtitle: 'Official price, specs, colors & variants in BDT',
    category: 'Smartphones',
    topCategory: 'Mobile',
    subCategory: 'Vivo',
    imageAlt: 'Vivo V80 smartphone',
    /** Hero = the default colour's first photo (Rise Orange), the same
     *  convention the other colour-mapped phones use. */
    heroImage: '/images/products/vivo-v80/rise-orange/1.webp',
    gallery: [
      '/images/products/vivo-v80/rise-orange/1.webp',
      '/images/products/vivo-v80/rise-orange/2.webp',
      '/images/products/vivo-v80/rise-orange/3.webp',
      '/images/products/vivo-v80/rise-orange/4.webp',
    ],
    /** Three supplied colour sets, four studio photos each. The supplied file
     *  names are the Bangladesh colour names, so the data matches them
     *  exactly: 1 = front, 2 = rear, 3 = both side edges, 4 = top and bottom
     *  edges. Nothing ties a colour to one storage size, so all three colours
     *  are offered with both configurations. */
    colorImages: [
      {
        color: 'Rise Orange',
        images: [
          '/images/products/vivo-v80/rise-orange/1.webp',
          '/images/products/vivo-v80/rise-orange/2.webp',
          '/images/products/vivo-v80/rise-orange/3.webp',
          '/images/products/vivo-v80/rise-orange/4.webp',
        ],
      },
      {
        color: 'Vision Green',
        images: [
          '/images/products/vivo-v80/vision-green/1.webp',
          '/images/products/vivo-v80/vision-green/2.webp',
          '/images/products/vivo-v80/vision-green/3.webp',
          '/images/products/vivo-v80/vision-green/4.webp',
        ],
      },
      {
        color: 'Prime Gray',
        images: [
          '/images/products/vivo-v80/prime-gray/1.webp',
          '/images/products/vivo-v80/prime-gray/2.webp',
          '/images/products/vivo-v80/prime-gray/3.webp',
          '/images/products/vivo-v80/prime-gray/4.webp',
        ],
      },
    ],
    /** One hand-written alt per image, describing only what that file shows
     *  and naming its colour. No image carries a caption. */
    galleryAlts: [
      { src: '/images/products/vivo-v80/rise-orange/1.webp', alt: 'Vivo V80 in Rise Orange, front view with gold swirl wallpaper' },
      { src: '/images/products/vivo-v80/rise-orange/2.webp', alt: 'Vivo V80 in Rise Orange, rear panel with the large camera module' },
      { src: '/images/products/vivo-v80/rise-orange/3.webp', alt: 'Vivo V80 in Rise Orange, both side edges showing the buttons' },
      { src: '/images/products/vivo-v80/rise-orange/4.webp', alt: 'Vivo V80 in Rise Orange, top and bottom edges with USB-C port' },
      { src: '/images/products/vivo-v80/vision-green/1.webp', alt: 'Vivo V80 in Vision Green, front view with green swirl wallpaper' },
      { src: '/images/products/vivo-v80/vision-green/2.webp', alt: 'Vivo V80 in Vision Green, rear panel with the floating camera module' },
      { src: '/images/products/vivo-v80/vision-green/3.webp', alt: 'Vivo V80 in Vision Green, both side edges showing the buttons' },
      { src: '/images/products/vivo-v80/vision-green/4.webp', alt: 'Vivo V80 in Vision Green, top and bottom edges with USB-C port' },
      { src: '/images/products/vivo-v80/prime-gray/1.webp', alt: 'Vivo V80 in Prime Gray, front view with blue swirl wallpaper' },
      { src: '/images/products/vivo-v80/prime-gray/2.webp', alt: 'Vivo V80 in Prime Gray, rear panel with the floating camera module' },
      { src: '/images/products/vivo-v80/prime-gray/3.webp', alt: 'Vivo V80 in Prime Gray, both side edges showing the buttons' },
      { src: '/images/products/vivo-v80/prime-gray/4.webp', alt: 'Vivo V80 in Prime Gray, bottom edge with USB-C port and speaker' },
    ],
    views: 800,
    dateAdded: '2026-11-14',
    price: 79999,
    oldPrice: null,
    priceEstimated: false,
    /** Official, released product: the normal cart/checkout flow applies. */
    purchaseMode: 'buy',
    status: 'available',
    priceStatus: 'official',
    priceChannel: 'official',
    /** Data only — never rendered (see the price-box rule in memory.md). */
    priceNote:
      'Official launch prices in Bangladesh. Retail prices may vary slightly by seller.',
    /** vivo Bangladesh's own V80 page prints "BDT. 79,999+ VAT" and
     *  "BDT. 89,999+ VAT" for the two configurations. */
    priceVatNote: 'excluded',
    priceCheckedAt: '2026-11-14',
    /** No stock claim is made on the page, so the Offer carries a price but no
     *  availability value. */
    omitSchemaAvailability: true,
    /**
     * Verified on vivo Bangladesh's own V80 product page and its footnotes,
     * GSMArena's V80 specification page and launch coverage, 91mobiles' V80
     * specification sheet and UL Solutions' benchmark listing, each value
     * appearing on at least two of them. NFC, Wi-Fi and Bluetooth versions,
     * glass protection, charger contents and the warranty term are NOT
     * published for the Bangladesh unit, so those fields stay empty rather
     * than guessed.
     */
    specSheet: {
      basicInfo: {
        model: 'V80',
        brand: 'Vivo',
        releaseDate: 'November 2026 (Bangladesh)',
      },
      display: {
        type: 'AMOLED, 1.07 billion colours',
        size: '6.59 inches',
        resolution: '1260 x 2750 pixels (1.5K, about 459 ppi)',
        refreshRate: '144Hz maximum',
        protection: '',
      },
      performance: {
        processor: 'Qualcomm Snapdragon 7 Gen 4 (4nm)',
        ram: '8GB, plus up to 16GB extended RAM (software-based, borrowed from storage)',
        storage: '128GB (UFS 3.1) / 256GB (UFS 4.1)',
        os: 'Android 17, OriginOS 7',
      },
      cameraSystem: {
        rear: '50MP main (Sony LYTIA 700V, 1/1.56", OIS) + 50MP ZEISS super telephoto (Sony IMX882, OIS, 3x optical zoom) + 8MP ultra-wide',
        front: '50MP wide-angle (92°, autofocus)',
        features: [
          'Rear and front cameras both record 4K video at 60fps',
          'Optical image stabilisation on the main and the telephoto camera',
          '3x optical zoom, up to 100x digital zoom',
          'ZEISS 85mm and 100mm portrait modes, plus vivo’s AI Creative Camera tools',
        ],
      },
      batteryCharging: {
        capacity: '7,200mAh typical (7,015mAh rated)',
        charging: '90W wired FlashCharge, with bypass charging',
      },
      buildDesign: {
        dimensions: '157.5 x 74.3 x 7.69 mm',
        weight: 'about 203g',
        materials: 'Glass front and back (vivo’s “cold-carved glass”), metal frame',
        colors: ['Rise Orange', 'Vision Green', 'Prime Gray'],
      },
      connectivity: {
        network: '5G (2G/3G/4G/5G), dual SIM with built-in eSIM support',
        bluetooth: '',
        ports: [
          'USB Type-C',
          'No memory card slot',
          'No 3.5mm headphone jack (digital USB-C or Bluetooth earphones only)',
        ],
      },
      sensors: [
        '3D ultrasonic in-display fingerprint scanner, which vivo says unlocks with wet or oily hands',
      ],
      /** Every item below is named on vivo Bangladesh’s V80 page. */
      aiFeatures: [
        'AI Creative Camera lighting styles (Top Lighting, Fireworks, Sunlight, Glow)',
        'AI Best Face for group portraits, plus AI Erase, AI Magic Move and AI Image Expander',
        'Capture to Note and AI Recorder for turning photos and recordings into editable text',
        'Security Shield for blocking scams across calls, apps and networks',
      ],
      notableLimitations: [
        'Only 8GB of physical RAM — vivo’s 24GB figure is 8GB plus 16GB of extended RAM taken from storage',
        'vivo Bangladesh lists just two configurations, 8GB/128GB and 8GB/256GB',
        'No memory card slot, so storage is fixed at purchase',
        'No 3.5mm headphone jack',
        '203g and 7.69mm thick, with glass on both sides',
      ],
    },
    /**
     * ONE version, the official Bangladesh channel, carrying both priced
     * RAM+storage labels — the price box therefore prints "8GB/128GB" / 
     * "8GB/256GB" and follows the selection, exactly like the C85 Pro page.
     */
    versions: [
      {
        id: 'official',
        label: 'Official (Bangladesh)',
        shortLabel: 'Official',
        priceChannel: 'official',
        colorImages: [
          {
            color: 'Rise Orange',
            images: [
              '/images/products/vivo-v80/rise-orange/1.webp',
              '/images/products/vivo-v80/rise-orange/2.webp',
              '/images/products/vivo-v80/rise-orange/3.webp',
              '/images/products/vivo-v80/rise-orange/4.webp',
            ],
          },
          {
            color: 'Vision Green',
            images: [
              '/images/products/vivo-v80/vision-green/1.webp',
              '/images/products/vivo-v80/vision-green/2.webp',
              '/images/products/vivo-v80/vision-green/3.webp',
              '/images/products/vivo-v80/vision-green/4.webp',
            ],
          },
          {
            color: 'Prime Gray',
            images: [
              '/images/products/vivo-v80/prime-gray/1.webp',
              '/images/products/vivo-v80/prime-gray/2.webp',
              '/images/products/vivo-v80/prime-gray/3.webp',
              '/images/products/vivo-v80/prime-gray/4.webp',
            ],
          },
        ],
        variants: [
          { label: '8GB/128GB', price: 79999 },
          { label: '8GB/256GB', price: 89999 },
        ],
      },
    ],
    defaultVersion: 'official',
  },

  /**
   * Audi Q7 — the FIRST car Quick Look page. The supplied photos show the
   * second-generation Q7 (model code 4M) in PRE-FACELIFT form: horizontal
   * grille bars, the "double arrow" LED signature and, inside, the
   * free-standing 8.3-inch screen with a rotary MMI controller. The 2020
   * facelift has vertical grille slats and two touchscreens, so it is a
   * different car and is not covered by this page.
   *
   * NOT SOLD BY US: purchaseMode 'notify' renders Notify Me as the only
   * action, and the price is an ESTIMATED used-market figure — not a
   * quotation from any seller. priceRange is the verified asking range; the
   * base `price` is the mid-market figure the page displays and marks up.
   */
  {
    id: 31,
    title: 'Audi Q7',
    seoName: 'Audi Q7',
    h1: 'Audi Q7 Price in Bangladesh',
    h1Subtitle: 'Estimated price, specs and variants in BDT',
    category: 'Cars',
    topCategory: 'Cars',
    subCategory: 'SUV',
    imageAlt: 'Audi Q7 SUV',
    altOverride:
      'AI-generated illustration, not a photograph: white Audi Q7 SUV, front three-quarter view',
    /** Seven supplied photos, in filename order; the first is the main image. */
    heroImage: '/images/products/audi-q7/1.webp',
    gallery: [
      '/images/products/audi-q7/1.webp',
      '/images/products/audi-q7/2.webp',
      '/images/products/audi-q7/3.webp',
      '/images/products/audi-q7/4.webp',
      '/images/products/audi-q7/5.webp',
      '/images/products/audi-q7/6.webp',
      '/images/products/audi-q7/7.webp',
    ],
    /** One unique, visible-only description per supplied file. Every alt says
     *  "AI-generated illustration, not a photograph" — the same three-way
     *  disclosure the HONOR Robot Phone page uses (alt text, the visible
     *  galleryNote below, and copy that never claims a hands-on photo). */
    galleryAlts: [
      {
        src: '/images/products/audi-q7/1.webp',
        alt: 'AI-generated illustration, not a photograph: white Audi Q7 SUV, front three-quarter view on a tree-lined road',
      },
      {
        src: '/images/products/audi-q7/2.webp',
        alt: 'AI-generated illustration, not a photograph: white Audi Q7 SUV, front three-quarter view from the other side',
      },
      {
        src: '/images/products/audi-q7/3.webp',
        alt: 'AI-generated illustration, not a photograph: white Audi Q7 SUV, rear three-quarter view with Q7 badge',
      },
      {
        src: '/images/products/audi-q7/4.webp',
        alt: 'AI-generated illustration, not a photograph: white Audi Q7 SUV, rear three-quarter view from the left side',
      },
      {
        src: '/images/products/audi-q7/5.webp',
        alt: 'AI-generated illustration, not a photograph: Audi Q7 black leather dashboard and front seats, interior view',
      },
      {
        src: '/images/products/audi-q7/6.webp',
        alt: 'AI-generated illustration, not a photograph: Audi Q7 front cabin, steering wheel and centre console, interior view',
      },
      {
        src: '/images/products/audi-q7/7.webp',
        alt: 'AI-generated illustration, not a photograph: Audi Q7 black leather rear bench and door panel, interior view',
      },
    ],
    /** Visible line under the gallery — the HONOR Robot Phone pattern. */
    galleryNote:
      'Images are AI-generated illustrations of the pre-facelift Audi Q7, not photographs of a specific car. Trim, colour and condition of the car you buy will differ.',
    views: 300,
    dateAdded: '2026-11-27',
    price: 9200000,
    priceStatus: 'estimated',
    oldPrice: null,
    priceEstimated: true,
    /** Verified used-market asking range, 27 November 2026. */
    priceRange: { low: 8500000, high: 9900000 },
    priceEstimateLine:
      '(Estimated price — varies by year, grade and condition)',
    /** Cars are not sold directly: Notify Me is the only action. */
    purchaseMode: 'notify',
    status: 'available',
    priceCheckedAt: '2026-11-27',
    priceNote:
      'Estimated from used-car asking prices in Dhaka checked on 27 November 2026: about ৳85 lakh to ৳99 lakh for 2016–2018 cars, with clean 2017–2018 40 TFSI examples at ৳92–95 lakh. Asking prices, not transaction prices; they vary by year, mileage, grade and condition.',
    /** Car block — drives car labels/sections in the shared detail template. */
    carSpecs: {
      generation: 'Second generation (4M), pre-facelift, 2015–2019',
      bodyType: 'SUV',
      engine:
        '2.0 TFSI inline-4 (252 hp) — also offered: 3.0 TFSI V6 (333 hp) and 3.0 TDI V6 (272 hp)',
      power: '252 hp (2.0 TFSI); 333 hp (3.0 TFSI); 272 hp (3.0 TDI)',
      torque: '370 Nm (2.0 TFSI); 440 Nm (3.0 TFSI); 600 Nm (3.0 TDI)',
      fuel: 'Petrol (2.0 TFSI, 3.0 TFSI) or diesel (3.0 TDI)',
      transmission: '8-speed tiptronic automatic',
      drivetrain: 'quattro permanent all-wheel drive (40:60 default split)',
      seats: '5 standard; optional third row makes 7',
      dimensions: '5,052 x 1,968 x 1,741 mm (L x W x H)',
      wheelbase: '2,994 mm',
      /** Kerb weight was not consistent across the sources used, so it is
       *  omitted rather than guessed. */
      weight: '',
      groundClearance:
        '210 mm on steel suspension; up to 245 mm with air suspension',
      bootSpace:
        '890 L behind the second row, 2,075 L folded (5-seat); 7-seat: 295–1,955 L',
      fuelTank: '75 L (2.0 TFSI and 3.0 TDI); 85 L (3.0 TFSI)',
      fuelEconomy:
        '7.3 L/100 km (2.0 TFSI); 7.7 L/100 km (3.0 TFSI, 5 seats); 5.7 L/100 km (3.0 TDI, 5 seats)',
      acceleration:
        '7.1 s (2.0 TFSI); 6.1 s (3.0 TFSI, 5 seats); 6.3 s (3.0 TDI)',
      topSpeed:
        '233 km/h (2.0 TFSI); 250 km/h limited (3.0 TFSI); 234 km/h (3.0 TDI)',
      safety: [
        'Euro NCAP 5-star rating from the 2015 test of the 4M Q7',
        'Audi pre sense city with autonomous emergency braking',
        'Front, front-side and full-length curtain airbags; rear side airbags optional',
        'ISOFIX child-seat anchors',
        'Electronic stabilisation control (ESC)',
      ],
      features: [
        'MMI navigation plus with an 8.3-inch electrically retractable screen',
        '12.3-inch Audi Virtual Cockpit (standard or optional by market and trim)',
        'Apple CarPlay and Android Auto through the Audi smartphone interface (verify on the individual car)',
        'Optional adaptive air suspension with adjustable ride height',
        'Optional third row and a 35:30:35 split second row',
        '890 L boot behind the second row in the five-seat layout',
      ],
      limitations: [
        'The 4M is a heavy SUV: about two tonnes before passengers and luggage',
        'Pre-facelift MMI uses a rotary controller and an 8.3-inch screen, not the 2020 facelift dual touchscreens',
        'Air suspension and electrical repairs can be expensive; a pre-purchase inspection is essential',
        'No reconditioned-import route: the 4M is older than the five-year age limit',
        'No current official new price for this generation in Bangladesh',
      ],
    },
    /**
     * Engine variants. Only the 2.0 TFSI has verified Bangladesh asking prices
     * (all the pre-facelift Q7s in the listings checked were 40 TFSI cars), so
     * the two 3.0 variants explicitly carry `price: null` rather than a guess.
     */
    carVariants: [
      {
        id: '40-tfsi',
        label: '40 TFSI',
        summary: '2.0 TFSI 252 hp, 8-speed tiptronic, quattro; the model in the Bangladesh listings',
        price: 9200000,
        specs: {
          engine: '2.0 TFSI inline-4 (252 hp)',
          power: '252 hp',
          torque: '370 Nm',
          fuel: 'Petrol (2.0 TFSI)',
          acceleration: '7.1 s',
          topSpeed: '233 km/h',
          fuelEconomy: '7.3 L/100 km',
          fuelTank: '75 L',
        },
      },
      {
        id: '30-tfsi',
        label: '3.0 TFSI V6',
        summary: '3.0 TFSI V6 333 hp, 8-speed tiptronic, quattro',
        price: null,
        specs: {
          engine: '3.0 TFSI V6 (333 hp)',
          power: '333 hp',
          torque: '440 Nm',
          fuel: 'Petrol (3.0 TFSI)',
          acceleration: '6.1 s (5 seats)',
          topSpeed: '250 km/h limited',
          fuelEconomy: '7.7 L/100 km (5 seats)',
          fuelTank: '85 L',
        },
      },
      {
        id: '30-tdi',
        label: '3.0 TDI V6',
        summary: '3.0 TDI V6 272 hp, 8-speed tiptronic, quattro',
        price: null,
        specs: {
          engine: '3.0 TDI V6 (272 hp)',
          power: '272 hp',
          torque: '600 Nm',
          fuel: 'Diesel (3.0 TDI)',
          acceleration: '6.3 s',
          topSpeed: '234 km/h',
          fuelEconomy: '5.7 L/100 km (5 seats)',
          fuelTank: '75 L',
        },
      },
    ],
    /** Phone/PC spec fields are left empty so the car block is the only sheet. */
    specSheet: {
      basicInfo: {
        model: 'Q7 (4M, pre-facelift)',
        brand: 'Audi',
        releaseDate: '2015–2019',
      },
      display: {
        type: '',
        size: '',
        resolution: '',
        refreshRate: '',
        protection: '',
      },
      performance: {
        processor: '',
        ram: '',
        storage: '',
        os: '',
      },
      cameraSystem: {
        rear: '',
        front: '',
        features: [],
      },
      batteryCharging: {
        capacity: '',
        charging: '',
      },
      buildDesign: {
        dimensions: '',
        weight: '',
        materials: '',
        colors: [],
      },
      connectivity: {
        network: '',
        bluetooth: '',
        ports: [],
      },
      sensors: [],
      aiFeatures: [],
      notableLimitations: [],
    },
  },

  {
    id: 44,
    title: 'JBL Tune 520BT Wireless On-Ear Headphones',
    seoName: 'JBL Tune 520BT',
    h1: 'JBL Tune 520BT Price in Bangladesh',
    h1Subtitle: 'Official price, specs, colors and buying notes in BDT',
    /** Placed exactly like the existing Sony headphone page: the Sound
     *  sub-category of Gadget Accessories. No new category was added. */
    category: 'Accessories',
    topCategory: 'Gadget Accessories',
    subCategory: 'Sound',
    imageAlt: 'JBL Tune 520BT wireless on-ear headphones',
    /** Owner-supplied folder: five numbered files (default gallery) plus one
     *  file per colour (black / purple / white). Converted unedited with the
     *  shared sharp pipeline into public/images/products/jbl-tune-520bt/. */
    heroImage: '/images/products/jbl-tune-520bt/1.webp',
    gallery: [
      '/images/products/jbl-tune-520bt/1.webp',
      '/images/products/jbl-tune-520bt/2.webp',
      '/images/products/jbl-tune-520bt/3.webp',
      '/images/products/jbl-tune-520bt/4.webp',
      '/images/products/jbl-tune-520bt/5.webp',
    ],
    /** The page opens on the numbered gallery; the colours are swatches that
     *  swap in their own single image, and clicking the active colour (or
     *  Default) returns to the numbered set. Opt-in field — no other product
     *  is affected. */
    defaultGalleryFirst: true,
    colorImages: [
      {
        color: 'Black',
        images: ['/images/products/jbl-tune-520bt/black/1.webp'],
      },
      {
        color: 'Purple',
        images: ['/images/products/jbl-tune-520bt/purple/1.webp'],
      },
      {
        color: 'White',
        images: ['/images/products/jbl-tune-520bt/white/1.webp'],
      },
    ],
    galleryAlts: [
      {
        src: '/images/products/jbl-tune-520bt/1.webp',
        alt: 'Blue JBL Tune 520BT headphones with blue water splashes',
      },
      {
        src: '/images/products/jbl-tune-520bt/2.webp',
        alt: 'Person wearing white JBL Tune 520BT headphones at a cafe table',
      },
      {
        src: '/images/products/jbl-tune-520bt/3.webp',
        alt: 'Person wearing purple JBL Tune 520BT headphones by a sports pitch',
      },
      {
        src: '/images/products/jbl-tune-520bt/4.webp',
        alt: 'Person wearing blue JBL Tune 520BT headphones at a station',
      },
      {
        src: '/images/products/jbl-tune-520bt/5.webp',
        alt: 'Person wearing black JBL Tune 520BT headphones holding an iced coffee',
      },
      {
        src: '/images/products/jbl-tune-520bt/black/1.webp',
        alt: 'Black JBL Tune 520BT headphones, side view',
      },
      {
        src: '/images/products/jbl-tune-520bt/purple/1.webp',
        alt: 'Purple JBL Tune 520BT headphones, side view',
      },
      {
        src: '/images/products/jbl-tune-520bt/white/1.webp',
        alt: 'White JBL Tune 520BT headphones, side view',
      },
    ],
    views: 900,
    dateAdded: '2026-12-12',
    price: 4500,
    priceStatus: 'official',
    priceChannel: 'official',
    priceWarranty: 'six-month warranty',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceCheckedAt: '2026-12-12',
    /** No retailer we opened confirms current stock, and this site holds none:
     *  the offer carries no availability value. */
    omitSchemaAvailability: true,
    priceNote:
      'Official-warranty listings checked on 12 December 2026: ৳4,500 (regular ৳4,880) with a six-month warranty, ৳4,299, ৳4,300 and ৳4,199 (regular ৳4,700). Marketplace sellers list from ৳3,640 to ৳3,990 with shorter replacement terms, and one shop lists ৳4,890. None of the listings marks the price as +VAT.',
    specSheet: {
      basicInfo: {
        model: 'Tune 520BT',
        brand: 'JBL',
        releaseDate: 'Mar 2023',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'N/A',
      },
      performance: {
        processor: 'None published by JBL',
        ram: 'N/A',
        storage: 'N/A',
        os: 'JBL Headphones app (iOS/Android)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: '450mAh lithium-ion; up to 57 hours of music playback',
        charging: 'USB-C; about 2 hours to full, and 5 minutes gives about 3 hours',
      },
      buildDesign: {
        dimensions: 'On-ear and foldable; JBL publishes no overall dimensions',
        weight: '157g',
        materials: 'Plastic frame, padded headband, soft ear cushions',
        colors: ['Black', 'Blue', 'Purple', 'White'],
      },
      connectivity: {
        network: 'N/A (Bluetooth only, no Wi-Fi)',
        bluetooth: '5.3 — SBC and AAC codecs, multipoint for 2 devices, Google Fast Pair',
        ports: ['USB-C (charging only)', 'No 3.5mm jack, so no wired listening'],
      },
      sensors: [],
      aiFeatures: [],
      notableLimitations: [
        'No active noise cancelling',
        'No 3.5mm jack, so it cannot be used wired or with a flat battery',
        'SBC and AAC codecs only — no aptX and no LDAC',
        'No carry case in the box',
        'No IP rating for water or dust',
      ],
    },
  },

  {
    id: 45,
    title: 'Apple AirPods Pro 2 (USB-C)',
    seoName: 'AirPods Pro 2',
    h1: 'AirPods Pro 2 Price in Bangladesh',
    h1Subtitle: 'Official price, specs and buying notes in BDT',
    /** Same audio branch as the AirPods Pro 3 page: Earbuds > AirPods. */
    category: 'Audio',
    topCategory: 'Earbuds',
    subCategory: 'AirPods',
    imageAlt: 'Apple AirPods Pro 2 earbuds with their USB-C charging case',
    /** Owner folder “quick look image/headphone/Apple AirPods Pro 2 (USB-C)”.
     *  Numbered files 1-4 only: 5.png is held back at the owner's request
     *  because it carries another company's logo (see the page report). */
    heroImage: '/images/products/apple-airpods-pro-2-usb-c/1.webp',
    gallery: [
      '/images/products/apple-airpods-pro-2-usb-c/1.webp',
      '/images/products/apple-airpods-pro-2-usb-c/2.webp',
      '/images/products/apple-airpods-pro-2-usb-c/3.webp',
      '/images/products/apple-airpods-pro-2-usb-c/4.webp',
    ],
    galleryAlts: [
      {
        src: '/images/products/apple-airpods-pro-2-usb-c/1.webp',
        alt: 'White Apple AirPods Pro 2 earbuds with an open charging case',
      },
      {
        src: '/images/products/apple-airpods-pro-2-usb-c/2.webp',
        alt: 'Open white AirPods Pro 2 case and earbuds in front of their box',
      },
      {
        src: '/images/products/apple-airpods-pro-2-usb-c/3.webp',
        alt: 'Pair of white Apple AirPods Pro 2 earbuds marked left and right',
      },
      {
        src: '/images/products/apple-airpods-pro-2-usb-c/4.webp',
        alt: 'Person wearing a white Apple AirPods Pro 2 earbud at a party',
      },
    ],
    views: 4100,
    dateAdded: '2026-12-12',
    price: 26499,
    priceStatus: 'official',
    priceChannel: 'official',
    priceWarranty: 'one-year Apple Bangladesh warranty',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceCheckedAt: '2026-12-12',
    /** No retailer we opened confirms the USB-C unit in stock on 12 December
     *  2026, and this site holds none: the offer carries no availability. */
    omitSchemaAvailability: true,
    priceNote:
      'Checked on 12 December 2026. The official Apple reseller listing with the one-year Apple Bangladesh warranty is ৳26,499. Listings without that warranty run from ৳20,499 to ৳22,999 (one advertises a seven-day term), and the Lightning-cased version is a different product at a higher price. No listing marks the figure as +VAT.',
    specSheet: {
      basicInfo: {
        model: 'AirPods Pro 2 (USB-C)',
        brand: 'Apple',
        releaseDate: 'Sep 2023',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'IP54 on the earbuds and the case',
      },
      performance: {
        processor: 'Apple H2 chip, with the Apple U1 inside the case',
        ram: 'N/A',
        storage: 'N/A',
        os: 'iPhone, iPad and Mac; iOS 18 for Adaptive Audio, iOS 26 for Live Translation',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity:
          'Up to 6 hours on one charge (5.5 with Spatial Audio) and up to 30 hours with the case',
        charging:
          'USB-C, MagSafe, Qi and Apple Watch chargers; 5 minutes in the case gives about an hour',
      },
      buildDesign: {
        dimensions:
          'In-ear with silicone tips in XS, S, M and L; earbud 30.9 x 21.8 x 24.0mm, case 45.2 x 60.6 x 21.7mm',
        weight: '5.3g per earbud, 50.8g case',
        materials: 'Glossy white plastic, IP54 dust, sweat and water resistance',
        colors: ['White'],
      },
      connectivity: {
        network: 'N/A (Bluetooth only)',
        bluetooth:
          '5.3 — SBC and AAC; lossless only with Apple Vision Pro, and no aptX or LDAC',
        ports: ['USB-C charging case', 'Case speaker and lanyard loop'],
      },
      sensors: [
        'Skin-detect sensor',
        'Motion accelerometer',
        'Speech accelerometer',
        'Dual beamforming microphones',
        'Inward-facing microphone',
        'Touch control on the stem',
      ],
      aiFeatures: [
        'Adaptive Audio',
        'Conversation Awareness',
        'Personalised Volume',
        'Loud Sound Reduction',
        'Voice Isolation',
        'Live Translation (iOS 26)',
      ],
      notableLimitations: [
        'No lossless audio from an iPhone, iPad or Mac — only from Apple Vision Pro',
        'Hearing Test, Hearing Aid and Hearing Protection are not listed for Bangladesh',
        'SBC and AAC only, with no aptX or LDAC',
        'No wired listening, even with a cable in the case',
        'Spatial Audio with head tracking cuts the 6-hour figure to 5.5 hours',
      ],
    },
  },

  {
    id: 46,
    title: 'CMF Buds Pro 2',
    seoName: 'CMF Buds Pro 2',
    h1: 'CMF Buds Pro 2 Price in Bangladesh',
    h1Subtitle: 'Official price, specs, colors and buying notes in BDT',
    /** Earbuds > Bluetooth Earbuds, the branch the Anker R50i page uses. */
    category: 'Audio',
    topCategory: 'Earbuds',
    subCategory: 'Bluetooth Earbuds',
    imageAlt: 'CMF Buds Pro 2 earbuds and charging case',
    /** Owner folder “quick look image/headphone/CMF Buds Pro 2”: four
     *  numbered lifestyle/group files plus one file per colour. Converted
     *  unedited with the shared sharp pipeline. */
    heroImage: '/images/products/cmf-buds-pro-2/1.webp',
    gallery: [
      '/images/products/cmf-buds-pro-2/1.webp',
      '/images/products/cmf-buds-pro-2/2.webp',
      '/images/products/cmf-buds-pro-2/3.webp',
      '/images/products/cmf-buds-pro-2/4.webp',
    ],
    /** Opens on the numbered gallery; a colour swaps in its own case image
     *  and the Default chip (or the active colour again) returns. */
    defaultGalleryFirst: true,
    colorImages: [
      {
        color: 'Blue',
        images: ['/images/products/cmf-buds-pro-2/blue/1.webp'],
      },
      {
        color: 'Dark Grey',
        images: ['/images/products/cmf-buds-pro-2/dark-grey/1.webp'],
      },
      {
        color: 'Light Grey',
        images: ['/images/products/cmf-buds-pro-2/light-grey/1.webp'],
      },
      {
        color: 'Orange',
        images: ['/images/products/cmf-buds-pro-2/orange/1.webp'],
      },
    ],
    galleryAlts: [
      {
        src: '/images/products/cmf-buds-pro-2/1.webp',
        alt: 'Four CMF Buds Pro 2 cases in blue, orange, grey and black',
      },
      {
        src: '/images/products/cmf-buds-pro-2/2.webp',
        alt: 'Person holding an orange CMF Buds Pro 2 case with a bud in ear',
      },
      {
        src: '/images/products/cmf-buds-pro-2/3.webp',
        alt: 'Person wearing a dark CMF Buds Pro 2 earbud in red light',
      },
      {
        src: '/images/products/cmf-buds-pro-2/4.webp',
        alt: 'Person touching a black CMF Buds Pro 2 earbud worn in the ear',
      },
      {
        src: '/images/products/cmf-buds-pro-2/blue/1.webp',
        alt: 'Open blue CMF Buds Pro 2 case holding two blue earbuds',
      },
      {
        src: '/images/products/cmf-buds-pro-2/dark-grey/1.webp',
        alt: 'Open dark grey CMF Buds Pro 2 case holding two dark grey earbuds',
      },
      {
        src: '/images/products/cmf-buds-pro-2/light-grey/1.webp',
        alt: 'Open light grey CMF Buds Pro 2 case holding two light grey earbuds',
      },
      {
        src: '/images/products/cmf-buds-pro-2/orange/1.webp',
        alt: 'Open orange CMF Buds Pro 2 case holding two orange earbuds',
      },
    ],
    views: 1800,
    dateAdded: '2026-12-12',
    price: 4950,
    priceStatus: 'official',
    priceChannel: 'official',
    priceWarranty: 'six-month warranty',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceCheckedAt: '2026-12-12',
    /** One shop shows no stock and none of the others confirm a unit on the
     *  shelf, so the offer carries no availability value. */
    omitSchemaAvailability: true,
    priceNote:
      'Checked on 12 December 2026. Six-month-warranty listings run ৳4,900 to ৳4,950, a third shop lists ৳5,350 with the official Nothing warranty, and marketplace listings ask ৳6,599 and above. None of the listings marks the figure as +VAT.',
    specSheet: {
      basicInfo: {
        model: 'CMF Buds Pro 2',
        brand: 'CMF by Nothing',
        releaseDate: 'Jul 2024',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'IP55 on the earbuds only; the case is not rated',
      },
      performance: {
        processor: 'None published by CMF',
        ram: 'N/A',
        storage: 'N/A',
        os: 'Nothing X app (iOS and Android)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity:
          '60mAh per earbud, 460mAh case; up to 11 hours per charge and 43 hours with the case (ANC off), 6.5 and 26 hours with ANC on',
        charging:
          'USB-C only, no wireless charging; 70 minutes to full, and 10 minutes gives about 3 hours',
      },
      buildDesign: {
        dimensions:
          'In-ear; earbud 33.1 x 20.2 x 23.8mm, case 53.4 x 53.4 x 23mm with a Smart Dial',
        weight: '4.9g per earbud, 46g case',
        materials: 'Plastic, IP55 on the earbuds',
        colors: ['Dark Grey', 'Light Grey', 'Orange', 'Blue'],
      },
      connectivity: {
        network: 'N/A (Bluetooth only)',
        bluetooth: '5.3 — SBC, AAC and LDAC; dual connection and Google Fast Pair',
        ports: ['USB-C (charging only)'],
      },
      sensors: ['Six microphones, three per earbud', 'In-ear detection'],
      aiFeatures: ['Adaptive ANC', 'Clear Voice Technology 2.0', 'Ultra Bass Technology 2.0'],
      notableLimitations: [
        'The charging case has no water or dust rating',
        'No wireless charging',
        'No USB-C cable in the box since 15 May 2025',
        'The Smart Dial is switched off until it is set up in the app',
        '50 dB is CMF’s laboratory maximum, not a measured figure',
      ],
    },
  },

  {
    id: 47,
    title: 'Logitech H111 Stereo Headset',
    seoName: 'Logitech H111',
    h1: 'Logitech H111 Price in Bangladesh',
    h1Subtitle: 'Official price, specs and buying notes in BDT',
    /** A wired headset, not an earbud: Gadget Accessories > Sound, exactly
     *  where the Sony and JBL headphone pages sit. */
    category: 'Accessories',
    topCategory: 'Gadget Accessories',
    subCategory: 'Sound',
    imageAlt: 'Logitech H111 stereo headset with boom microphone',
    /** Owner folder “quick look image/headphone/Logitech H111”: four numbered
     *  files, no colour files, so no swatches are rendered. */
    heroImage: '/images/products/logitech-h111/1.webp',
    gallery: [
      '/images/products/logitech-h111/1.webp',
      '/images/products/logitech-h111/2.webp',
      '/images/products/logitech-h111/3.webp',
      '/images/products/logitech-h111/4.webp',
    ],
    galleryAlts: [
      {
        src: '/images/products/logitech-h111/1.webp',
        alt: 'Black Logitech H111 headset with a boom microphone and foam earcup',
      },
      {
        src: '/images/products/logitech-h111/2.webp',
        alt: 'Logitech H111 retail box showing the headset and 3.5mm plug',
      },
      {
        src: '/images/products/logitech-h111/3.webp',
        alt: 'Grey Logitech H111 headset resting on a laptop keyboard',
      },
      {
        src: '/images/products/logitech-h111/4.webp',
        alt: 'Person wearing a black Logitech H111 headset in an office',
      },
    ],
    views: 2400,
    dateAdded: '2026-12-12',
    price: 1000,
    priceStatus: 'official',
    priceChannel: 'official',
    priceWarranty: 'two-year warranty',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceCheckedAt: '2026-12-12',
    /** This site holds no stock: the offer carries no availability value. */
    omitSchemaAvailability: true,
    priceNote:
      'Checked on 12 December 2026. Two large retailers list ৳1,000 with a two-year warranty, a third lists ৳964, and one lists a ৳849 promotional price against a ৳1,150 regular price. None of the listings marks the figure as +VAT.',
    specSheet: {
      basicInfo: {
        model: 'H111',
        brand: 'Logitech',
        releaseDate: 'Not published by Logitech',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'None — no water or dust rating',
      },
      performance: {
        processor: 'None',
        ram: 'N/A',
        storage: 'N/A',
        os: 'Windows, macOS, ChromeOS, Linux, iOS and Android via 3.5mm',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity: 'None — wired headset with no battery',
        charging: 'None',
      },
      buildDesign: {
        dimensions:
          'On-ear with an adjustable headband; Logitech publishes two different size figures',
        weight: '73.2g',
        materials: 'Plastic frame, foam ear cushions, no headband padding',
        colors: ['Black'],
      },
      connectivity: {
        network: 'N/A (wired only, no Bluetooth)',
        bluetooth: 'None — single 3.5mm 4-pole plug',
        ports: [
          '3.5mm combined headphone and microphone plug',
          'No USB',
          'No in-line volume wheel or mute button',
        ],
      },
      sensors: [],
      aiFeatures: [],
      notableLimitations: [
        'No in-line volume wheel and no mute button',
        'No Y-splitter in the box, so a PC with separate jacks needs an adapter',
        'Logitech publishes no driver size for this model',
        'No active noise cancelling — the noise-cancelling claim covers the microphone',
        'Cable length is listed as both 1.8m and 2.35m in Logitech’s own material',
      ],
    },
  },

  {
    id: 48,
    title: 'Redmi Buds 6 Play',
    seoName: 'Redmi Buds 6 Play',
    h1: 'Redmi Buds 6 Play Price in Bangladesh',
    h1Subtitle: 'Official price, specs, colors and buying notes in BDT',
    /** Earbuds > Bluetooth Earbuds, the branch the Anker R50i page uses. */
    category: 'Audio',
    topCategory: 'Earbuds',
    subCategory: 'Bluetooth Earbuds',
    imageAlt: 'Redmi Buds 6 Play true-wireless earbuds and charging case',
    /** Owner folder “quick look image/headphone/Redmi Buds 6 Play”: three
     *  numbered files plus one black and one white file. Converted unedited
     *  with the shared sharp pipeline. */
    heroImage: '/images/products/redmi-buds-6-play/1.webp',
    gallery: [
      '/images/products/redmi-buds-6-play/1.webp',
      '/images/products/redmi-buds-6-play/2.webp',
      '/images/products/redmi-buds-6-play/3.webp',
    ],
    /** Opens on the numbered gallery, with Black and White as swatches. */
    defaultGalleryFirst: true,
    colorImages: [
      {
        color: 'Black',
        images: ['/images/products/redmi-buds-6-play/black/1.webp'],
      },
      {
        color: 'White',
        images: ['/images/products/redmi-buds-6-play/white/1.webp'],
      },
    ],
    galleryAlts: [
      {
        src: '/images/products/redmi-buds-6-play/1.webp',
        alt: 'Black and white Redmi Buds 6 Play cases with earbuds',
      },
      {
        src: '/images/products/redmi-buds-6-play/2.webp',
        alt: 'Person wearing a white Redmi Buds 6 Play earbud, eyes closed',
      },
      {
        src: '/images/products/redmi-buds-6-play/3.webp',
        alt: 'Person outdoors wearing a white Redmi Buds 6 Play earbud',
      },
      {
        src: '/images/products/redmi-buds-6-play/black/1.webp',
        alt: 'Black Redmi Buds 6 Play earbuds above their closed black case',
      },
      {
        src: '/images/products/redmi-buds-6-play/white/1.webp',
        alt: 'White Redmi Buds 6 Play earbuds above their closed white case',
      },
    ],
    views: 2100,
    dateAdded: '2026-12-12',
    price: 1499,
    priceStatus: 'official',
    priceChannel: 'official',
    priceWarranty: 'one-year warranty',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceCheckedAt: '2026-12-12',
    /** No retailer we opened confirms a unit on the shelf, and this site
     *  holds none: the offer carries no availability value. */
    omitSchemaAvailability: true,
    priceNote:
      'Checked on 12 December 2026. Xiaomi Bangladesh lists ৳1,499; two large retailers list ৳1,340 (one with a one-year term, one with three months), and a fourth asks ৳1,590. None of the listings marks the figure as +VAT.',
    specSheet: {
      basicInfo: {
        model: 'M2420E1',
        brand: 'Xiaomi (Redmi)',
        releaseDate: 'Sep 2024',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'IPX4 on the earbuds only; the case is not rated',
      },
      performance: {
        processor: 'None published by Xiaomi',
        ram: 'N/A',
        storage: 'N/A',
        os: 'Xiaomi Earbuds app (Android 6.0 and iOS 14 or later)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity:
          '57mAh per earbud, 600mAh case; up to 7.5 hours per charge and 36 hours in total',
        charging:
          'USB-C; about 60 minutes for the earbuds, and 10 minutes gives up to 3 hours',
      },
      buildDesign: {
        dimensions: 'Bean-shaped in-ear; earbud 20.6 x 14.5 x 22mm, case 53.9 x 53.9 x 27.4mm',
        weight: '3.6g per earbud, 32.8g case',
        materials: 'Plastic, IPX4 on the earbuds',
        colors: ['Black', 'White', 'Blue', 'Pink'],
      },
      connectivity: {
        network: 'N/A (Bluetooth only)',
        bluetooth: '5.4 — SBC only; AAC is not supported on this model',
        ports: ['USB-C (charging only)'],
      },
      sensors: ['Touch sensor on each earbud'],
      aiFeatures: ['AI call noise reduction with one microphone per earbud'],
      notableLimitations: [
        'No active noise cancelling and no transparency mode',
        'SBC is the only codec — no AAC, aptX or LDAC',
        'The charging case has no IP rating',
        'No USB-C cable in the box',
        'Five equaliser presets in the app, with no custom equaliser',
      ],
    },
  },

  {
    id: 49,
    title: 'Samsung Galaxy Buds3 Pro',
    seoName: 'Galaxy Buds3 Pro',
    h1: 'Samsung Galaxy Buds3 Pro Price in Bangladesh',
    h1Subtitle: 'Unofficial price, specs, colors and buying notes in BDT',
    /** Earbuds > Bluetooth Earbuds, the branch the Anker R50i page uses. */
    category: 'Audio',
    topCategory: 'Earbuds',
    subCategory: 'Bluetooth Earbuds',
    imageAlt: 'Samsung Galaxy Buds3 Pro earbuds in their charging case',
    /** Owner folder “quick look image/headphone/Samsung Galaxy Buds3 Pro”.
     *  Output 1 and 2 come from the folder’s 1.jpeg and 2.jpeg; output 3 comes
     *  from 4.jpeg, because the folder’s 3.jpeg is held back at the owner’s
     *  request (another company’s logo is legible in it). */
    heroImage: '/images/products/samsung-galaxy-buds3-pro/1.webp',
    gallery: [
      '/images/products/samsung-galaxy-buds3-pro/1.webp',
      '/images/products/samsung-galaxy-buds3-pro/2.webp',
      '/images/products/samsung-galaxy-buds3-pro/3.webp',
    ],
    /** Opens on the numbered gallery; Silver and White swap in their own
     *  case image, and Default (or the active colour again) returns. */
    defaultGalleryFirst: true,
    colorImages: [
      {
        color: 'Silver',
        images: ['/images/products/samsung-galaxy-buds3-pro/silver/1.webp'],
      },
      {
        color: 'White',
        images: ['/images/products/samsung-galaxy-buds3-pro/white/1.webp'],
      },
    ],
    galleryAlts: [
      {
        src: '/images/products/samsung-galaxy-buds3-pro/1.webp',
        alt: 'Silver Samsung Galaxy Buds3 Pro case open with two earbuds inside',
      },
      {
        src: '/images/products/samsung-galaxy-buds3-pro/2.webp',
        alt: 'Silver Samsung Galaxy Buds3 Pro case and earbuds on a wet phone',
      },
      {
        src: '/images/products/samsung-galaxy-buds3-pro/3.webp',
        alt: 'Samsung Galaxy Buds3 Pro advertisement showing a silver earbud in an ear',
      },
      {
        src: '/images/products/samsung-galaxy-buds3-pro/silver/1.webp',
        alt: 'Silver Samsung Galaxy Buds3 Pro case closed under a clear lid',
      },
      {
        src: '/images/products/samsung-galaxy-buds3-pro/white/1.webp',
        alt: 'White Samsung Galaxy Buds3 Pro case closed under a clear lid',
      },
    ],
    views: 2700,
    dateAdded: '2026-12-12',
    price: 15344,
    priceStatus: 'unofficial',
    priceChannel: 'unofficial',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceCheckedAt: '2026-12-12',
    /** No retailer we opened confirms a unit on the shelf, and this site
     *  holds none: the offer carries no availability value. */
    omitSchemaAvailability: true,
    priceNote:
      'Checked on 12 December 2026. In-stock listings run ৳15,190 to ৳15,999 and the largest retailer states no warranty at all; Samsung Bangladesh publishes no product page or price for this model, so every figure here is an imported unit without a Samsung Bangladesh warranty. None of the listings marks the figure as +VAT.',
    specSheet: {
      basicInfo: {
        model: 'SM-R630',
        brand: 'Samsung',
        releaseDate: 'Jul 2024',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'IP57 on the earbuds only; the case is not rated',
      },
      performance: {
        processor: 'None published by Samsung',
        ram: 'N/A',
        storage: 'N/A',
        os: 'Galaxy Wearable app on Android 10 or later; 24-bit audio needs One UI 6.1.1 and up',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity:
          '53mAh per earbud, 515mAh case; 7 hours per charge and 30 hours with the case (ANC off), 6 and 26 hours with ANC on',
        charging: 'USB-C and wireless charging; Samsung publishes no fast-charge figure',
      },
      buildDesign: {
        dimensions: 'Blade design with a stem and Blade Lights; ear tips in three sizes',
        weight: '5.4g per earbud, 46.5g case',
        materials: 'Plastic and metal, IP57 on the earbuds',
        colors: ['Silver', 'White'],
      },
      connectivity: {
        network: 'N/A (Bluetooth only)',
        bluetooth:
          '5.4 — SBC and AAC, plus Samsung’s own codec for 24-bit audio on Galaxy phones with One UI 6.1.1 and up',
        ports: ['USB-C (charging case)'],
      },
      sensors: [
        'Three high-SNR microphones per earbud',
        'Voice Pickup Unit',
        'Pinch and swipe controls on the blade',
        'Blade Lights',
      ],
      aiFeatures: [
        'Adaptive Noise Control',
        'Voice Detect',
        'Siren Detect',
        'Interpreter and Live Translate with a Galaxy phone',
        '360 Audio with head tracking',
      ],
      notableLimitations: [
        'Interpreter, Live Translate, 360 Audio and 24-bit audio need a Galaxy phone',
        'Samsung publishes no noise-cancelling figure in decibels',
        'The charging case has no IP rating',
        'No LDAC and no aptX',
        'Samsung Bangladesh does not list it, so there is no local warranty',
      ],
    },
  },

  {
    id: 50,
    title: 'Anker Soundcore R50i NC',
    seoName: 'Soundcore R50i NC',
    h1: 'Anker Soundcore R50i NC Price in Bangladesh',
    h1Subtitle: 'Official price, specs, colors and buying notes in BDT',
    /** Earbuds > Bluetooth Earbuds, the branch the plain R50i page uses. */
    category: 'Audio',
    topCategory: 'Earbuds',
    subCategory: 'Bluetooth Earbuds',
    imageAlt: 'Anker Soundcore R50i NC noise-cancelling earbuds and case',
    /** Owner folder “quick look image/headphone/Anker Soundcore R50i NC” holds
     *  ONE file per colour and no numbered set, so the flat gallery below is
     *  those same five files in colour order (black, blue, green, pink,
     *  white). Owner decision: the page opens on the first colour, Black,
     *  exactly like the plain R50i page — no Default chip. */
    heroImage: '/images/products/anker-soundcore-r50i-nc/1.webp',
    gallery: [
      '/images/products/anker-soundcore-r50i-nc/1.webp',
      '/images/products/anker-soundcore-r50i-nc/2.webp',
      '/images/products/anker-soundcore-r50i-nc/3.webp',
      '/images/products/anker-soundcore-r50i-nc/4.webp',
      '/images/products/anker-soundcore-r50i-nc/5.webp',
    ],
    colorImages: [
      {
        color: 'Black',
        images: ['/images/products/anker-soundcore-r50i-nc/black/1.webp'],
      },
      {
        color: 'Blue',
        images: ['/images/products/anker-soundcore-r50i-nc/blue/1.webp'],
      },
      {
        color: 'Green',
        images: ['/images/products/anker-soundcore-r50i-nc/green/1.webp'],
      },
      {
        color: 'Pink',
        images: ['/images/products/anker-soundcore-r50i-nc/pink/1.webp'],
      },
      {
        color: 'White',
        images: ['/images/products/anker-soundcore-r50i-nc/white/1.webp'],
      },
    ],
    galleryAlts: [
      {
        src: '/images/products/anker-soundcore-r50i-nc/1.webp',
        alt: 'Black Anker Soundcore R50i NC earbuds with the case below them',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/2.webp',
        alt: 'Blue Anker Soundcore R50i NC earbuds with the case below them',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/3.webp',
        alt: 'Green Anker Soundcore R50i NC earbuds with the case below them',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/4.webp',
        alt: 'Pink Anker Soundcore R50i NC earbuds with the case below them',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/5.webp',
        alt: 'White Anker Soundcore R50i NC earbuds with the case below them',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/black/1.webp',
        alt: 'Black Anker Soundcore R50i NC earbuds above their closed charging case',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/blue/1.webp',
        alt: 'Blue Anker Soundcore R50i NC earbuds above their closed charging case',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/green/1.webp',
        alt: 'Green Anker Soundcore R50i NC earbuds above their closed charging case',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/pink/1.webp',
        alt: 'Pink Anker Soundcore R50i NC earbuds above their closed charging case',
      },
      {
        src: '/images/products/anker-soundcore-r50i-nc/white/1.webp',
        alt: 'White Anker Soundcore R50i NC earbuds above their closed charging case',
      },
    ],
    views: 1400,
    dateAdded: '2026-12-12',
    price: 2550,
    priceStatus: 'official',
    priceChannel: 'official',
    priceWarranty: '18-month warranty',
    oldPrice: null,
    priceEstimated: false,
    status: 'available',
    priceCheckedAt: '2026-12-12',
    /** This site holds no stock: the offer carries no availability value. */
    omitSchemaAvailability: true,
    priceNote:
      'Checked on 12 December 2026. Three large retailers with the 18-month warranty list ৳2,530, ৳2,549 and ৳2,550, a fourth lists ৳2,599, and the official Anker Bangladesh store asks ৳2,890 to ৳2,990. None of the listings marks the figure as +VAT.',
    specSheet: {
      basicInfo: {
        model: 'A3959',
        brand: 'Anker (Soundcore)',
        releaseDate: '2024',
      },
      display: {
        type: 'None',
        size: 'N/A',
        resolution: 'N/A',
        refreshRate: 'N/A',
        protection: 'IP54 on the earbuds only; the case is not rated',
      },
      performance: {
        processor: 'None published by Soundcore',
        ram: 'N/A',
        storage: 'N/A',
        os: 'Soundcore app (iOS and Android)',
      },
      cameraSystem: {
        rear: 'None',
        front: 'None',
        features: [],
      },
      batteryCharging: {
        capacity:
          '700mAh case; up to 10 hours per charge and 45 hours in total (ANC off), 7 and 30 hours with ANC on',
        charging: 'USB-C only, no wireless charging; about 1 hour for the buds, 10 minutes gives 2 hours',
      },
      buildDesign: {
        dimensions: 'In-ear with a stem; the charging case doubles as a phone stand',
        weight: 'About 4.3g per earbud on Soundcore’s own comparison table',
        materials: 'Plastic, IP54 on the earbuds',
        colors: ['Black', 'White', 'Blue', 'Pink', 'Green'],
      },
      connectivity: {
        network: 'N/A (Bluetooth only)',
        bluetooth: '5.4 — SBC and AAC; two devices connected at once',
        ports: ['USB-C (charging only)'],
      },
      sensors: ['Four microphones, two per earbud', 'Touch controls'],
      aiFeatures: ['Adaptive ANC', 'AI call noise reduction'],
      notableLimitations: [
        'No volume control on the earbuds themselves',
        'No wireless charging',
        'The charging case has no IP rating',
        'No LDAC and no aptX',
        'Anker Bangladesh lists IPX5 and 40 hours, against Soundcore’s own IP54 and 45 hours',
      ],
    },
  },

  // Every other car page lives in its own module so this catalog stays
  // readable; the objects are ordinary Product entries and behave exactly
  // like the Audi Q7 above everywhere (shop, cards, sitemap, schema).
  ...carProducts,
];

/** URL slug for a product title, e.g. 'HONOR Robot Phone' -> 'honor-robot-phone' */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * How a product is sold, on EVERY surface that renders a purchase action:
 * - 'buy'        → Add to Cart + Buy Now (Pre-Order while upcoming)
 * - 'free-order' → ONE Free Order button (order request, no payment/cart)
 * - 'notify'     → ONE Notify Me button (a stock alert, never an order)
 * - 'info'       → NO action at all: an information-only page for a product
 *   we do not sell (the Realme Neo 8 — a China-market phone with no official
 *   Bangladesh launch, stocked by nobody we can vouch for). Always paired
 *   with `quickLookOnly` so it never turns into a Shop listing.
 * The shared ProductActions component is the only place these buttons are
 * rendered; see scripts/check-product-actions.js for the build guard.
 */
export type PurchaseMode = 'buy' | 'free-order' | 'notify' | 'info';

/**
 * A version of a product (Global / China), resolved by its id, its short
 * label ("Global") or its button label ("Global Version"). Case-insensitive,
 * so a cart string or a URL query can carry either form.
 */
export function versionOf(p: Product, label: string | null | undefined) {
  if (!p.versions?.length || !label) return undefined;
  const t = label.trim().toLowerCase();
  return p.versions.find(
    (v) => v.id.toLowerCase() === t || v.shortLabel.toLowerCase() === t || v.label.toLowerCase() === t
  );
}

/** The version a product renders by default (defaultVersion, else the first). */
export function defaultVersionOf(p: Product) {
  if (!p.versions?.length) return undefined;
  return p.versions.find((v) => v.id === p.defaultVersion) ?? p.versions[0];
}

/**
 * THE spec resolver for a version: the base spec sheet with that version's
 * specOverrides merged in. Products without versions (or an unknown id)
 * return the base sheet object unchanged.
 */
export function specSheetOf(p: Product, versionId?: string): Product['specSheet'] {
  const base = p.specSheet;
  const version = versionId ? p.versions?.find((v) => v.id === versionId) : undefined;
  const o = version?.specOverrides;
  if (!o) return base;
  return {
    basicInfo: { ...base.basicInfo, ...o.basicInfo },
    display: { ...base.display, ...o.display },
    performance: { ...base.performance, ...o.performance },
    cameraSystem: { ...base.cameraSystem, ...o.cameraSystem },
    batteryCharging: { ...base.batteryCharging, ...o.batteryCharging },
    buildDesign: { ...base.buildDesign, ...o.buildDesign },
    connectivity: { ...base.connectivity, ...o.connectivity },
    sensors: o.sensors ?? base.sensors,
    aiFeatures: base.aiFeatures,
    notableLimitations: o.notableLimitations ?? base.notableLimitations,
  };
}

/**
 * The ONE resolver for a product's purchase mode. An explicit
 * `purchaseMode` always wins; otherwise estimated-price products default to
 * 'free-order' (never charge/checkout an unconfirmed price).
 */
export function purchaseModeOf(p: Product): PurchaseMode {
  if (p.purchaseMode) return p.purchaseMode;
  return p.priceEstimated ? 'free-order' : 'buy';
}

/**
 * A product can be ordered only when its price is a confirmed real price.
 * Estimated (unconfirmed) or missing prices must never reach checkout —
 * every Buy Now button across the app gates on this helper.
 */
export function isPurchasable(p: Product): boolean {
  return p.price !== null && !p.priceEstimated;
}

/**
 * Storage-option labels derived from the spec string ('256GB/512GB/1TB' →
 * ['256GB', '512GB', '1TB']). Shared by the detail page and the variant
 * price resolver so every surface splits the string identically.
 */
/** Spec values that mean "no such dimension exists" — 'Not listed by
 *  Apple' for the HomeView, whose storage Apple does not publish. */
const NON_SPEC = /^(n\/?a|none|unknown|tbd|-|–|not listed|not specified|not named)/i;

export function storageOptionsOf(p: Product): string[] {
  const s = (p.specSheet.performance.storage ?? '').trim();
  // A product with no storage dimension gets NO storage options (and so no
  // storage selector and no "… / Not listed by Apple" variant label).
  if (!s || NON_SPEC.test(s)) return [];
  return s.includes('/')
    ? s.split('/').map((x) => x.trim()).filter(Boolean)
    : [s];
}

/** Resolved pricing for a product/option pair — always all three fields. */
export type ResolvedPrice = {
  price: number | null;
  oldPrice: number | null;
  priceEstimated: boolean;
};

function flatPrice(p: Product): ResolvedPrice {
  return { price: p.price, oldPrice: p.oldPrice ?? null, priceEstimated: p.priceEstimated };
}

/**
 * Resolve the price for a selected storage/variant option. Falls back to
 * the product's flat price fields when no per-variant entry matches (or
 * when the product has none), so callers never need a null branch.
 *
 * `versionId` (optional) scopes the lookup to ONE version's priced options —
 * a Global 12GB/256GB and a China 12GB/256GB are different prices. Without
 * it (every product that has no versions, and any legacy call site) the
 * lookup is exactly the old flat/variants one.
 */
export function variantPrice(
  p: Product,
  optionLabel: string | null,
  versionId?: string
): ResolvedPrice {
  if (optionLabel && versionId && p.versions?.length) {
    const ver = p.versions.find((v) => v.id === versionId);
    const hit = ver?.variants.find((x) => x.label === optionLabel);
    if (hit) {
      return {
        price: hit.price,
        oldPrice: hit.oldPrice ?? null,
        priceEstimated: hit.priceEstimated ?? false,
      };
    }
  }
  if (!optionLabel) return flatPrice(p);
  const v = p.variants?.find((x) => x.label === optionLabel);
  if (!v) return flatPrice(p);
  return {
    price: v.price,
    oldPrice: v.oldPrice ?? null,
    priceEstimated: v.priceEstimated ?? false,
  };
}

/**
 * Resolve the price for a CART/CHECKOUT variant string ("Titanium Black /
 * 512GB", "Global / Frost Blue / 12GB/256GB", "512GB", "Standard", …).
 * Checks each '/'-segment from the right (storage comes after color) against
 * the product's variants labels, then falls back to the flat price. This is
 * what makes cart lines and Buy Now checkout charge the SELECTED variant's
 * price, not the base one.
 *
 * VERSIONS: when the product has versions, the version part of the string is
 * resolved FIRST ("Global" / "Global Version" / the version id), and the
 * storage label is then matched inside that version only — so the same
 * "12GB/256GB" costs different money on the Global and China versions.
 * Storage labels contain a '/' themselves ("12GB/256GB"), so matching uses
 * `includes`, never a segment equal to the label. Any product without
 * versions takes the identical old path, and an unparseable string still
 * falls back to the flat price.
 */
export function priceForCartVariant(p: Product, variant: string): ResolvedPrice {
  if (variant && variant !== 'Standard') {
    if (p.versions?.length) {
      const lower = variant.toLowerCase();
      const ver =
        p.versions.find(
          (v) =>
            lower.startsWith(`${v.shortLabel.toLowerCase()} /`) ||
            lower.startsWith(`${v.label.toLowerCase()} /`)
        ) ?? p.versions.find((v) => lower.includes(v.shortLabel.toLowerCase()));
      const pools = ver ? [ver] : p.versions;
      for (const v of pools) {
        const hit = [...v.variants]
          .sort((a, b) => b.label.length - a.label.length)
          .find((x) => variant.includes(x.label));
        if (hit) {
          return {
            price: hit.price,
            oldPrice: hit.oldPrice ?? null,
            priceEstimated: hit.priceEstimated ?? false,
          };
        }
      }
    }
    if (p.variants?.length) {
      const segs = variant.split('/').map((s) => s.trim());
      for (let i = segs.length - 1; i >= 0; i--) {
        const v = p.variants.find((x) => x.label === segs[i]);
        if (v) {
          return {
            price: v.price,
            oldPrice: v.oldPrice ?? null,
            priceEstimated: v.priceEstimated ?? false,
          };
        }
      }
    }
  }
  return flatPrice(p);
}

/**
 * 'upcoming' products are announced but not yet officially available in
 * Bangladesh — they get a Pre-Order button instead of Buy Now everywhere.
 */
export function isUpcoming(p: Product): boolean {
  return p.status === 'upcoming';
}
