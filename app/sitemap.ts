import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";
import { publicRoutes } from "@/lib/public-routes.mjs";

// Built from the app/ folder at build time (see lib/public-routes.mjs).
export const dynamic = "force-static";

const LOW = new Set(["/terms", "/privacy"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return publicRoutes()
    .sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)))
    .map((r) => ({
      url: r === "/" ? `${SITE}/` : `${SITE}${r}`,
      lastModified: now,
      changeFrequency: r === "/" ? "weekly" : LOW.has(r) ? "yearly" : "monthly",
      priority: r === "/" ? 1 : LOW.has(r) ? 0.3 : 0.8,
    }));
}
