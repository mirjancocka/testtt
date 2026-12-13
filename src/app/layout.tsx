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
    default: "Al Sole Catering – Catering mit Lieferung in Wedel & Hamburg",
    template: "%s | Al Sole Catering",
  },
  description:
    "Catering aus Wedel für Hochzeiten, Firmen und private Feiern – geliefert in Wedel, Hamburg-West und den Kreis Pinneberg. Unverbindlich anfragen.",
  applicationName: "Al Sole Catering",
  formatDetection: { telephone: false },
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
