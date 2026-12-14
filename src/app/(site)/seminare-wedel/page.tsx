import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { CtaBand, FaqList, PhotoGallery, faqJsonLd } from "@/components/sections";
import { Reviews, ServiceHero, Steps } from "@/components/service-sections";
import { telHref } from "@/lib/format";
import { PHOTOS } from "@/lib/photos";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMetadata({
  title: "Seminarraum Wedel – Seminare mit Mittagessen",
  description:
    "Seminar, Schulung oder Workshop im Al Sole in Wedel: Raum am Wasser, Kaffee zum Ankommen und auf Wunsch ein mediterranes Mittagessen. Jetzt unverbindlich anfragen.",
  path: "/seminare-wedel",
  image: PHOTOS.festsaal,
});

const ANFRAGE = "/anfrage?anlass=tagung&ort=al-sole";

const PACKAGES = [
  {
    title: "Nur Raum",
    text: "Sie bringen Ihr Programm mit, wir stellen den Raum. Getränke nach Bedarf.",
    items: ["Raum für Ihr Seminar", "Wasser & Softdrinks auf Wunsch", "Kaffee & Tee auf Wunsch"],
  },
  {
    title: "Raum + Mittagessen",
    text: "Der Klassiker für Tagesseminare: konzentriert arbeiten, mittags gemeinsam gut essen.",
    items: ["Raum für Ihr Seminar", "Kaffee & Tee zum Ankommen", "Mediterranes Mittagessen", "Vegetarische & vegane Alternativen"],
    highlight: true,
  },
  {
    title: "Ganztags versorgt",
    text: "Vom ersten Kaffee bis zum Nachmittag – damit Ihre Gruppe sich um nichts kümmern muss.",
    items: ["Raum für Ihr Seminar", "Kaffee & Tee den ganzen Tag", "Mediterranes Mittagessen", "Kaffee & Kuchen am Nachmittag"],
  },
];

const FAQS = [
  { q: "Ist das Mittagessen Pflicht?", a: "Nein. Sie können den Raum auch ohne Essen anfragen und Getränke oder Mittagessen nach Bedarf dazubuchen." },
  { q: "Für wie viele Teilnehmende ist Platz?", a: "Das hängt von der Bestuhlung ab – Reihen, U-Form oder Gruppentische. Nennen Sie uns Ihre Teilnehmerzahl, wir sagen Ihnen, was möglich ist." },
  { q: "Welche Technik ist vorhanden?", a: "Schreiben Sie uns in der Anfrage, was Sie brauchen – etwa Beamer, Leinwand, Flipchart oder WLAN. Wir klären vorab, was vor Ort vorhanden ist und was Sie mitbringen sollten." },
  { q: "Bekommen wir eine Rechnung auf die Firma?", a: "Ja, Sie erhalten eine Rechnung mit ausgewiesener Mehrwertsteuer an Ihre Firmenadresse." },
  { q: "Können wir den Termin vorher besichtigen?", a: "Gern nach Absprache. Rufen Sie uns an oder schreiben Sie uns, dann vereinbaren wir einen Termin." },
];

