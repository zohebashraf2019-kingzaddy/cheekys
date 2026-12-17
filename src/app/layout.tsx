import type { Metadata, Viewport } from "next";
import "@fontsource/great-vibes/400.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/poppins/300.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "./globals.css";
import Script from "next/script";
import { business } from "@/config/business";
import { StoreProvider } from "@/lib/store";
import Header, { FloatingButtons } from "@/components/Header";
import Footer from "@/components/Footer";
import { DemoBar } from "@/components/ui";

const title = "Cheeky's Glam House | Gel Nails & Tooth Gems in Spanish Springs, NV";
const description =
  "Book gel manicures, pedicures, Gel-X extensions, custom nail art and tooth gems with Cindi at Cheeky's Glam House in Spanish Springs, serving Sparks and Reno, Nevada.";

export const metadata: Metadata = {
  metadataBase: new URL(business.siteUrl),
  title: { default: title, template: "%s | Cheeky's Glam House" },
  description,
  keywords: [
    "Nail technician Spanish Springs NV", "Gel nails Sparks NV", "Nail salon Spanish Springs", "Gel-X extensions Reno",
    "Manicures Sparks Nevada", "Pedicures Spanish Springs", "Tooth gems Reno NV", "Custom nail art Sparks",
    "Gel manicure near me", "Independent nail technician Reno", "Beauty studio Spanish Springs",
  ],
  openGraph: {
    type: "website", url: "/", siteName: business.name, title, description,
    images: [{ url: "/og.jpg", width: 1200, height: 800, alt: "Cheeky's Glam House Service Menu" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  icons: { icon: "/favicon.png", apple: "/apple-icon.png" },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#0B080D", width: "device-width", initialScale: 1 };

// Only verified information — no street address, hours or ratings until confirmed.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "NailSalon",
  name: business.name,
  url: business.siteUrl,
  image: `${business.siteUrl}/og.jpg`,
  logo: `${business.siteUrl}/images/wordmark-email.png`,
  slogan: business.tagline,
  founder: { "@type": "Person", name: business.displayName, jobTitle: "Licensed Nail Technician" },
  address: { "@type": "PostalAddress", addressLocality: "Spanish Springs", addressRegion: "NV", addressCountry: "US" },
  areaServed: ["Spanish Springs, NV", "Sparks, NV", "Reno, NV"],
  sameAs: [business.instagram.url, business.facebook.url],
  ...(process.env.NEXT_PUBLIC_PHONE_CONFIRMED === "true" ? { telephone: business.phone.tel } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-hot focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <StoreProvider>
          <DemoBar />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <FloatingButtons />
        </StoreProvider>
        {ga && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}</Script>
          </>
        )}
      </body>
    </html>
  );
}
