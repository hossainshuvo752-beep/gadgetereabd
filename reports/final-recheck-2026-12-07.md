# Final read-only re-check — jupiter.bd (Batch 5)

**Date of this run:** 7 December 2026, after all Batch 5 commits were live (HEAD `c1afb67`).
**Method:** read-only HTTP fetches of `https://jupiter.bd` — `sitemap.xml`, every sitemap URL, the nine utility routes; visible text extracted from `<main>` with `<script>/<style>/<nav>/<header>/<footer>` removed. Word counts use the same method as `reports/final-recheck-2026-12-06.md`, so the numbers are comparable. Nothing was changed while measuring.
**Compared against:** `reports/final-recheck-2026-12-06.md` (6 December 2026) and the two 5 December audits.

---

## 1. Sitemap — 60 URLs, all 200, all self-canonical, all one H1

60 `(loc)` entries — one fewer than yesterday, because the realme C85 Pro review post left the sitemap (Batch 5 item 3). Every entry returns **200**, carries a self-referencing canonical on `https://jupiter.bd` (the homepage canonical is the bare origin), and has **exactly one `<h1>`**. Total main-content words **91,851** (was 91,517).

One URL belongs to the site but not to the sitemap by design: `/posts/realme-c85-pro-review-worth-it-bangladesh` → 200, `robots: noindex, follow`.

Legend: **⚠** = under 600 main-content words.

### Home (1)
| URL | Words | ⚠ | H1 |
|---|---:|:--:|---:|
| `/` | 2099 |  | 1 |

### About (1)
| URL | Words | ⚠ | H1 |
|---|---:|:--:|---:|
| `/about` | 318 | ⚠ | 1 |

### Posts (13)
| URL | Words | ⚠ | H1 |
|---|---:|:--:|---:|
| `/posts/iphone-duo-foldable-price-specs-release` | 894 |  | 1 |
| `/posts/redmi-note-17-pro-official-vs-china-version-bangladesh` | 1764 |  | 1 |
| `/posts/apple-homeview-price-release-date-features` | 1716 |  | 1 |
| `/posts/honor-win-2-dual-fans-chip-launch-date` | 1519 |  | 1 |
| `/posts/ios-27-features-release-date` | 796 |  | 1 |
| `/posts/dyson-camerajet-toothbrush-worth-it` | 773 |  | 1 |
| `/posts/best-bladeless-tower-fan-2026` | 984 |  | 1 |
| `/posts/best-faucet-extender-hibbent-1080` | 769 |  | 1 |
| `/posts/overhead-camera-mount-jinraiko-review` | 854 |  | 1 |
| `/posts/windows-vs-mac-which-laptop-os-to-choose` | 1060 |  | 1 |
| `/posts/best-laptop-under-50000-in-bangladesh` | 924 |  | 1 |
| `/posts/best-laptop-for-programming-students` | 966 |  | 1 |
| `/posts/four-toyotas-compared-aqua-to-land-cruiser-v8-bangladesh` | 1807 |  | 1 |

