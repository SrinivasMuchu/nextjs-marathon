import "./globals.css";
import Script from "next/script";
import { Inter, Roboto } from "next/font/google";
import ToastProvider from "@/Components/CommonJsx/ReactToastify";
import CreateLocalStorage from "@/Components/CommonJsx/CreateLocalStorage";
import ContextWrapper from "@/Components/CommonJsx/ContextWrapper";
import FloatingButton from "@/Components/CommonJsx/FloatingButton";
import FeedbackHost from "@/Components/Feedback/FeedbackHost";
import PushNotificationClickTracker from "@/Components/CommonJsx/PushNotificationClickTracker";
import HomeTopNav from "@/Components/HomePages/HomepageTopNav/HomeTopNav";
import { PricingProvider } from "@/Components/Pricing/PricingProvider";
import { getConverterPricingForRender } from "@/lib/converterPricingServer";
import { fetchTechDrawPriceDisplay } from "@/api/cadDrawingPipelineApi";
import AnnouncementBanner from "@/Components/HomePages/AnnouncementBanner/AnnouncementBanner";
import { CadFormProvider } from "@/Components/CadServicePages/CadFormContext";
import { ASSET_PREFIX_URL, GOOGLE_ADSENSE_CLIENT_ID } from "@/config";
import AdSenseScript from "@/Components/CommonJsx/Adsense/AdSenseScript";



const inter = Inter({ 
  subsets: ["latin"], 
  variable: "--font-inter",
  display: "swap",
  preload: true,
  adjustFontFallback: true, // Reduces layout shift with fallback font metrics
});

// Load Roboto with font-display: swap to prevent MUI from loading it from Google Fonts CDN
const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto',
  adjustFontFallback: true,
});

const GA_TRACKING_ID = "G-6P47TN4FMC";
const BASE_URL = "https://marathon-os.com";
const ORG_ID = `${BASE_URL}/#organization`;
// Official square brand mark (same asset used before for Organization / OG).
const ORG_LOGO_URL = `${ASSET_PREFIX_URL}logo-1.png`;

// Official profiles only. Add X / YouTube / GitHub here when Marathon OS accounts exist.
const ORGANIZATION_SAME_AS = [
  "https://www.linkedin.com/company/marathon-os",
];

