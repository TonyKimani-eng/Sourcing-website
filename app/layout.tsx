import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { AuthProvider } from "@/components/Auth";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { siteContent } from "@/data/site";

const gaMeasurementId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "G-MBHVC43B7G";

// Set NEXT_PUBLIC_SITE_URL to the live address (e.g. https://teekay.co.ke) so
// link previews on WhatsApp, Facebook and X show the share image.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteContent.meta.title,
  description: siteContent.meta.description,
  applicationName: siteContent.brand.name,
  openGraph: {
    type: "website",
    siteName: siteContent.brand.name,
    title: siteContent.meta.title,
    description: siteContent.meta.description,
    locale: "en_KE"
  },
  twitter: {
    card: "summary_large_image",
    title: siteContent.meta.title,
    description: siteContent.meta.description
  }
};

export const viewport: Viewport = {
  themeColor: "#031426"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
          <RevealOnScroll />
          <GoogleAnalytics measurementId={gaMeasurementId} />
        </AuthProvider>
      </body>
    </html>
  );
}
