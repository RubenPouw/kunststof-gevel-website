import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import localFont from "next/font/local";

import { ChatButton } from "@/components/brand/chat-button";
import { VatProvider } from "@/components/brand/vat-provider";
import { FactsStrip } from "@/components/brand/facts-strip";
import { StickyChrome } from "@/components/brand/sticky-chrome";
import { SamplePopup } from "@/components/samples/sample-popup";
import { ConsentAndGtm } from "@/components/seo/consent";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { AccountProvider } from "@/lib/account";
import { CartProvider } from "@/lib/cart";
import { SampleTrayProvider } from "@/lib/samples";
import { getWebwinkelkeurScore } from "@/lib/reviews/read";
import { organizationJsonLd } from "@/lib/seo/schema";
import { site } from "@/lib/site";
import { CLICK_CAPTURE_SCRIPT } from "@/lib/tracking/capture-script";
import { gtmDataLayerScript, gtmLoaderScript, gtmMarkupId, gtmNoscriptHtml } from "@/lib/tracking/gtm";
import { VAT_BOOT_SCRIPT, VAT_COOKIE, type VatMode } from "@/lib/vat-mode";

import "./globals.css";

export const revalidate = 3600;

const plexSans = localFont({
  variable: "--font-plex-sans",
  display: "swap",
  src: [
    { path: "../fonts/ibm-plex/IBMPlexSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex/IBMPlexSans-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex/IBMPlexSans-Bold.woff2", weight: "700", style: "normal" },
  ],
});

const plexMono = localFont({
  variable: "--font-plex-mono",
  display: "swap",
  src: [
    { path: "../fonts/ibm-plex/IBMPlexMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex/IBMPlexMono-Medium.woff2", weight: "500", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: {
    default: `${site.name}, ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  metadataBase: new URL(site.origin),
  icons: { icon: "/favicon.svg", apple: "/brand/avatar.svg" },
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: site.name,
    title: `${site.name}, ${site.tagline}`,
    description: site.description,
    url: "/",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const webwinkelkeur = await getWebwinkelkeurScore();
  const gtmId = gtmMarkupId(process.env.GTM_ID);
  const vatMode: VatMode = (await cookies()).get(VAT_COOKIE)?.value === "excl" ? "excl" : "incl";
  return (
    <html
      lang="nl"
      className={`${plexSans.variable} ${plexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: gtmDataLayerScript() }} />
        {gtmId ? <script dangerouslySetInnerHTML={{ __html: gtmLoaderScript(process.env.GTM_ID) }} /> : null}
      </head>
      <body className="flex min-h-full flex-col">
        {gtmId ? <noscript dangerouslySetInnerHTML={{ __html: gtmNoscriptHtml(gtmId) }} /> : null}
        <script dangerouslySetInnerHTML={{ __html: VAT_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CLICK_CAPTURE_SCRIPT }} />
        <svg width="0" height="0" className="absolute" aria-hidden>
          <defs>
            <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFE45C" />
              <stop offset="1" stopColor="#F5B800" />
            </linearGradient>
          </defs>
        </svg>
        <JsonLd data={organizationJsonLd()} />
        <VatProvider initial={vatMode}>
        <AccountProvider>
          <CartProvider>
            <SampleTrayProvider>
              <StickyChrome>
                <SiteHeader />
                <FactsStrip />
              </StickyChrome>
              <main className="flex-1">{children}</main>
              <SiteFooter webwinkelkeur={webwinkelkeur} />
              <ChatButton />
              <ConsentAndGtm />
              <SamplePopup />
            </SampleTrayProvider>
          </CartProvider>
        </AccountProvider>
        </VatProvider>
      </body>
    </html>
  );
}