export default async function Page() {
  const s = await getSettings();
  const address = s.street && s.postalCode && s.city ? `${s.street}, ${s.postalCode} ${s.city}` : null;
  return (
    <>
      <ServiceHero
        eyebrow="Eventlocation · Seminare & Workshops"
        title="Seminare im Al Sole – mit Mittagessen am Wasser"
        intro="Schulung, Workshop, Teamtag oder Kundenseminar: Bei uns in Wedel arbeiten Sie in ruhiger Atmosphäre am Wedeler Strandbad – und mittags wartet auf Wunsch ein mediterranes Essen aus unserer Küche."
        image={PHOTOS.festsaal}
        primary={{ href: ANFRAGE, label: "Seminar anfragen" }}
        secondary={{ href: "/eventlocation-wedel", label: "Zur Eventlocation" }}
      />

      <section className="container-page mt-20" aria-labelledby="pakete">
        <p className="eyebrow">Ihr Seminartag</p>
        <h2 id="pakete" className="mt-2 max-w-3xl text-3xl md:text-5xl">Raum allein oder mit Verpflegung – Sie entscheiden</h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">Drei Beispiele, wie ein Seminartag bei uns aussehen kann. Alles lässt sich frei kombinieren – Preise nennen wir Ihnen im Angebot.</p>
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {PACKAGES.map((p) => (
            <li key={p.title} className={`flex flex-col rounded-[var(--radius-card)] p-7 ${p.highlight ? "bg-ink text-cream" : "border border-sand bg-white"}`}>
              {p.highlight && <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#f6cf8f]">Beliebt</p>}
              <h3 className="mt-1 text-3xl">{p.title}</h3>
              <p className={`mt-2 leading-relaxed ${p.highlight ? "text-cream/80" : "text-ink-soft"}`}>{p.text}</p>
              <ul className={`mt-5 space-y-2 border-t pt-5 ${p.highlight ? "border-cream/15" : "border-sand"}`}>
                {p.items.map((it) => (
                  <li key={it} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron" />
                    {it}
                  </li>
                ))}
              </ul>
              <Link href={ANFRAGE} className={`btn mt-auto self-start ${p.highlight ? "btn-light" : "btn-secondary"} !mt-7`}>Anfragen <span className="sr-only">: {p.title}</span></Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-24 bg-linen/70 py-20">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow">Mittagessen</p>
            <h2 className="mt-2 text-3xl md:text-4xl">Die Mittagspause, auf die sich alle freuen</h2>
            <p className="mt-4 leading-relaxed text-ink-soft">
              Statt belegter Brötchen gibt es mediterrane Küche aus dem Al Sole: Pasta, Salate, Antipasti oder ein warmes Hauptgericht –
              als Buffet oder serviert. Leicht genug für einen konzentrierten Nachmittag, gut genug, dass man darüber spricht.
            </p>
            <p className="mt-4 leading-relaxed text-ink-soft">Vegetarische, vegane und allergiegerechte Alternativen planen wir nach Ihren Angaben mit ein.</p>
          </div>
          <PhotoGallery photos={[PHOTOS.vitello, PHOTOS.lachstatar, PHOTOS.buffet, PHOTOS.dessert, PHOTOS.miniBurgerCaprese]} label="Beispiele für das Mittagessen" />
        </div>
      </section>

      <section className="container-page mt-24 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div>
          <p className="eyebrow">Gut zu wissen</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Planen Sie Ihr Seminar mit uns</h2>
          <dl className="mt-8 space-y-6">
            <div className="border-l-4 border-saffron pl-5">
              <dt className="text-xl font-semibold">Teilnehmerzahl & Bestuhlung</dt>
              <dd className="mt-1 text-ink-soft">Reihen, U-Form oder Gruppentische – sagen Sie uns, wie Sie arbeiten möchten.</dd>
            </div>
            <div className="border-l-4 border-saffron pl-5">
              <dt className="text-xl font-semibold">Technik</dt>
              <dd className="mt-1 text-ink-soft">Nennen Sie uns Ihren Bedarf; wir klären vorab, was vor Ort vorhanden ist.</dd>
            </div>
            <div className="border-l-4 border-saffron pl-5">
              <dt className="text-xl font-semibold">Zeiten</dt>
              <dd className="mt-1 text-ink-soft">Beginn, Mittagspause und Ende stimmen wir mit Ihnen ab – das Essen steht pünktlich bereit.</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-sand">
          <h3 className="text-2xl">So finden Sie uns</h3>
          {address && <p translate="no" className="notranslate mt-3 text-lg">{address}</p>}
          <p className="mt-2 text-ink-soft">Direkt am Wedeler Strandbad an der Elbe.</p>
          {s.phone && <a href={telHref(s.phone)} className="btn btn-secondary mt-6">Anrufen: {s.phone}</a>}
          <Link href={ANFRAGE} className="btn btn-primary mt-3 w-full sm:w-auto">Seminar anfragen <IconArrow /></Link>
        </div>
      </section>

      <Steps href={ANFRAGE} />
      <Reviews />

      <section className="container-page mt-24">
        <h2 className="text-3xl md:text-4xl">Fragen zu Seminaren im Al Sole</h2>
        <div className="mt-8"><FaqList items={FAQS} /></div>
      </section>

      <CtaBand title="Ihr nächstes Seminar am Wasser?" text="Nennen Sie uns Datum, Teilnehmerzahl und ob Sie Mittagessen möchten – Sie erhalten ein unverbindliches Angebot." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Eventlocation Wedel", path: "/eventlocation-wedel" }, { name: "Seminare", path: "/seminare-wedel" }])} />
      <JsonLd data={faqJsonLd(FAQS)} />
    </>
  );
}
