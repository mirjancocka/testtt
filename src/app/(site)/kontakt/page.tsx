import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { IconArrow } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/sections";
import { telHref, waHref } from "@/lib/format";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { PHOTOS } from "@/lib/photos";

export const metadata = pageMetadata({
  title: "Kontakt",
  description: "Kontakt zu Al Sole Catering in Wedel: Schreiben Sie uns eine Nachricht oder fragen Sie direkt ein unverbindliches Catering-Angebot an.",
  path: "/kontakt",
  image: PHOTOS.festsaal,
});

export default async function KontaktPage() {
  const s = await getSettings();
  const address = [s.street, [s.postalCode, s.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const mapsQuery = encodeURIComponent([s.businessName, s.street, s.postalCode, s.city].filter(Boolean).join(", "));

  return (
    <>
      <PageHero eyebrow="Kontakt" title="Sprechen wir über Ihr Fest" intro="Sie haben schon konkrete Pläne? Dann ist die Angebotsanfrage der schnellste Weg. Für alles andere schreiben Sie uns hier." >
        <Link href="/anfrage" className="btn btn-primary">Zur Angebotsanfrage <IconArrow /></Link>
      </PageHero>
      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1.3fr_0.7fr]">
        <section aria-labelledby="nachricht">
          <h2 id="nachricht" className="mb-6 text-3xl">Nachricht schreiben</h2>
          <ContactForm />
        </section>
        <aside aria-labelledby="direkt" className="space-y-6">
          <h2 id="direkt" className="text-3xl">Direkter Kontakt</h2>
          <dl className="space-y-5">
            {s.phone && (
              <div>
                <dt className="text-sm font-semibold uppercase tracking-widest text-ink-soft">Telefon</dt>
                <dd><a href={telHref(s.phone)} className="text-xl font-semibold text-terracotta underline-offset-4 hover:underline">{s.phone}</a></dd>
              </div>
            )}
            {s.whatsapp && (
              <div>
                <dt className="text-sm font-semibold uppercase tracking-widest text-ink-soft">WhatsApp</dt>
                <dd><a href={waHref(s.whatsapp)} rel="noopener" target="_blank" className="text-xl font-semibold text-terracotta underline-offset-4 hover:underline">Nachricht senden</a></dd>
              </div>
            )}
            {s.email && (
              <div>
                <dt className="text-sm font-semibold uppercase tracking-widest text-ink-soft">E-Mail</dt>
                <dd><a href={`mailto:${s.email}`} className="text-lg text-terracotta underline-offset-4 hover:underline">{s.email}</a></dd>
              </div>
            )}
            {address && (
              <div>
                <dt className="text-sm font-semibold uppercase tracking-widest text-ink-soft">Adresse</dt>
                <dd translate="no" className="notranslate text-lg">{address}</dd>
                <dd className="mt-1">
                  <a href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} rel="noopener" target="_blank" className="font-medium text-terracotta underline underline-offset-4">Route planen</a>
                </dd>
              </div>
            )}
            {s.openingHours.length > 0 && (
              <div>
                <dt className="text-sm font-semibold uppercase tracking-widest text-ink-soft">Erreichbarkeit</dt>
                {s.openingHours.map((h) => (
                  <dd key={h}>{h}</dd>
                ))}
              </div>
            )}
            {!s.phone && !s.email && !address && (
              <div>
                <dt className="sr-only">Hinweis</dt>
                <dd className="leading-relaxed text-ink-soft">Nutzen Sie das Formular – Ihre Nachricht erreicht uns direkt, und wir antworten per E-Mail.</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Kontakt", path: "/kontakt" }])} />
    </>
  );
}
