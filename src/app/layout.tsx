import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import AnalyticsBootstrap from "@/components/AnalyticsBootstrap";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { BRAND_NAME } from "@/lib/brand";
import { SITE_URL } from "@/lib/siteUrl";
import { DEFAULT_OG_IMAGE } from "@/lib/siteOgImage";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Absolute base so Next can resolve canonical + OG URLs (silences the
  // metadataBase warning and makes sitemap/OG URLs correct).
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND_NAME} — Bangladesh's Trusted Guide to Gadgets, Reviews & Buying Guides`,
    template: `%s | ${BRAND_NAME}`,
  },
  description:
    "Gadget prices, specs and buying guides for Bangladesh. We do not sell products, and no brand pays for a verdict.",
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
    locale: "en_US",
    // Site-wide fallback card. Pages that declare their own openGraph
    // images (product/post hero photos, the homepage card) override this
    // rather than merge with it, so no page's own image is replaced.
    images: [{ ...DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      {/* The AdSense loader deliberately does NOT live here any more: a root-
          layout mount put it on /cart, /checkout, /login, /register, /account,
          /free-order, /order-confirmation and /search, which render as
          placeholders — screens AdSense forbids for ads. It is now rendered
          by the content routes only, through <AdSenseScript />. */}
      <body className="min-h-full flex flex-col">
        {/* Cart store wraps the whole app (Header badge, cards, /cart, checkout) */}
        <AuthProvider>
        <CartProvider>
          <Header />
          {/* Mobile-only bottom clearance so the fixed bottom nav bar
              (hidden at md+) never covers page content — desktop keeps
              its exact current spacing. */}
          <main className="flex-1 pb-16 md:pb-0">{children}</main>
          <Footer />
          {/* Fixed bottom nav bar — mobile only (md:hidden inside) */}
          <MobileBottomNav />
        <AnalyticsBootstrap />
        </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
