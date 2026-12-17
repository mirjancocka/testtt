import type { Metadata } from "next";
import { NotFoundContent } from "@/components/not-found-content";
import { RootHtml } from "@/components/root-html";
import { SiteChrome } from "@/components/site-chrome";
import { rootMetadata } from "@/lib/root-metadata";

// The app has several root layouts (site, admin, blog articles), so unmatched URLs render here.
export const metadata: Metadata = { ...rootMetadata, title: "Seite nicht gefunden", robots: { index: false, follow: true } };

export default function GlobalNotFound() {
  return (
    <RootHtml>
      <SiteChrome>
        <NotFoundContent />
      </SiteChrome>
    </RootHtml>
  );
}
