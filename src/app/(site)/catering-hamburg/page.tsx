import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { CtaBand, FaqList, faqJsonLd } from "@/components/sections";
import { Comparison, FactStrip, Promises, Reviews, Scope, ServiceHero, Steps } from "@/components/service-sections";
import { IconTruck } from "@/components/icons";
import type { Faq } from "@/lib/content";
import { siteUrl } from "@/lib/format";
import { PHOTOS } from "@/lib/photos";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { OCCASION_SERVICES, SERVICES, TOWNS, shortTown } from "@/lib/services";

export const metadata = pageMetadata({
  title: "Catering Hamburg – Lieferung in alle Stadtteile",
  description:
    "Catering in Hamburg: Fingerfood, Buffet und Menüs aus unserer Restaurantküche in Wedel – geliefert in alle Hamburger Stadtteile, von Blankenese bis Bergedorf. Jetzt unverbindlich anfragen.",
  path: "/catering-hamburg",
});

const HAMBURG = TOWNS.filter((t) => t.name.startsWith("Hamburg-"));
const NEIGHBOURS = TOWNS.filter((t) => !t.name.startsWith("Hamburg-"));
const PATH = "/catering-hamburg";

/** Hamburg's seven boroughs – public geography, all inside our delivery area. */
const BEZIRKE = [
  { name: "Altona", parts: "Ottensen, Bahrenfeld, Othmarschen, Blankenese, Rissen, Osdorf, Lurup" },
  { name: "Eimsbüttel", parts: "Eimsbüttel, Rotherbaum, Harvestehude, Stellingen, Eidelstedt, Niendorf, Schnelsen" },
  { name: "Hamburg-Mitte", parts: "Altstadt, Neustadt, HafenCity, St. Pauli, St. Georg, Hamm, Wilhelmsburg" },
  { name: "Hamburg-Nord", parts: "Winterhude, Eppendorf, Barmbek, Uhlenhorst, Fuhlsbüttel, Langenhorn" },
  { name: "Wandsbek", parts: "Wandsbek, Eilbek, Bramfeld, Rahlstedt, Volksdorf, Poppenbüttel" },
  { name: "Harburg", parts: "Harburg, Heimfeld, Neugraben-Fischbek, Wilstorf, Marmstorf" },
  { name: "Bergedorf", parts: "Bergedorf, Lohbrügge, Vier- und Marschlande" },
];

const FAQS: Faq[] = [
  {
    q: "Liefern Sie Catering in ganz Hamburg?",
    a: "Ja. Wir liefern in alle sieben Bezirke – Altona, Eimsbüttel, Hamburg-Mitte, Hamburg-Nord, Wandsbek, Harburg und Bergedorf. Den Hamburger Westen erreichen wir von Wedel aus besonders schnell; für weiter entfernte Stadtteile planen wir die Anfahrt mit ein.",
  },
  {
    q: "Woher kommt das Essen?",
    a: "Alles wird in unserer Restaurantküche im Al Sole in Wedel zubereitet und von dort zu Ihnen nach Hamburg gebracht.",
  },
  {
    q: "Welche Postleitzahlen gehören dazu?",
    a: "Alle Hamburger Postleitzahlen – 20095 bis 20539, 21029 bis 21039, 21073 bis 21149 und 22041 bis 22769. Mit dem PLZ-Check im Liefergebiet können Sie Ihre Adresse prüfen.",
  },
  {
    q: "Was kostet Catering in Hamburg?",
    a: "Das hängt von Gästezahl, Speisen, Service und Lieferadresse ab – die Anfahrt in entferntere Stadtteile ist im Angebot ausgewiesen. Sie erhalten vorab ein schriftliches, unverbindliches Angebot.",
  },
  {
    q: "Können Sie auch Servicepersonal stellen?",
    a: "Ja, auf Wunsch liefern wir nicht nur, sondern bauen auf oder bringen Servicepersonal mit. Den Umfang legen Sie im Konfigurator fest.",
  },
];

