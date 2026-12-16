import type { Metadata, Viewport } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import { brand } from "@/brand";
import { displayFont, textFont } from "@/fonts";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Cursor } from "@/components/Cursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Providers } from "@/components/Providers";
import { OverflowHints } from "@/components/OverflowHints";

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: brand.product,
    template: `%s | ${brand.name}`,
  },
  description: brand.description,
  openGraph: {
    title: brand.product,
    description: brand.description,
    type: "website",
    siteName: brand.name,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "First-semester physics, worked out." }],
  },
  twitter: { card: "summary_large_image" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: brand.product,
  alternateName: brand.name,
  url: brand.url,
  description: brand.description,
  inLanguage: "en",
};

export const viewport: Viewport = {
  themeColor: "#eef0ea",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${displayFont.variable} ${textFont.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Providers>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <Cursor />
          <SmoothScroll />
          <OverflowHints />
        </Providers>
      </body>
    </html>
  );
}
