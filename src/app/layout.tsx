import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/soft.css";
import "@fontsource-variable/fraunces/soft-italic.css";
import "@fontsource-variable/figtree";
import "@fontsource-variable/bodoni-moda/opsz.css";
import "./globals.css";
import { siteUrl } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Catering Wedel & Hamburg | Al Sole Catering",
    template: "%s | Al Sole",
  },
  description:
    "Catering aus Wedel für Hochzeiten, Firmen und private Feiern – geliefert in Wedel, ganz Hamburg und den Kreis Pinneberg. Unverbindlich anfragen.",
  applicationName: "Al Sole Catering",
  formatDetection: { telephone: false },
  // Google Search Console ownership check (GOOGLE_SITE_VERIFICATION = the content value of Google's meta tag)
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#fbf6ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
