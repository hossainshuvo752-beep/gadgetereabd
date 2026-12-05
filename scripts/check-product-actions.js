/**
 * Purchase-action guard — run with `node scripts/check-product-actions.js`
 * (wired into the build BEFORE next build, so a hand-rolled CTA fails it).
 *
 * Why this exists: every Send Request / Add to List / Register Interest /
 * Coming Soon / Request Details button must come from
 * src/components/ProductActions.tsx, because
 * that one component owns the mode switch:
 *
 *   mode 'buy'        → Add to List + Send Request (Register Interest /
 *                       Coming Soon)
 *   mode 'free-order' → ONE Request Details button
 *   mode 'notify'     → ONE Notify Me button (no purchase action at all)
 *   mode 'info'       → NOTHING (an information-only page: no button at all)
 *
 * The checks below fail the build when:
 *   1. a product surface stops delegating to ProductActions (it imports the
 *      component and renders it), or
 *   2. a product surface starts rendering its own purchase CTA text again, or
 *   3. ProductActions loses the purchaseModeOf() switch, or
 *   4. the free-order block can render a buy action / the buy block can
 *      render Request Details (i.e. Send Request and Request Details
 *      together), or the
 *      notify block renders either (a notify-only product must never take
 *      an order), or
 *   5. a DEAL — any product flagged isDeal, i.e. anything /deals can list — is
 *      in 'free-order' mode or only has an estimated price. /deals shows a
 *      Send Request + Add to List price offer, so a product nobody may actually
 *      buy at a confirmed price must never appear there.
 *   6. the information-only mode drifts: a quickLookOnly product without
 *      purchaseMode 'info' (would still render a button), an 'info' product
 *      that is not quickLookOnly (a Shop page nobody can act on), or a
 *      quickLookOnly product flagged as a deal.
 *
 * Copy that is not a CTA (checkout/cart/terms/faq/confirmation pages) is not
 * scanned — only the surfaces that render product cards / detail CTAs.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = process.cwd();
const ACTIONS_FILE = 'src/components/ProductActions.tsx';

/** Product surfaces that must render the shared component, never raw CTAs. */
const SURFACES = [
  'src/components/ProductCard.tsx',
  'src/components/ShopTeaser.tsx',
  'src/components/QuickLookDetail.tsx',
  'src/app/shop/page.tsx',
  'src/app/shop/[slug]/page.tsx',
  'src/app/new-arrivals/page.tsx',
  'src/app/deals/page.tsx',
  'src/app/quick-look/(listing)/page.tsx',
  'src/app/quick-look/[slug]/page.tsx',
];

/** These two render the buttons directly, so they must import ProductActions. */
const DIRECT_RENDERERS = [
  'src/components/ProductCard.tsx',
  'src/components/QuickLookDetail.tsx',
];

/** A rendered CTA is JSX text: `>Send Request<`, not prose or a status string.
 *  Labels are request-shaped on purpose: the site takes no payment, ships
 *  nothing and sells nothing, so no CTA may say buy/order/delivery. */
const CTA_WORDS = />\s*(Send Request|Add to List|Register Interest|Coming Soon|Request Details)\s*</;
const FREE_ORDER_BLOCK = /data-purchase-block="free-order"/;
const BUY_BLOCK = /data-purchase-block="buy"/;
const NOTIFY_BLOCK = /data-purchase-block="notify"/;
const BUY_ACTIONS = /(\bSend Request\b|\bAdd to List\b|\bRegister Interest\b|\bComing Soon\b)/;
const FREE_ACTION = /\bRequest Details\b/;

function fail(message) {
  console.error('\n\x1b[31mcheck-product-actions: FAILED\x1b[0m');
  console.error(`  ${message}\n`);
  process.exit(1);
}

/** Strip // and block comments so documentation may name the CTAs freely. */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

