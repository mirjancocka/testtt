import "@fontsource-variable/fraunces/soft.css";
import "@fontsource-variable/fraunces/soft-italic.css";
import "@fontsource-variable/figtree";
import "@fontsource-variable/bodoni-moda/opsz.css";
import "@/app/globals.css";

/**
 * The <html> shell shared by the app's root layouts (site, admin, blog articles).
 * `head` is for tags that must sit in <head>, e.g. an article's JSON-LD.
 */
export function RootHtml({ children, head }: { children: React.ReactNode; head?: React.ReactNode }) {
  return (
    <html lang="de">
      {/* eslint-disable-next-line @next/next/no-head-element -- app-router root layout */}
      <head>{head}</head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
