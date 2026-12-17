import { RootHtml } from "@/components/root-html";
import { SiteChrome } from "@/components/site-chrome";
import { rootMetadata, rootViewport } from "@/lib/root-metadata";

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootHtml>
      <SiteChrome>{children}</SiteChrome>
    </RootHtml>
  );
}