### Quick Look (32 — the index plus 31 product pages)
| URL | Words | ⚠ | H1 |
|---|---:|:--:|---:|
| `/quick-look` | 452 | ⚠ | 1 |
| `/quick-look/honor-robot-phone` | 1705 |  | 1 |
| `/quick-look/samsung-galaxy-s26-ultra` | 1680 |  | 1 |
| `/quick-look/apple-iphone-17-pro-max` | 1701 |  | 1 |
| `/quick-look/vivo-x300-pro` | 1629 |  | 1 |
| `/quick-look/tecno-camon-40-pro` | 2447 |  | 1 |
| `/quick-look/infinix-note-60-pro` | 1542 |  | 1 |
| `/quick-look/samsung-galaxy-z-fold7-256gb` | 1674 |  | 1 |
| `/quick-look/sony-wh-1000xm5-wireless-headphones` | 1662 |  | 1 |
| `/quick-look/playstation-5-slim-disc-console` | 1835 |  | 1 |
| `/quick-look/ugreen-usb-c-hub-5-in-1` | 1550 |  | 1 |
| `/quick-look/aula-f75-pro-wireless-mechanical-keyboard` | 1572 |  | 1 |
| `/quick-look/samsung-galaxy-tab-s10-ultra` | 1857 |  | 1 |
| `/quick-look/apple-ipad-air-11-m3` | 1794 |  | 1 |
| `/quick-look/asus-vivobook-15-x1504va` | 1706 |  | 1 |
| `/quick-look/lenovo-ideacentre-aio-27` | 1734 |  | 1 |
| `/quick-look/xiaomi-redmi-watch-5` | 1568 |  | 1 |
| `/quick-look/apple-airpods-pro-3` | 1658 |  | 1 |
| `/quick-look/anker-soundcore-r50i-earbuds` | 1555 |  | 1 |
| `/quick-look/dji-osmo-action-5-pro` | 1734 |  | 1 |
| `/quick-look/anker-powercore-20000-power-bank` | 1517 |  | 1 |
| `/quick-look/xiaomi-robot-vacuum-s10` | 1710 |  | 1 |
| `/quick-look/xiaomi-smart-tv-x-pro-55` | 1875 |  | 1 |
| `/quick-look/apple-homeview-smart-display` | 3943 |  | 1 |
| `/quick-look/redmi-note-14-pro-plus-5g` | 2984 |  | 1 |
| `/quick-look/redmi-note-15-5g` | 3890 |  | 1 |
| `/quick-look/redmi-note-15-pro-plus-5g` | 4387 |  | 1 |
| `/quick-look/realme-c85-pro` | 3691 |  | 1 |
| `/quick-look/xiaomi-redmi-note-17-pro` | 2754 |  | 1 |
| `/quick-look/realme-neo-8` | 3167 |  | 1 |
| `/quick-look/vivo-v80` | 3264 |  | 1 |
| `/quick-look/audi-q7` | 3226 |  | 1 |

### Categories (5 — `/category/cars` is noindex and absent by design)
| URL | Words | ⚠ | H1 |
|---|---:|:--:|---:|
| `/category/news` | 255 | ⚠ | 1 |
| `/category/explainer` | 341 | ⚠ | 1 |
| `/category/review` | 355 | ⚠ | 1 |
| `/category/roundup` | 249 | ⚠ | 1 |
| `/category/guide` | 199 | ⚠ | 1 |

### Other (8)
| URL | Words | ⚠ | H1 |
|---|---:|:--:|---:|
| `/blog` | 743 |  | 1 |
| `/shop` | 598 | ⚠ | 1 |
| `/new-arrivals` | 236 | ⚠ | 1 |
| `/deals` | 162 | ⚠ | 1 |
| `/contact` | 34 | ⚠ | 1 |
| `/faq` | 71 | ⚠ | 1 |
| `/privacy-policy` | 1215 |  | 1 |
| `/terms` | 687 |  | 1 |

**Under 600 words: 12 of 60** — `/about`, `/quick-look`, `/shop` (598), `/new-arrivals`, `/deals`, `/contact`, `/faq` and the five category pages. No product page, no Quick Look product page and no post is under 600 words.

---

## 2. Batch 5 — what changed, and what the live site serves now

