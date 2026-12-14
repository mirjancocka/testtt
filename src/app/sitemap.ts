import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/format";
import { SERVICES, TOWNS } from "@/lib/services";

const ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/catering-hamburg", priority: 0.9, changeFrequency: "monthly" },
  { path: "/anfrage", priority: 0.9, changeFrequency: "monthly" },
  { path: "/hochzeitscatering", priority: 0.9, changeFrequency: "monthly" },
  { path: "/firmencatering", priority: 0.9, changeFrequency: "monthly" },
  { path: "/private-feiern", priority: 0.8, changeFrequency: "monthly" },
  { path: "/geburtstag-catering", priority: 0.8, changeFrequency: "monthly" },
  { path: "/weihnachtsfeier-catering", priority: 0.8, changeFrequency: "monthly" },
  { path: "/sommerfest-catering", priority: 0.8, changeFrequency: "monthly" },
  { path: "/trauerfeier-catering", priority: 0.7, changeFrequency: "monthly" },
  { path: "/eventlocation-wedel", priority: 0.8, changeFrequency: "monthly" },
  { path: "/seminare-wedel", priority: 0.8, changeFrequency: "monthly" },
  ...SERVICES.map((s) => ({ path: `/${s.slug}`, priority: 0.8, changeFrequency: "monthly" as const })),
  // Service×town and occasion×town pages are noindex and deliberately not listed.
  ...TOWNS.map((t) => ({ path: `/liefergebiet/${t.slug}`, priority: 0.6, changeFrequency: "monthly" as const })),
  { path: "/menues", priority: 0.8, changeFrequency: "weekly" },
  { path: "/catering-kosten", priority: 0.8, changeFrequency: "weekly" },
  { path: "/liefergebiet", priority: 0.7, changeFrequency: "monthly" },
  { path: "/ueber-uns", priority: 0.5, changeFrequency: "yearly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  { path: "/kontakt", priority: 0.6, changeFrequency: "yearly" },
  { path: "/impressum", priority: 0.1, changeFrequency: "yearly" },
  { path: "/datenschutz", priority: 0.1, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return ROUTES.map((r) => ({ url: `${base}${r.path === "/" ? "" : r.path}`, changeFrequency: r.changeFrequency, priority: r.priority }));
}