// A raw og:url in <head> is not part of the Metadata API merge, so it stayed
// on every page (and disagreed with pages that set openGraph.url). "./" resolves
// to the current path on the canonical host. A page openGraph object replaces this.
export const metadata = {
  metadataBase: new URL(BASE_URL),
  icons: {
    icon: [
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/favicon-192.png", sizes: "192x192", type: "image/png" }],
    shortcut: "/favicon-48.png",
  },
  openGraph: {
    url: "./",
    type: "website",
    siteName: "Marathon OS",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Marathon OS",
  url: `${BASE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: ORG_LOGO_URL,
    width: 210,
    height: 211,
  },
  image: ORG_LOGO_URL,
  description:
    "Marathon OS is an online CAD platform to convert, view and draw engineering files in the browser — STEP, STL, 3MF, IGES, OBJ, 3DM, DXF, DWG and more.",
  sameAs: ORGANIZATION_SAME_AS,
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "invite@marathon-os.com",
      telephone: "+91-9899032961",
      areaServed: "Worldwide",
      availableLanguage: ["English"],
      url: `${BASE_URL}/contact-us`,
    },
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${BASE_URL}/#website`,
  name: "Marathon OS",
  url: `${BASE_URL}/`,
  description:
    "Convert, view and draw CAD files online with Marathon OS — 11 formats, free 3D viewers, BOM extraction and STEP to 2D drawings.",
  publisher: { "@id": ORG_ID },
  inLanguage: "en-US",
};

function buildWebApplicationJsonLd({ currency, singlePrice, drawingPrice }) {
  const offers = [
    {
      "@type": "Offer",
      name: "First 2 file conversions",
      price: "0",
      priceCurrency: currency,
    },
  ];
  if (Number(singlePrice) > 0) {
    offers.push({
      "@type": "Offer",
      name: "Single conversion download",
      price: String(singlePrice),
      priceCurrency: currency,
    });
  }
  if (Number(drawingPrice) > 0) {
    offers.push({
      "@type": "Offer",
      name: "STEP to 2D drawing set",
      price: String(drawingPrice),
      priceCurrency: currency,
    });
  }
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Marathon OS",
    url: `${BASE_URL}/`,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any (web browser)",
    description:
      "Online CAD tools to convert STEP, STL, 3MF, IGES, OBJ, 3DM, BREP, PLY, OFF, DXF and DWG files, view CAD models in 3D, extract a BOM and turn STEP models into 2D drawings.",
    offers,
    publisher: { "@id": ORG_ID },
  };
}

export default async function RootLayout({ children }) {
  // Seed site-wide PricingProvider + JSON-LD from admin APIs (converter cached 5 min).
  const { pricingInfo, singlePrice, currency } = await getConverterPricingForRender();
  const drawingPrices = await fetchTechDrawPriceDisplay();
  const jsonLdData = buildWebApplicationJsonLd({
    currency: currency || drawingPrices?.currency || "USD",
    singlePrice,
    drawingPrice: drawingPrices?.total,
  });

  return (
    <html lang="en" > 
      <head>
        {/* Third-party origins only — preconnect to your own domain is wasted. */}
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        <meta property="og:locale" content="en_US" />
        <meta name="google-adsense-account" content={GOOGLE_ADSENSE_CLIENT_ID} />

        <Script
          id="strip-feedback-token"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
      (function () {
        try {
          var url = new URL(window.location.href);
          if (!url.searchParams.has("t")) return;
          if (url.pathname.indexOf("/feedback/rate") === 0) {
            sessionStorage.setItem("feedback_rate_t", url.searchParams.get("t") || "");
            var star = url.searchParams.get("r");
            if (star) sessionStorage.setItem("feedback_rate_r", star);
            var src = url.searchParams.get("s");
            if (src) sessionStorage.setItem("feedback_rate_s", src);
          }
          url.searchParams.delete("t");
          var next = url.pathname + (url.search ? url.search : "") + url.hash;
          history.replaceState(history.state, "", next);
        } catch (e) {}
      })();
    `,
          }}
        />

        {/*
          Tracking runs only on the live site. testing.marathon-os.com, OVH hosts and
          localhost load neither GA4 nor Clarity, so test sessions and test payments
          stay out of the live projects. Keep this list in sync with TRACKING_HOSTS
          in common.helper.js.
        */}
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
      (function () {
        var h = window.location.hostname;
        if (h !== "marathon-os.com" && h !== "www.marathon-os.com") return;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function(){dataLayer.push(arguments);};
        gtag('js', new Date());
        var loc = new URL(window.location.href);
        loc.searchParams.delete('t');
        gtag('config', '${GA_TRACKING_ID}', {
          page_path: loc.pathname,
          page_location: loc.origin + loc.pathname + loc.search + loc.hash,
        });
        function load() {
          var s = document.createElement('script');
          s.async = true;
          s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}';
          document.head.appendChild(s);
        }
        if (document.readyState === 'complete') load();
        else window.addEventListener('load', load);
      })();
    `,
          }}
        />

        {/*
          Clarity stub is installed immediately so early custom events queue; the
          network tag loads after idle or first interaction (HOME-04 deferral).
        */}
        <Script
          id="microsoft-clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
    (function (h) {
      if (h !== "marathon-os.com" && h !== "www.marathon-os.com") return;
      var c = window, l = document, a = "clarity", r = "script", i = "rmu78moi7c";
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      var loaded = false;
      var idleTimer = null;
      var events = ["pointerdown", "keydown", "scroll", "touchstart"];
      function load() {
        if (loaded) return;
        loaded = true;
        for (var n = 0; n < events.length; n++) {
          window.removeEventListener(events[n], load, true);
        }
        if (idleTimer != null) {
          if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleTimer);
          else clearTimeout(idleTimer);
        }
        var t = l.createElement(r);
        t.async = 1;
        t.src = "https://www.clarity.ms/tag/" + i;
        var y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
      }
      for (var e = 0; e < events.length; e++) {
        window.addEventListener(events[e], load, { capture: true, once: true, passive: true });
      }
      if (typeof window.requestIdleCallback === "function") {
        idleTimer = window.requestIdleCallback(load, { timeout: 4000 });
      } else {
        idleTimer = setTimeout(load, 3500);
      }
    })(window.location.hostname);
    `,
          }}
        />
        {/* Organization / WebSite / WebApplication JSON-LD in initial HTML for crawlers */}
        <script
          id="json-ld-organization"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          id="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
        />
        <script
          id="json-ld-website"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />

      </head>

      <body className={`${inter.variable} ${roboto.variable}`}>
        <ToastProvider />
        <CreateLocalStorage />
        <AdSenseScript />
        <ContextWrapper>
          <CadFormProvider>
            <div className="siteStickyHeader">
              <AnnouncementBanner />
              <HomeTopNav />
            </div>
            <main role="main">
              <PricingProvider pricingInfo={pricingInfo} drawingPrices={drawingPrices}>
                {children}
              </PricingProvider>
            </main>
            <FloatingButton />
            <PushNotificationClickTracker />
            <FeedbackHost />
          </CadFormProvider>
        </ContextWrapper>
      </body>
    </html>
  );
}