| # | Commit | Change | Live evidence (read 7 December 2026) |
|---|---|---|---|
| 1 | `5ac957c` | realme C85 Pro: 8GB/256GB no longer carries a price (it was ৳29,999 — the 6GB/128GB figure repeated by aggregators, and below the 8GB/128GB one). The option stays selectable; the price box says "Price unavailable" with the existing no-verified-figure line, and the purchase row drops to Notify Me. Guide, key facts, table, FAQ and meta description quote the two official figures only. | Meta description: "৳29,999 for 6/128GB and ৳32,999 for 8/128GB". The string "৳29,999 for 8GB/256GB" appears nowhere. The 8/256 table row reads "Not published". |
| 2 | — (report only) | VAT wording check on the products with `priceStatus: official`. No price or label changed. | See §3. |
| 3 | `d45358e` | The stale realme review post is `noindex, follow` and out of `sitemap.xml`; nothing else about it changed. | `<meta name="robots" content="noindex, follow">`; 0 sitemap occurrences of the post; 60 `<loc>` entries total. |
| 4 | `50b571c` | The shared description generator no longer closes snippets with "In stock now." / "Pre-order available."; the unused availability pill reads "Released"; the Redmi Note 15 Pro+ notes report the retailers' figures without our reading their stock state. | iPhone 17 Pro Max description now ends "…A19 Pro chip." (was "…A19 Pro chip. In stock now."). |
| 5 | `9199a8c` | `KeyValue` omits a spec row whose value is only "N/A" (commas and spaces stripped first). | UGREEN hub page: bare `>N/A<` rows 13 → 1 (the one left is a desktop highlight tile, not a row). 13 pages affected. |
| 6 | `8c237d2` | iPhone Duo in-body images 2–5 get a visible figcaption and "AI-generated illustration, not a photograph" alts; the Audi Q7 gallery gets the same three-way disclosure (alts, card alt, visible galleryNote) and its guide stops calling the images photos. | Duo post: 4 `<figcaption>` and 5 AI alts. Audi Q7: visible galleryNote plus AI alts. |
| 7 | `2696432` | Badge label "Spec Score" → "Spec data completeness"; number and styling unchanged. | Live badge text "Spec data completeness", still 100 % on the realme page. |
| 8 | `c1afb67` | `/contact` server-rendered fallback; newsletter popup 45 s plus a 30-day dismissal in `try/catch`; `/new-arrivals` lastmod follows the newest product. | `/contact` serves "The contact form needs JavaScript." and the email. Sitemap: `/new-arrivals` lastmod `2026-11-28T00:00:00.000Z` (was `2024-10-05`). |

### 2.1 iPhone 17 Pro Max description, before and after (item 4)

- **Before:** `iPhone 17 Pro Max price in Bangladesh (BD): ৳249,999 official. 6.9-inch Super Retina XDR, A19 Pro chip. In stock now.`
- **After:** `iPhone 17 Pro Max price in Bangladesh (BD): ৳249,999 official. 6.9-inch Super Retina XDR, A19 Pro chip.`

Same generator, same treatment on every product page. The `priceEstimated` caveat ("Estimated price, not a quotation.") stays, because it describes the price rather than availability.

### 2.2 "N/A" rows (item 5) — pages affected

13 pages lost rows that carried nothing but the marker: Sony WH-1000XM5 (9 rows), PlayStation 5 Slim (3), UGREEN USB-C Hub (13), AULA F75 Pro (14), ASUS Vivobook 15 (1), Lenovo IdeaCentre AIO 27 (1), Redmi Watch 5 (4), AirPods Pro 3 (10), Soundcore R50i (13), DJI Osmo Action 5 Pro (7), Anker PowerCore 20000 (15), Xiaomi Robot Vacuum S10 (12), Xiaomi Smart TV X Pro 55 (2). Rows with real text ("N/A (bus-powered)", "N/A (iOS 18.4+ for all features)") still render.

### 2.3 Pages whose images are AI renders (item 6 — reported, not all changed)

Disclosed now: HONOR Robot Phone, Apple HomeView, the iPhone Duo post (hero plus 4 body images), the Audi Q7 gallery. Still undisclosed: the **realme C85 Pro review post** — its hero caption says it is a render and each inline alt begins "Render of …", but the four in-body figures have no visible caption, and one of them ("camera-in-use") is a fabricated scene of a hand photographing paragliders. Product galleries across the catalog (iPhone 17 Pro Max, realme C85 Pro and the rest) are brand-style product renders presented without a render note; that is ordinary for a price page, but it is the same unlabelled category. The other 12 car galleries read as photographs of real cars (showroom plates, individual condition) and are not on this list — not verified image by image.

