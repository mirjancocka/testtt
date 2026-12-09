// Structured data (schema.org JSON-LD) and the site URL used in sitemap/robots/canonicals.
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export function JsonLd({ data }: { data: object | object[] }) {
  // JSON.stringify output with "<" escaped cannot break out of the script tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export const appJsonLd = (extra: Record<string, unknown> = {}) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Snapsolve",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web, iOS, Android",
  url: SITE,
  description: "AI homework helper: snap a math, chemistry or physics exercise and get the answer with every step explained in plain words.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free to try" },
  ...extra,
});

export const faqJsonLd = (qa: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: qa.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: SITE + x.path })),
});
