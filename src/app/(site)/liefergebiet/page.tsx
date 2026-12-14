import Link from "next/link";
import { IconArrow, IconTruck } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PostcodeChecker } from "@/components/postcode-checker";
import { CtaBand, PageHero } from "@/components/sections";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { TOWNS, shortTown } from "@/lib/services";
import { PHOTOS } from "@/lib/photos";

export const metadata = pageMetadata({
  title: "Liefergebiet: Wedel, Hamburg & Kreis Pinneberg",
  description:
    "Wir liefern Catering von Wedel aus in ganz Hamburg, nach Holm, Schenefeld, Pinneberg, Uetersen und Umgebung. Prüfen Sie Ihre Postleitzahl.",
  path: "/liefergebiet",
  image: PHOTOS.buffet,
});

export default async function LiefergebietPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="Liefergebiet"
        title="Catering von Wedel aus – bis zu Ihnen"
        intro="Unsere Küche liegt in Wedel. Von hier aus beliefern wir ganz Hamburg und den Kreis Pinneberg – frisch aus unserer eigenen Küche."
      />
      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <section aria-labelledby="orte">
          <h2 id="orte" className="text-3xl md:text-4xl">Hier liefern wir regelmäßig</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {settings.serviceAreas.map((a) => (
              <li key={a.name} className="flex gap-3 rounded-2xl border border-sand bg-white p-4">
                <IconTruck className="mt-0.5 h-6 w-6 shrink-0 text-terracotta" />
                <div>
                  <p translate="no" className="notranslate font-semibold">{a.name}</p>
                  <p className="text-sm text-ink-soft">PLZ {a.postalCodes.map((c) => c.replace("-", "–")).join(", ")}</p>
                </div>
              </li>
            ))}
          </ul>
          {settings.deliveryNote && <p className="mt-6 leading-relaxed text-ink-soft">{settings.deliveryNote}</p>}
        </section>
        <section aria-labelledby="pruefen" className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-sand md:p-8">
            <h2 id="pruefen" className="text-2xl">Postleitzahl prüfen</h2>
            <p className="mt-2 text-ink-soft">Sie wissen nicht, ob Ihr Ort dazugehört? Geben Sie die PLZ des Veranstaltungsorts ein.</p>
            <div className="mt-6"><PostcodeChecker areas={settings.serviceAreas} /></div>
          </div>
          <div className="mt-6 rounded-[var(--radius-card)] bg-linen p-6">
            <h3 className="text-xl font-semibold">Lieferkosten</h3>
            <p className="mt-2 leading-relaxed text-ink-soft">
              Die Lieferkosten hängen von Entfernung, Uhrzeit und Aufwand ab und stehen transparent in Ihrem Angebot.
            </p>
          </div>
        </section>
      </div>

      <section className="container-page mt-20">
        <h2 className="text-3xl md:text-4xl">Catering in Wedel</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <p className="leading-relaxed text-ink-soft">
            In Wedel sind wir zu Hause. Ob Feier am Elbufer, Firmenevent im Gewerbegebiet oder Geburtstag im Garten in Schulau – hier sind die Wege am kürzesten.
          </p>
          <p className="leading-relaxed text-ink-soft">
            Auch Holm, Hetlingen, Haseldorf und die Haseldorfer Marsch liegen direkt vor unserer Tür. Für Hochzeiten auf dem Land planen wir Anfahrt und Aufbau gemeinsam mit Ihnen und der Location.
          </p>
        </div>
        <h2 className="mt-16 text-3xl md:text-4xl">Catering in Hamburg</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <p className="leading-relaxed text-ink-soft">
            Rissen, Sülldorf, Blankenese und Iserbrook erreichen wir in wenigen Minuten. Weiter Richtung Stadt beliefern wir Osdorf, Nienstedten, Othmarschen, Groß Flottbek, Ottensen und Altona – für Büros ebenso wie für private Feiern.
          </p>
          <p className="leading-relaxed text-ink-soft">
            Und auch darüber hinaus: Wir liefern in ganz Hamburg – von Eimsbüttel, Winterhude und der HafenCity bis Wandsbek, Harburg und Bergedorf. <Link href="/catering-hamburg" className="font-semibold text-terracotta underline underline-offset-4">Mehr zum Catering in Hamburg</Link>.
          </p>
        </div>
        <h2 className="mt-16 text-3xl md:text-4xl">Catering im Kreis Pinneberg</h2>
        <p className="mt-6 max-w-3xl leading-relaxed text-ink-soft">
          Schenefeld, Halstenbek, Rellingen, Pinneberg, Appen, Moorrege und Uetersen gehören zu unserem regelmäßigen Liefergebiet. Ob Firmen-Lunch in Pinneberg oder Familienfeier in Uetersen – fragen Sie unverbindlich an.
        </p>
        <h2 id="orte-seiten" className="mt-16 text-3xl md:text-4xl">Catering-Angebote nach Ort</h2>
        <ul aria-labelledby="orte-seiten" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOWNS.map((t) => (
            <li key={t.slug}>
              <Link href={`/liefergebiet/${t.slug}`} className="flex items-center justify-between gap-3 rounded-2xl border border-sand bg-white p-4 font-medium hover:border-terracotta">
                <span>Catering <span translate="no" className="notranslate">{shortTown(t)}</span></span>
                <span aria-hidden="true" className="text-terracotta">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/anfrage" className="btn btn-primary mt-10">Angebot für meinen Ort anfragen <IconArrow /></Link>
      </section>

      <CtaBand title="Ihr Ort ist dabei?" text="Dann fehlen nur noch Datum und Gästezahl." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Liefergebiet", path: "/liefergebiet" }])} />
    </>
  );
}
