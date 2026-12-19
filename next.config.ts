import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // several root layouts (site, admin, blog articles) → unmatched URLs use app/global-not-found.tsx
  experimental: {
    globalNotFound: true,
    // the send form can carry an uploaded PDF (Vercel caps requests at 4.5 MB)
    serverActions: { bodySizeLimit: "4mb" },
  },
  // menu brochures are attached to e-mails from the document page
  outputFileTracingIncludes: {
    "/admin/dokumente/[id]": ["./public/broschueren/*.pdf", "./public/angebot-fotos/*"],
    "/admin/dokumente/[id]/broschuere": ["./public/angebot-fotos/*"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Pre-launch: nothing is indexed until ALLOW_INDEXING=true is set and the site is rebuilt.
      ...(process.env.ALLOW_INDEXING === "true" ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]),
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