export default function CateringHamburgPage() {
  const base = siteUrl();
  return (
    <>
      <ServiceHero
        eyebrow="Catering Hamburg · alle Stadtteile"
        title="Catering für ganz Hamburg"
        intro="Von Blankenese bis Bergedorf, von Eimsbüttel bis Harburg: Wir kochen in unserer Restaurantküche in Wedel und liefern Fingerfood, Buffets und Menüs zu Ihrer Feier, Ihrem Büro oder Ihrer Location in Hamburg."
        image={PHOTOS.fingerfoodBuffet}
        primary={{ href: "/anfrage", label: "Angebot konfigurieren" }}
        secondary={{ href: "/menues", label: "Menüs ansehen" }}
      />
      <FactStrip areaCount={TOWNS.length} />

      <section className="container-page mt-20" aria-labelledby="stadtteile">
        <p className="eyebrow">Liefergebiet Hamburg</p>
        <h2 id="stadtteile" className="mt-2 text-3xl md:text-4xl">Wir liefern in alle sieben Bezirke</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BEZIRKE.map((b) => (
            <li key={b.name} className="rounded-2xl border border-sand bg-white p-5">
              <span className="block text-xl font-display">{b.name}</span>
              <span className="mt-1 block text-[0.95rem] leading-relaxed text-ink-soft">{b.parts} …</span>
            </li>
          ))}
        </ul>
        <h3 className="mt-14 text-2xl md:text-3xl">Unsere Nachbarschaft: der Hamburger Westen</h3>
        <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">
          Diese Stadtteile liegen direkt an Wedel – hier sind die Wege am kürzesten.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HAMBURG.map((t) => (
            <li key={t.slug}>
              <Link href={`/liefergebiet/${t.slug}`} className="block h-full rounded-2xl border border-sand bg-white p-5 hover:border-terracotta">
                <span className="flex items-center gap-3 text-xl font-display">
                  <IconTruck className="h-6 w-6 shrink-0 text-terracotta" />
                  Catering <span translate="no" className="notranslate">{shortTown(t)}</span>
                </span>
                <span className="mt-2 block text-[0.95rem] leading-relaxed text-ink-soft">{t.about}</span>
                <span className="mt-2 block text-sm text-ink-soft">PLZ {t.postalCodes.join(", ")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 bg-linen/70 py-20">
        <div className="container-page">
          <p className="eyebrow">Kulinarik</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Was wir nach Hamburg liefern</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <Link href={`/${s.slug}`} className="group block h-full overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-sand hover:ring-terracotta">
                  <Image src={s.image.src} alt="" placeholder="blur" sizes="(min-width: 1024px) 33vw, 100vw" className="aspect-[3/2] w-full object-cover" style={{ objectPosition: s.image.position }} />
                  <span className="block p-6">
                    <span className="block text-2xl font-display group-hover:text-terracotta">{s.name}</span>
                    <span className="mt-2 block leading-relaxed text-ink-soft">{s.pitch}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page mt-20">
        <p className="eyebrow">Anlässe</p>
        <h2 className="mt-2 text-3xl md:text-4xl">Catering für jeden Anlass in Hamburg</h2>
        <ul className="mt-8 flex flex-wrap gap-2.5">
          {OCCASION_SERVICES.map((o) => (
            <li key={o.slug}>
              <Link href={`/${o.slug}`} className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 font-medium hover:border-terracotta hover:text-terracotta">
                {o.name} <span aria-hidden="true" className="text-terracotta">→</span>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/eventlocation-wedel" className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 font-medium hover:border-terracotta hover:text-terracotta">
              Feiern im Al Sole <span aria-hidden="true" className="text-terracotta">→</span>
            </Link>
          </li>
        </ul>
      </section>

      <Promises />
      <Comparison />
      <Steps href="/anfrage" />
      <Scope />
      <Reviews />

      <section className="container-page mt-20">
        <h2 className="text-2xl md:text-3xl">Auch vor den Toren Hamburgs</h2>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
          {NEIGHBOURS.map((t) => (
            <li key={t.slug}>
              <Link href={`/liefergebiet/${t.slug}`} className="font-medium underline-offset-4 hover:text-terracotta hover:underline">
                Catering <span translate="no" className="notranslate">{shortTown(t)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-20">
        <h2 className="text-3xl md:text-4xl">Fragen zum Catering in Hamburg</h2>
        <div className="mt-8"><FaqList items={FAQS} /></div>
      </section>

      <CtaBand title="Ihre Feier in Hamburg?" text="Im Catering-Konfigurator wählen Sie Anlass, Speisen, Getränke und Service – wir melden uns mit einem unverbindlichen Angebot." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Catering Hamburg", path: PATH }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Catering Hamburg",
          serviceType: "Catering",
          url: `${base}${PATH}`,
          provider: { "@id": `${base}/#business` },
          areaServed: { "@type": "City", name: "Hamburg" },
        }}
      />
      <JsonLd data={faqJsonLd(FAQS)} />
    </>
  );
}