---

## 3. VAT wording on the official Bangladesh pages (report only — no price or label changed)

| Product (site price) | Listed price checked | VAT wording, quoted | Reading | Source URL | Read |
|---|---|---|---|---|---|
| realme C85 Pro (৳29,999) | ৳29,999 6+128 · ৳32,999 8+128 | "realme C85 Pro Tk.29,999 [6+128GB] , 32,999 [8+128GB] , + VAT Applicable" | **+ VAT (exclusive)** | https://www.realme.com/bd/realme-c85-pro | 7 Dec 2026 |
| vivo V80 (৳79,999) | ৳79,999 8+128 · ৳89,999 8+256 | "BDT. 79,999+ VAT (8GB+128GB)" | **+ VAT (exclusive)** | https://www.vivo.com/bd/products/param/v80 | 30 Nov 2026 |
| Xiaomi Redmi Note 17 Pro (৳54,999) | ৳54,999 8+256 | "REDMI Note 17 Pro 5G BDT 54,999 (+VAT)" | **+ VAT (exclusive)** — wording is on the phone listing; the product page prints the figure with no VAT line | https://www.mi.com/bd/phone/ | 30 Nov 2026 |
| Redmi Note 15 5G (৳36,999) | ৳36,999 8+256 | "REDMI Note 15 5G BDT 36,999 (+VAT)" | **+ VAT (exclusive)** — listing-level wording; product page has none beside the variant | https://www.mi.com/bd/phone/ | 30 Nov 2026 |
| Redmi Note 15 Pro+ 5G (৳46,999) | ৳46,999 8+256 · ৳59,999 12+512 | "REDMI Note 15 Pro+ 5G Starting from BDT 46,999 (+VAT)" | **8/256: + VAT**; **12/512: no VAT wording** beside that variant | https://www.mi.com/bd/phone/ · https://www.mi.com/bd/product/redmi-note-15-pro-plus-5g/ | 30 Nov 2026 |
| Tecno Camon 40 Pro (৳27,999) | ৳27,999 8+256 4G | "CAMON 40 is priced at Tk23,999 and CAMON 40 Pro at Tk27,999 (VAT applicable)" | **+ VAT (exclusive)** by TECNO's own convention ("…BDT+VAT" on its price list). Best Electronics lists "৳27,999 incl. VAT" — unresolved, page timed out | TBS press release of TECNO's launch · https://www.tecno-mobile.com/bd/phones | 7 Dec 2026 |
| Infinix Note 60 Pro (site: ৳45,499) | ৳49,999 8+256 | "NOTE 60 Pro BDT 49,999.00" — **no VAT mention** on Infinix BD | **Unstated.** Also a gap with our data: Infinix BD lists ৳49,999, our page shows ৳45,499 (`priceStatus: 'on-sale'`) | https://bd.infinixmobility.com/category/8?cName=NOTE%20Series | 7 Dec 2026 |
| iPhone 17 Pro Max (site: ৳249,999) | G&G: ৳2,08,999 list · ৳1,93,999 cash | Product page: **no VAT mention**; site T&C: "Unless otherwise stated, all prices exclude VAT / TAX as applicable in Bangladesh." | **Exclusive** (via the T&C). Note the market has moved below our figure: we show Apple's ৳249,999 launch price | https://gadgetandgear.com/product/iphone-17-pro-max · https://gadgetandgear.com/terms-and-conditions | 7 Dec 2026 |
| Samsung Galaxy S26 Ultra (৳199,999) | ৳199,999 12+256 | "The 12/256GB version … is priced at BDT 199,999." — **no VAT mention** | **Unstated** (flat retail figure; no VAT line on samsung.com/bd either) | https://www.samsung.com/bd/smartphones/galaxy-s26-ultra | 7 Dec 2026 |

