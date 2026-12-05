/**
 * Google AdSense site loader — the exact loader snippet, one per page, same
 * publisher ID as before.
 *
 * WHY THIS IS A COMPONENT INSTEAD OF BEING IN THE ROOT LAYOUT:
 * ads may only run on screens with publisher content. The loader used to be
 * mounted in src/app/layout.tsx, which put it on /cart, /checkout, /login,
 * /register, /account, /free-order, /order-confirmation and /search — routes
 * that server-render as placeholders ("Loading…"). Google Publisher Policies
 * prohibit Google-served ads on screens without publisher-content or that are
 * under construction, so the loader is now rendered only by content routes:
 * home, about, blog, posts, Quick Look and category.
 *
 * React hoists an `async` <script src> rendered by a Server Component into
 * <head> and de-duplicates it, so the tag still lands in <head> exactly once
 * on the pages that render it. No ad units are declared here; this only loads
 * the library, exactly as before.
 */
export default function AdSenseScript() {
  return (
    <script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8171069652108687"
      crossOrigin="anonymous"
    />
  );
}
