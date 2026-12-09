import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/format";

const ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/anfrage", priority: 0.9, changeFrequency: "monthly" },
  { path: "/hochzeitscatering", priority: 0.9, changeFrequency: "monthly" },
  { path: "/firmencatering", priority: 0.9, changeFrequency: "monthly" },
  { path: "/private-feiern", priority: 0.8, changeFrequency: "monthly" },
  { path: "/menues", priority: 0.8, changeFrequency: "weekly" },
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
