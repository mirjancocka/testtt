import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

// Public marketing pages are indexable; the logged-in app, API and one-time links are not.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/auth/", "/solve", "/history", "/practice", "/subjects", "/account", "/pricing", "/dashboard", "/s/", "/reset"] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
