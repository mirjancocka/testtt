import type { Metadata } from "next";
import { RootHtml } from "@/components/root-html";
import { rootMetadata, rootViewport } from "@/lib/root-metadata";

export const metadata: Metadata = {
  ...rootMetadata,
  title: { default: "Verwaltung", template: "%s · Verwaltung · Al Sole" },
  robots: { index: false, follow: false },
};
export const viewport = rootViewport;

export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <RootHtml>
      <div className="min-h-screen bg-[#f7f2ea]">{children}</div>
    </RootHtml>
  );
}
