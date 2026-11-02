import { Suspense } from "react";
import Script from "next/script";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import FloatingWhatsApp from "@/components/shared/FloatingWhatsApp";
import FloatingCartButton from "@/components/Cart/FloatingCartButton";
import CartSidebar from "@/components/Cart/CartSidebar";
import { CartProvider } from "@/context/CartContext";
import { DataProvider } from "@/context/DataContext";
import { AuthProvider } from "@/context/AuthContext";
import ErrorBoundary from "@/components/shared/ErrorBoundary";
import { PageSkeleton } from "@/components/shared/SkeletonLoader";
import "./globals.css";
import ScrollToTop from "@/components/shared/ScrollToTop";
import FacebookPixelTracker from "@/components/shared/FacebookPixelTracker";
import DynamicBranding from "@/components/shared/DynamicBranding";
import {
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "@/lib/structuredData";
import { getSiteUrl } from "@/config/site";

const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || "2146027789515528";

const SITE_URL = getSiteUrl();

export const metadata = {
  title: {
    default: "Asian Import Export Co LTD - Global Trade Solutions",
    template: "%s | Asian Import Export Co LTD",
  },
  description:
    "Leading import-export company specializing in agriculture, seafood, metals, trucks, vehicles, and wood products. Your trusted partner for international trade.",
  keywords: [
    "import export",
    "international trade",
    "agriculture products",
    "seafood export",
    "metal trading",
    "truck tires",
    "vehicle export",
    "wood products",
    "global trade",
    "Asian Import Export",
    "B2B wholesale",
    "bulk orders",
    "wholesale supplier",
  ],
  authors: [{ name: "Asian Import Export Co LTD" }],
  creator: "Asian Import Export Co LTD",
  publisher: "Asian Import Export Co LTD",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Asian Import Export Co LTD - Global Trade Solutions",
    description:
      "Leading import-export company specializing in agriculture, seafood, metals, trucks, vehicles, and wood products.",
    url: SITE_URL,
    siteName: "Asian Import Export Co LTD",
    images: [
      {
        url: "/og-image.jpg", // Add your OG image
        width: 1200,
        height: 630,
        alt: "Asian Import Export Co LTD",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Asian Import Export Co LTD - Global Trade Solutions",
    description:
      "Leading import-export company specializing in agriculture, seafood, metals, trucks, vehicles, and wood products.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code", // Add your Google Search Console verification
    // yandex: 'your-yandex-verification',
    // bing: 'your-bing-verification',
  },
};

export default function RootLayout({ children }) {
  const organizationSchema = generateOrganizationSchema();
  const websiteSchema = generateWebsiteSchema();

  return (
    <html lang="en">
      <head>
        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://www.clarity.ms" />
        <link rel="dns-prefetch" href="https://www.clarity.ms" />

        {/* Preload critical assets */}
        <link
          rel="preload"
          href="/assets/banner-bg.webp"
          as="image"
          type="image/webp"
        />
        <link rel="preload" href="/1.webp" as="image" type="image/webp" />
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        {/* Microsoft Clarity */}
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "ta1fgz6ov8");
            `,
          }}
        />
      </head>
      <body>
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        <Suspense fallback={null}>
          <FacebookPixelTracker />
        </Suspense>
        <ErrorBoundary>
          <AuthProvider>
            <DataProvider>
              <CartProvider>
                <DynamicBranding />
                <ScrollToTop />
                <Toaster position="top-center" reverseOrder={false} />
                <Navbar />
                <Suspense fallback={<PageSkeleton />}>
                  <main>{children}</main>
                </Suspense>
                <Footer />
                <FloatingWhatsApp message="Hello! I have a query." />
                <FloatingCartButton />
                <CartSidebar />
              </CartProvider>
            </DataProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
