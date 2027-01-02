import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SITE } from "@/lib/i18n";

// Google Analytics 4 measurement ID. Override via env in Vercel if needed.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-BMPFKJMKJT";

// AdSense publisher ID — unset until the site has an approved account.
// Mirrors components/AdSlot.tsx's gate so the loader script and the ad
// units it activates are added/removed together, with no dead script tag
// when there's nothing to serve yet.
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

// Visitors here get no analytics or ad cookies unless a consent message says
// otherwise: EEA, UK and Switzerland. AdSense's own message (Privacy &
// messaging) updates these values once the account has it switched on.
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE", "IS", "LI", "NO", "GB", "CH",
];

export const metadata: Metadata = {
  metadataBase: new URL(SITE.origin),
  // Every page-level title already appends SITE.name itself (see place,
  // guide, city, category, blog, faq, compare pages) — an identity template
  // avoids stacking "— Verified Thai" onto titles that already end with it.
  title: { default: SITE.name, template: "%s" },
  description: SITE.tagline.en,
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='22' fill='%2310b981'/%3E%3Cpath d='M28 50l16 16 32-32' fill='none' stroke='white' stroke-width='12' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
        type: "image/svg+xml",
      },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    url: SITE.origin,
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.tagline.en,
  },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.tagline.en },
  alternates: { canonical: SITE.origin },
  // Search engine verification. Replace the empty strings via Vercel env or
  // directly here once each Search Console issues a code.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFY ?? "GAMwObPs68leTEdHOldbAmJ3c-4N5qaC6Z9bcmibRd0",
    other: {
      // Naver Search Advisor — set after registering verifiedthai.com at
      // https://searchadvisor.naver.com/ (we ship a file under public/ OR a
      // meta tag — we use the meta tag flavor here).
      "naver-site-verification": process.env.NEXT_PUBLIC_NAVER_SITE_VERIFY ?? "",
    },
  },
  // Discover/AI-snippet eligibility: allow full-size image previews & full
  // snippets/video previews in Search + Discover (default caps them smaller).
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Preconnect Google's photo CDN so the first hero photo paints
            ~150ms faster. Most place pages serve from this origin. */}
        <link rel="preconnect" href="https://lh3.googleusercontent.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://lh3.googleusercontent.com" />
        {/* Same for streetview / maps photo URLs that occasionally appear */}
        <link rel="dns-prefetch" href="https://maps.googleapis.com" />
      </head>
      <body>
        {/* Google Analytics (gtag.js) — queued right away, downloaded once the page has loaded */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
              analytics_storage: 'denied', wait_for_update: 500,
              region: ${JSON.stringify(CONSENT_REGIONS)}
            });
            gtag('consent', 'default', {
              ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted',
              analytics_storage: 'granted'
            });
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}
        </Script>
        {ADSENSE_CLIENT && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
            strategy="lazyOnload"
          />
        )}
        {children}
      </body>
    </html>
  );
}
