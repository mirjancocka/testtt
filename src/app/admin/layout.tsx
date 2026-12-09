import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Verwaltung", template: "%s · Verwaltung · Al Sole" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f7f2ea]">{children}</div>;
}
