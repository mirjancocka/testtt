import type { Metadata } from "next";
import type { Settings } from "./settings-schema";
import { siteUrl } from "./format";
import { PHOTOS, ogImage, type Photo } from "./photos";

type PricedMenu = { slug: string; name: string; summary: string; price_per_person_cents: number | null; min_guests: number | null };

export function pageMetadata(opts: { title: string; description: string; path: string; noindex?: boolean; absoluteTitle?: boolean; image?: Photo }): Metadata {
  const url = `${siteUrl()}${opts.path}`;
  const img = ogImage(opts.image ?? PHOTOS.buffet);
  const image = { url: `${siteUrl()}${img.url}`, width: 1200, height: 630, alt: img.alt, type: "image/jpeg" };
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: url, languages: hreflang(url) },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: "Al Sole Catering",
      locale: "de_DE",
      type: "website",
      images: [image],
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image.url] },
    // noindex pages still pass links on (follow), so the indexed hubs keep their internal links.
    robots: opts.noindex ? { index: false, follow: true } : undefined,
  };
}

/**
 * The site is German only: each page names itself as the German version and the default.
 * Harmless for a one-language site and stops audits flagging the missing tags.
 */
export function hreflang(url: string): Record<string, string> {
  return { "de-DE": url, "x-default": url };
}

/** WebSite entity, linked to the business. No SearchAction: the site has no search page. */
export function websiteJsonLd(businessName: string) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: `${base}/`,
    name: businessName,
    inLanguage: "de-DE",
    publisher: { "@id": `${base}/#business` },
  };
}

/** LocalBusiness data built only from facts the owner has entered. */
export function localBusinessJsonLd(s: Settings, menus: PricedMenu[] = []) {
  const base = siteUrl();
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "FoodEstablishment"],
    "@id": `${base}/#business`,
    name: s.businessName,
    url: base,
    image: [`${base}/og/festsaal.jpg`, `${base}/og/buffet.jpg`, `${base}/og/fingerfoodBuffet.jpg`],
    description: "Catering mit Lieferung aus Wedel für Hochzeiten, Firmenfeiern und private Feiern in Wedel, ganz Hamburg und dem Kreis Pinneberg.",
    areaServed: s.serviceAreas.map((a) => ({ "@type": "Place", name: a.name })),
    knowsAbout: ["Catering", "Hochzeitscatering", "Firmencatering", "Fingerfood", "Buffet"],
    servesCuisine: "Mediterran",
  };
  const priced = menus.filter((m) => m.price_per_person_cents !== null);
  if (priced.length) {
    const eur = (c: number) => (c / 100).toFixed(2);
    const prices = priced.map((m) => m.price_per_person_cents!);
    const lo = Math.min(...prices), hi = Math.max(...prices);
    data.priceRange = lo === hi ? `ab ${eur(lo)} € pro Person` : `${eur(lo)}–${eur(hi)} € pro Person`;
    data.currenciesAccepted = "EUR";
    data.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: "Catering-Menüs",
      url: `${base}/catering-kosten`,
      itemListElement: priced.map((m) => ({
        "@type": "Offer",
        url: `${base}/menues`,
        itemOffered: { "@type": "Service", name: m.name, description: m.summary || undefined },
        priceCurrency: "EUR",
        price: eur(m.price_per_person_cents!),
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: eur(m.price_per_person_cents!),
          priceCurrency: "EUR",
          valueAddedTaxIncluded: true,
          unitText: "pro Person",
          ...(m.min_guests ? { eligibleQuantity: { "@type": "QuantitativeValue", minValue: m.min_guests, unitText: "Personen" } } : {}),
        },
      })),
    };
  }
  if (s.phone) data.telephone = s.phone;
  if (s.email) data.email = s.email;
  if (s.street && s.postalCode && s.city) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: s.street,
      postalCode: s.postalCode,
      addressLocality: s.city,
      addressCountry: "DE",
    };
  }
  const sameAs = [s.googleProfileUrl, s.instagram, s.facebook].filter(Boolean);
  // catering and restaurant are one business at one address
  if (s.restaurantUrl) {
    data.parentOrganization = { "@type": "Restaurant", name: s.businessName.replace(/ Catering$/i, ""), url: s.restaurantUrl, ...(data.address ? { address: data.address } : {}) };
  }
  if (sameAs.length) data.sameAs = sameAs;
  return data;
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${base}${it.path}` })),
  };
}