/**
 * Load the shared catalog (typescript). ts-node reads the source directly;
 * otherwise the single file is transpiled FRESH into .next/tmp-product-actions
 * on every run — never a cached copy from an earlier build, because this
 * guard must judge the products as they are right now (a stale artifact would
 * silently pass a deal that was just flipped to free-order). The catalog MUST
 * load: this guard's whole point is the product data, so a load failure is a
 * build failure, never a skip.
 */
function loadCatalog() {
  const cwd = root;
  try {
    if (fs.existsSync(path.join(cwd, 'node_modules/ts-node'))) {
      require('ts-node/register/transpile-only');
      return require(path.join(cwd, 'src/lib/products.ts'));
    }
    const outDir = path.join(cwd, '.next/tmp-product-actions');
    execSync(
      `npx tsc src/lib/products.ts --outDir "${outDir}" --module commonjs --target es2020 --moduleResolution node --skipLibCheck`,
      { stdio: 'inherit', cwd }
    );
    return require(path.join(outDir, 'products.js'));
  } catch (error) {
    fail(`could not load the product catalog to check /deals: ${error.message}`);
  }
}

const problems = [];

for (const rel of SURFACES) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) {
    problems.push(`${rel} is missing (listed as a product surface).`);
    continue;
  }
  const src = fs.readFileSync(abs, 'utf8');
  const code = stripComments(src);

  const delegates =
    /from ['"](@\/components\/ProductActions|\.\/ProductActions)['"]/.test(code) ||
    /from ['"](@\/components\/(ProductCard|QuickLookDetail)|\.\/(ProductCard|QuickLookDetail))['"]/.test(
      code
    );
  if (!delegates) {
    problems.push(
      `${rel} renders a product listing/detail but neither imports ProductActions nor reuses ProductCard/QuickLookDetail.`
    );
  }
  if (DIRECT_RENDERERS.includes(rel) && !/ProductActions/.test(code)) {
    problems.push(`${rel} must render the shared ProductActions component.`);
  }
  const match = code.match(CTA_WORDS);
  if (match) {
    problems.push(
      `${rel} renders its own purchase button ("${match[1]}") — use ProductActions instead.`
    );
  }
}

// ---- ProductActions itself -------------------------------------------------
const actionsAbs = path.join(root, ACTIONS_FILE);
if (!fs.existsSync(actionsAbs)) fail(`${ACTIONS_FILE} is missing.`);
const actionsCode = stripComments(fs.readFileSync(actionsAbs, 'utf8'));

if (!/purchaseModeOf\s*\(/.test(actionsCode)) {
  problems.push(`${ACTIONS_FILE} must derive its mode with purchaseModeOf(product).`);
}
// Information-only products render no button at all, so the component must
// bail out before the action rows.
if (!/mode === 'info'\)\s*return null/.test(actionsCode)) {
  problems.push(
    `${ACTIONS_FILE} must render NO actions for purchaseMode 'info' (a quickLookOnly product).`
  );
}
if (
  !FREE_ORDER_BLOCK.test(actionsCode) ||
  !BUY_BLOCK.test(actionsCode) ||
  !NOTIFY_BLOCK.test(actionsCode)
) {
  problems.push(
    `${ACTIONS_FILE} must keep the data-purchase-block="free-order", "buy" and "notify" markers (the guard needs them to prove the actions never mix).`
  );
} else {
  const notifyStart = actionsCode.search(NOTIFY_BLOCK);
  const freeStart = actionsCode.search(FREE_ORDER_BLOCK);
  const buyStart = actionsCode.search(BUY_BLOCK);
  const freeBlock = actionsCode.slice(freeStart, buyStart > freeStart ? buyStart : undefined);
  const buyBlock = actionsCode.slice(buyStart);
  const notifyBlock = actionsCode.slice(
    notifyStart,
    freeStart > notifyStart ? freeStart : buyStart
  );

  const clashInFree = freeBlock.match(BUY_ACTIONS);
  if (clashInFree) {
    problems.push(
      `${ACTIONS_FILE}: the free-order block renders "${clashInFree[0]}" — Send Request and Request Details must never appear together.`
    );
  }
  if (FREE_ACTION.test(buyBlock)) {
    problems.push(
      `${ACTIONS_FILE}: the buy block can render Request Details — a product must have exactly one request mode.`
    );
  }
  const clashInNotify = notifyBlock.match(BUY_ACTIONS) || notifyBlock.match(FREE_ACTION);
  if (clashInNotify) {
    problems.push(
      `${ACTIONS_FILE}: the notify block renders "${clashInNotify[0]}" — a notify-only product must not offer any request action.`
    );
  }
  // Exactly one visible label per action across the whole component (the
  // detail + card layouts share the same JSX branch, so one occurrence each).
  const freeLabels = (actionsCode.match(/>\s*Request Details\s*</g) || []).length;
  const buyLabels = (actionsCode.match(/>\s*Send Request\s*</g) || []).length;
  if (freeLabels !== 1) {
    problems.push(`${ACTIONS_FILE}: expected exactly one "Request Details" label, found ${freeLabels}.`);
  }
  if (buyLabels !== 1) {
    problems.push(`${ACTIONS_FILE}: expected exactly one "Send Request" label, found ${buyLabels}.`);
  }
}

