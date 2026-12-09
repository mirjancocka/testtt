import type { NextConfig } from "next";

// Classic rendering model: the app reads the session per request; the landing page is static (revalidated).
const nextConfig: NextConfig = {
  cacheComponents: false,
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "fyyphdxeszckwpkmgltl.supabase.co" }] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