**Not covered here (also `priceStatus: official`, left for a later pass):** Vivo X300 Pro, Samsung Galaxy Tab S10 Ultra, Apple iPad Air 11 (M3), ASUS Vivobook 15, Xiaomi Redmi Watch 5, AirPods Pro 3, Soundcore R50i, DJI Osmo Action 5 Pro, Anker PowerCore 20000, Xiaomi Robot Vacuum S10.

Two figures worth your attention, neither of which I changed: the iPhone 17 Pro Max has dropped well below the ৳249,999 we show, and the Infinix Note 60 Pro is ৳45,499 on our page against ৳49,999 on Infinix BD.

---

## 4. Findings from the 5–6 December audits, re-checked

| # | Finding (source) | Status now | Evidence |
|---|---|---|---|
| 1 | 42 `/shop/<slug>` pages in the sitemap at 82–288 words | **RESOLVED** | No `/shop/<slug>` in the 60-URL sitemap; every Shop detail page canonicalises to its Quick Look twin. |
| 2 | 12 car `/quick-look/<slug>` pages at 445–538 words, indexed | **RESOLVED** | Not in the sitemap; all 12 live `noindex, follow`. |
| 3 | 116-URL sitemap including 42 Shop + 6 categories | **RESOLVED** | 60 URLs. |
| 4 | `/category/*` thin listing pages in the sitemap | **STILL OPEN** | 199–355 words each. |
| 5 | AdSense loader on `/cart`, `/checkout`, `/login`, `/register`, `/account`, `/free-order`, `/search`, `/admin` | **RESOLVED** | No loader on any of the nine utility routes. |
| 6 | Utility routes disallowed in robots.txt and missing noindex | **RESOLVED** | All nine return `noindex, nofollow` (re-checked today). |
| 7 | `/free-order` inherits the homepage title | **RESOLVED** | Own title and `noindex, nofollow`. |
| 8 | `/order-confirmation` says "Order Confirmed" for a request | **RESOLVED** | "Request Received — no payment has been taken." |
| 9 | `/ads.txt` 404 → "Not found" in AdSense | **RESOLVED** | 200, single correct DIRECT line. |
| 10 | `www.jupiter.bd` does not resolve | **STILL OPEN — user action** | `curl` exit 000 again today. Needs the DNS record and Vercel domain change from the Batch 3 report. |
| 11 | Six testimonials / "Trusted by thousands" | **RESOLVED** | Not present on the homepage. |
| 12 | "Every product is tested hands-on" | **RESOLVED** | Not on `/about`. |
| 13 | "বাংলা + EN — Every piece in both languages" | **RESOLVED** | Copy says "Selected guides carry a Bangla summary". |
| 14 | Privacy policy omits Google/AdSense ad cookies | **RESOLVED** | Policy names Google, ad cookies and opt-outs. |
| 15 | `/terms` and `/privacy-policy` open with placeholder text | **RESOLVED** | Only the search input's `placeholder=` attribute remains. |
| 16 | `/contact` had a "Temporary address" and no H1 | **RESOLVED** | H1 "Contact Us" server-rendered; no "Temporary address" string. |
| 17 | `/contact` server-renders "Loading contact form…" | **RESOLVED** | Now "The contact form needs JavaScript." plus the contact email. |
| 18 | Shop titles "… — Buy Online in Bangladesh"; car "Coming soon… Reserve your spot" | **RESOLVED** | `/shop/lexus-lx-600` → "Lexus LX 600 — Price in Bangladesh \| Jupiter BD". |
| 19 | `/checkout` metadata advertises cash on delivery, bKash, Nagad | **RESOLVED** | Description states no payment is taken and nothing is shipped. |
| 20 | `/cart` "Demo cart — checkout does not process real payments yet" | **RESOLVED** | String gone. |
| 21 | Homepage 9 H1s; several pages none | **RESOLVED** | 1 H1 on all 60 sitemap URLs. |
| 22 | Lexus meta descriptions said "৳60,000,000 … Coming soon" | **RESOLVED** | "estimated … not a quotation"; no "Coming soon". |
| 23 | iPhone 17 Pro Max wrongly priced at ৳209,900 "official" | **RESOLVED as a label — NOT VERIFIED as current** | ৳249,999 official is Apple's launch figure; Gadget & Gear now lists ৳1,93,999–2,08,999. See §3. |
| 24 | realme C85 Pro price stale against realme BD's list | **RESOLVED** | ৳29,999 / ৳32,999 from realme BD (+VAT); the aggregators' ৳29,999 for 8GB/256GB is no longer shown, so yesterday's "resolved" is now actually true. |
| 25 | Porsche Cayenne ৳2.70 crore unverifiable | **RESOLVED as a label, NOT VERIFIED as a figure** | Dated-quote wording, dealer unnamed. |
| 26 | Porsche hero carries a readable "SANAM CARS" dealer plate | **STILL OPEN** | Image untouched, as instructed. |
| 27 | HONOR Robot Phone renders unlabelled; iPhone Duo hero unlabelled | **RESOLVED** | Plus, from Batch 5: the iPhone Duo body images and the Audi Q7 gallery. |
| 28 | Car photos look synthetic with nothing marking origin | **PARTLY RESOLVED** | Audi Q7 now carries the render disclosure. The other 12 car galleries carry none, and whether each is a photo or a render has not been verified file by file. |
| 29 | Newsletter modal appears 15 s after every view with no persistent dismissal | **RESOLVED** | Deployed commit has the 45 s delay and a 30-day `localStorage` dismissal, every access in `try/catch`, and no body scroll lock. Verified in the production build of `c1afb67`; on the local server a seeded dismissal kept the popup away past the 45 s mark. |
| 30 | "Spec Score NN %" badge with no methodology | **RESOLVED** | Live label reads "Spec data completeness"; it is a six-field completeness ratio (17 of 30 phone/PC sheets read 100 %). |
| 31 | Sitemap `/new-arrivals` lastmod pinned to 2024-10-05 | **RESOLVED** | Live `2026-11-28T00:00:00.000Z`, the newest product's date. |
| 32 | About/Contact name no person or city | **STILL OPEN** | `/contact` still gives an email only; no city, no named person. |
| 33 | No CMP for EEA/UK/CH personalised ads | **NOT VERIFIED / unchanged** | No CMP script; not required for Bangladesh traffic. |
| 34 | AdSense account-side items | **NOT VERIFIED** | Outside the site. |
| 35 | Auto ads exclusions for utility URL groups | **NOT VERIFIED** | Account setting, not observable over HTTP. |
| 36 | Core Web Vitals field data | **NOT VERIFIED** | No CrUX or Lighthouse run in this pass. |

---

## 5. Notes and limitations

- Word counts are of server-rendered visible text inside `<main>`, with navigation, header, footer, script and style stripped — the same method as the previous runs.
- `/contact` measures 34 words because the form is client-rendered; the server frame now carries the H1, the intro, "The contact form needs JavaScript." and the email address.
- One "in stock" string survives in the HTML of `/quick-look/redmi-note-15-pro-plus-5g`. It comes from that product's `priceNote` field, carried in the page's data payload — not from rendered text. Rendered copy no longer makes a stock claim.
- The rare remaining bare `N/A` on the affected product pages sits in the desktop highlight tiles (icon stat boxes), not in a `KeyValue` row; they were left alone because hiding a tile changes the five-column layout.
- One follow-up commit, `6ec37b5`, moves a misplaced docblock in `src/lib/sitemapData.ts` so it documents `buildSitemapEntries` again; no behaviour change, build green.
- This pass measured the site over HTTP only: no browser rendering, no Core Web Vitals, no account data.