// ---- Deals exclusivity -----------------------------------------------------
const dealsRel = 'src/app/deals/page.tsx';
const dealsCode = stripComments(fs.readFileSync(path.join(root, dealsRel), 'utf8'));
if (!/isDeal/.test(dealsCode)) {
  problems.push(
    `${dealsRel} no longer filters the shared catalog on isDeal — /deals must list deals only.`
  );
}

const { products, purchaseModeOf } = loadCatalog();

// ---- Information-only pairing -------------------------------------------------
const infoWithoutFlag = products.filter(
  (p) => purchaseModeOf(p) === 'info' && p.quickLookOnly !== true
);
if (infoWithoutFlag.length > 0) {
  problems.push(
    `${infoWithoutFlag.length} product(s) in 'info' mode are not quickLookOnly: ` +
      infoWithoutFlag.map((p) => `"${p.title}"`).join(', ') +
      ' — add quickLookOnly: true or give the product a real purchase mode.'
  );
}
const flagWithoutInfo = products.filter(
  (p) => p.quickLookOnly === true && purchaseModeOf(p) !== 'info'
);
if (flagWithoutInfo.length > 0) {
  problems.push(
    `${flagWithoutInfo.length} quickLookOnly product(s) still render a purchase action: ` +
      flagWithoutInfo.map((p) => `"${p.title}" (${purchaseModeOf(p)})`).join(', ') +
      ' — set purchaseMode: "info".'
  );
}

const forbiddenDeals = products.filter(
  (p) =>
    p.isDeal === true &&
    (purchaseModeOf(p) === 'free-order' ||
      p.priceEstimated === true ||
      p.quickLookOnly === true)
);
if (forbiddenDeals.length > 0) {
  problems.push(
    `${forbiddenDeals.length} product(s) on /deals are free-order or estimated-price: ` +
      forbiddenDeals
        .map((p) => `"${p.title}" (id ${p.id}${p.priceEstimated ? ', estimated price' : ''})`)
        .join(', ') +
      ' — a deal must be buyable at a confirmed price (drop isDeal or set purchaseMode: "buy" with a real price).'
  );
}

if (problems.length > 0) {
  fail(problems.map((p) => `- ${p}`).join('\n  '));
}

console.log(
  `check-product-actions: OK — ${SURFACES.length} product surface(s) delegate to ProductActions; ` +
    'free-order and buy blocks are mutually exclusive; ' +
    `${products.filter((p) => p.isDeal === true).length} deal(s) all in buy mode; ` +
    `${products.filter((p) => p.quickLookOnly === true).length} information-only ` +
    'product(s) rendered without actions.'
);
