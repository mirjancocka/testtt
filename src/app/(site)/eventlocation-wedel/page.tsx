import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { Checklist, CtaBand, FaqList, PageHero, PhotoGallery, faqJsonLd } from "@/components/sections";
import { PHOTOS, ROOM_GALLERY } from "@/lib/photos";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { telHref } from "@/lib/format";

export const metadata = pageMetadata({
  title: "Eventlocation Wedel – Feiern am Wasser",
  description:
    "Hochzeit, Geburtstag, Firmenfeier oder Trauerkaffee im Al Sole in Wedel: Räume am Wasser, Küche und Service aus einer Hand. Jetzt Termin anfragen.",
  path: "/eventlocation-wedel",
  image: PHOTOS.festsaal,
});

const FAQS = [
  { q: "Für wie viele Gäste eignen sich Ihre Räume?", a: "Das hängt von der Bestuhlung ab – gesetztes Essen, Buffet oder Stehempfang. Nennen Sie uns Ihre Gästezahl, wir sagen Ihnen, was möglich ist." },
  { q: "Ist das Essen bei einer Feier im Al Sole inklusive?", a: "Küche und Service kommen bei Feiern in unseren Räumen von uns. Was genau dazugehört, besprechen wir nach Ihrer Anfrage – Sie erhalten ein Gesamtangebot." },
  { q: "Können wir die Räume besichtigen?", a: "Ja, gern nach Absprache. Rufen Sie uns an oder schreiben Sie uns, dann vereinbaren wir einen Termin." },
];

export default async function Page() {
  const s = await getSettings();
  const address = s.street && s.postalCode && s.city ? `${s.street}, ${s.postalCode} ${s.city}` : null;
  return (
    <>
      <PageHero
        eyebrow="Eventlocation · Wedel"
        title="Feiern im Al Sole – am Wasser in Wedel"
        intro="Sie suchen einen Ort für Ihre Feier? Bei uns im Al Sole bekommen Sie Raum, Küche und Service aus einer Hand – für Hochzeit, Geburtstag, Firmenfeier oder das Beisammensein nach einem Abschied."
        image={PHOTOS.festsaal}
      >
        <Link href="/anfrage" className="btn btn-primary">Termin anfragen <IconArrow /></Link>
        {s.phone && <a href={telHref(s.phone)} className="btn btn-secondary">Anrufen: {s.phone}</a>}
      </PageHero>

      <section className="container-page mt-20 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">Alles aus einer Hand</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Ihre Feier bei uns</h2>
          <p className="mt-4 leading-relaxed text-ink-soft">
            Statt Location, Caterer und Service einzeln zu organisieren, planen Sie bei uns alles mit einem Ansprechpartner.
            Wählen Sie in der Anfrage einfach „Im Al Sole“ als Veranstaltungsort.
          </p>
          {address && (
            <p className="mt-6 rounded-2xl border border-sand bg-white p-5">
              <strong>Adresse:</strong> <span translate="no" className="notranslate">{address}</span>
            </p>
          )}
        </div>
        <Checklist
          items={[
            "Eingedeckte Tafeln oder Stehempfang – je nach Anlass",
            "Mediterrane Küche aus unserem eigenen Haus",
            "Getränke vom Aperitivo bis zum Kaffee",
            "Servicepersonal während der ganzen Feier",
            "Dekoration nach Absprache",
            "Ein Ansprechpartner von der Planung bis zum Abend",
          ]}
        />
      </section>

      <section className="container-page mt-20">
        <p className="eyebrow">Einblicke</p>
        <h2 className="mt-2 text-3xl md:text-4xl">So sieht es bei uns aus</h2>
        <div className="mt-10"><PhotoGallery photos={ROOM_GALLERY} label="Fotos unserer Räume und Feiern" /></div>
      </section>

      <section className="container-page mt-20">
        <p className="eyebrow">Anlässe</p>
        <h2 className="mt-2 text-3xl md:text-4xl">Was bei uns gefeiert wird</h2>
        <ul className="mt-8 flex flex-wrap gap-2.5">
          {[
            ["/hochzeitscatering", "Hochzeit"],
            ["/geburtstag-catering", "Geburtstag & Jubiläum"],
            ["/weihnachtsfeier-catering", "Weihnachtsfeier"],
            ["/firmencatering", "Firmenfeier"],
            ["/private-feiern", "Familienfeier"],
            ["/trauerfeier-catering", "Trauerkaffee"],
            ["/seminare-wedel", "Seminar & Workshop"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2 font-medium hover:border-terracotta hover:text-terracotta">
                {label} <span aria-hidden="true" className="text-terracotta">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-20">
        <h2 className="text-3xl md:text-4xl">Fragen zur Location</h2>
        <div className="mt-8"><FaqList items={FAQS} /></div>
      </section>

      <CtaBand title="Ihr Termin im Al Sole?" text="Fragen Sie Ihr Wunschdatum an – wir prüfen die Verfügbarkeit und schicken Ihnen ein Gesamtangebot." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Eventlocation Wedel", path: "/eventlocation-wedel" }])} />
      <JsonLd data={faqJsonLd(FAQS)} />
    </>
  );
}
