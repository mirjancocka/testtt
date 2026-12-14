import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PriceCalculator, type CalcPackage } from "@/components/price-calculator";
import { Checklist, CtaBand, FaqList, PageHero, faqJsonLd } from "@/components/sections";
import type { Faq } from "@/lib/content";
import { euro } from "@/lib/format";
import { parseMenu } from "@/lib/menu-format";
import { CATEGORY_LABELS, getPublishedPackages, type Package } from "@/lib/packages";
import { PHOTOS } from "@/lib/photos";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Catering Kosten pro Person – Preise für Fingerfood, Buffet & Menü",
  description:
    "Was kostet Catering pro Person? Unsere Preise für Fingerfood, Buffet, Hochzeitsmenü und Lunch im Büro – mit Rechenbeispielen, Mindestgästezahl und Preisrechner. Catering aus Wedel für Hamburg und Umgebung.",
  path: "/catering-kosten",
  image: PHOTOS.buffet,
});

type Priced = Package & { price_per_person_cents: number };

/** Typical guest numbers for the worked examples, never below the package minimum. */
const EXAMPLE_GUESTS: Record<string, number> = { fingerfood: 40, buffet: 50, menue: 80, office: 15, grill: 50 };

/** "Vorspeisen-Buffet (8 Gerichte) · Warmes Buffet (5) …" or, without sections, the dishes themselves. */
function included(items: string[]): string {
  const sections = parseMenu(items);
  const dishes = (s: (typeof sections)[number]) => s.entries.filter((e) => e.kind === "dish").length;
  const titled = sections.filter((s) => s.title && dishes(s) > 0);
  const courses = titled.filter((s) => /^\d+\.\s*Gang/i.test(s.title!));
  if (courses.length >= 2 && courses.length === titled.length) {
    const names = courses.map((s) => s.title!.replace(/:$/, "").replace(/^\d+\.\s*Gang\s*[·:-]?\s*/i, "") || s.title!);
    return `${courses.length} Gänge: ${names.join(" · ")}`;
  }
  if (titled.length) {
    return sections
      .filter((s) => s.title && dishes(s) > 0)
      .map((s) => `${s.title!.replace(/:$/, "")} (${dishes(s)} ${dishes(s) === 1 ? "Gericht" : "Gerichte"})`)
      .join(" · ");
  }
  return sections.flatMap((s) => s.entries.flatMap((e) => (e.kind === "dish" ? [e.text] : []))).join(" · ");
}

function faqs(priced: Priced[]): Faq[] {
  const by = (cat: string) => priced.filter((p) => p.category === cat);
  const from = (list: Priced[]) => euro(Math.min(...list.map((p) => p.price_per_person_cents)));
  const lowest = priced.length ? from(priced) : null;
  const buffet = by("buffet");
  const menue = by("menue");
  const list = priced.map((p) => `${p.name} ab ${euro(p.price_per_person_cents)}`).join(", ");
  const out: Faq[] = [];
  if (lowest) {
    out.push({
      q: "Was kostet Catering pro Person?",
      a: `Bei uns beginnt Catering bei ${lowest} pro Person inklusive Mehrwertsteuer. Unsere Menüs im Überblick: ${list} (jeweils pro Person, inkl. MwSt.). Lieferung, Servicepersonal, Geschirr und Getränke kommen nur hinzu, wenn Sie sie wünschen – sie stehen einzeln im Angebot.`,
    });
  }
  if (buffet.length) {
    out.push({
      q: "Was kostet ein Buffet pro Person?",
      a: `Unser ${buffet[0].name} mit kalten Vorspeisen, warmen Gerichten und Dessert kostet ab ${from(buffet)} pro Person inkl. MwSt.${buffet[0].min_guests ? ` Wir bieten es ab ${buffet[0].min_guests} Personen an.` : ""}`,
    });
  }
  if (menue.length) {
    out.push({
      q: "Was kostet Hochzeitscatering?",
      a: `Unser ${menue[0].name} kostet ab ${from(menue)} pro Person inkl. MwSt. Bei 80 Gästen sind das für die Speisen ab ${euro(menue[0].price_per_person_cents * 80)}. Dazu kommen je nach Wunsch Servicepersonal, Geschirr und Getränke. Alternativ ist ein Buffet möglich.`,
    });
  }
  out.push(
    {
      q: "Sind die Preise inklusive Mehrwertsteuer?",
      a: "Ja, alle Preise auf dieser Seite sind Endpreise inklusive der gesetzlichen Mehrwertsteuer. Firmen erhalten eine Rechnung, auf der die Mehrwertsteuer je Position ausgewiesen ist.",
    },
    {
      q: "Was kostet die Lieferung?",
      a: "Das hängt von Lieferadresse und Aufwand ab. Lieferung und Anfahrt weisen wir im Angebot als eigene Position aus, damit Sie genau sehen, wofür Sie bezahlen. Sie können Ihre Feier auch direkt bei uns im Al Sole in Wedel ausrichten.",
    },
    {
      q: "Was kostet Servicepersonal?",
      a: "Servicepersonal ist optional. Wie viele Personen Sie brauchen, hängt von Gästezahl und Format ab – ein Buffet braucht weniger Personal als ein Menü am Tisch. Personal und Einsatzdauer stehen einzeln im Angebot.",
    },
    {
      q: "Gibt es eine Mindestanzahl an Gästen?",
      a: priced.some((p) => p.min_guests)
        ? `Ja, je nach Menü: ${priced.filter((p) => p.min_guests).map((p) => `${p.name} ab ${p.min_guests} Personen`).join(", ")}. Für kleinere Runden fragen Sie gern an.`
        : "Fragen Sie gern an – wir finden auch für kleinere Runden eine Lösung.",
    },
    {
      q: "Ist das Angebot verbindlich?",
      a: "Nein. Sie erhalten ein schriftliches, unverbindliches Angebot mit allen Positionen. Verbindlich wird es erst, wenn Sie es annehmen.",
    },
  );
  return out;
}

export default async function CateringKostenPage() {
  const packages = await getPublishedPackages();
  const priced = packages.filter((p): p is Priced => p.price_per_person_cents !== null);
  const calc: CalcPackage[] = priced.map((p) => ({
    slug: p.slug,
    name: p.name,
    format: CATEGORY_LABELS[p.category] ?? p.category,
    priceCents: p.price_per_person_cents,
    minGuests: p.min_guests,
  }));
  const examples = priced.map((p) => {
    const guests = Math.max(p.min_guests ?? 0, EXAMPLE_GUESTS[p.category] ?? 30);
    return { p, guests, total: p.price_per_person_cents * guests };
  });
  const faqItems = faqs(priced);
  const lowest = priced.length ? euro(Math.min(...priced.map((p) => p.price_per_person_cents))) : null;

  return (
    <>
      <PageHero
        eyebrow="Preise & Kosten"
        title="Was kostet Catering pro Person?"
        intro={
          lowest
            ? `Bei Al Sole Catering beginnen die Preise bei ${lowest} pro Person, inklusive Mehrwertsteuer. Hier finden Sie alle Menüs mit Preis, Mindestgästezahl und Rechenbeispielen – und einen Rechner für Ihre Feier.`
            : "Der Preis hängt von Format, Gästezahl und Service ab. Erzählen Sie uns von Ihrer Feier – Sie erhalten ein schriftliches, unverbindliches Angebot."
        }
        image={PHOTOS.buffet}
      >
        <a href="#rechner" className="btn btn-primary">Zum Preisrechner <IconArrow /></a>
      </PageHero>

      <div className="container-page mt-16">
        {priced.length > 0 && (
          <section aria-labelledby="preise">
            <h2 id="preise" className="text-3xl md:text-4xl">Unsere Preise pro Person</h2>
            <p className="mt-3 max-w-3xl text-lg text-ink-soft">Alle Preise sind Endpreise inklusive Mehrwertsteuer und gelten für die Speisen des jeweiligen Menüs.</p>
            <ul className="mt-8 grid gap-4 md:hidden">
              {priced.map((p) => (
                <li key={p.id} className="rounded-[var(--radius-card)] border border-sand bg-white p-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-semibold">{p.name}</p>
                    <p className="whitespace-nowrap font-display text-xl">ab {euro(p.price_per_person_cents)}</p>
                  </div>
                  <p className="text-sm text-ink-soft">
                    {CATEGORY_LABELS[p.category] ?? p.category} · pro Person{p.min_guests ? ` · ab ${p.min_guests} Personen` : ""}
                  </p>
                  <p className="mt-2 text-ink-soft">{included(p.items)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8 hidden overflow-x-auto rounded-[var(--radius-card)] border border-sand bg-white md:block">
              <table className="w-full text-left">
                <thead className="bg-linen text-sm uppercase tracking-wide text-ink-soft">
                  <tr>
                    <th scope="col" className="px-5 py-4">Menü</th>
                    <th scope="col" className="px-5 py-4">Enthalten</th>
                    <th scope="col" className="px-5 py-4 text-right">Preis pro Person</th>
                    <th scope="col" className="px-5 py-4 text-right">Mindestens</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {priced.map((p) => (
                    <tr key={p.id} className="align-top">
                      <th scope="row" className="px-5 py-4 font-semibold">
                        {p.name}
                        <span className="block text-sm font-normal text-ink-soft">{CATEGORY_LABELS[p.category] ?? p.category}</span>
                      </th>
                      <td className="px-5 py-4 text-ink-soft">{included(p.items)}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-right font-display text-xl">ab {euro(p.price_per_person_cents)}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">{p.min_guests ? `${p.min_guests} Pers.` : "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4">
              <Link href="/menues" className="font-semibold text-terracotta underline underline-offset-4">Alle Gerichte der Menüs ansehen</Link>
            </p>
          </section>
        )}

        {examples.length > 0 && (
          <section aria-labelledby="beispiele" className="mt-20">
            <h2 id="beispiele" className="text-3xl md:text-4xl">Rechenbeispiele</h2>
            <p className="mt-3 max-w-3xl text-lg text-ink-soft">So viel kosten die Speisen für typische Feiern – inklusive Mehrwertsteuer, ohne optionale Extras.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {examples.map(({ p, guests, total }) => (
                <div key={p.id} className="rounded-[var(--radius-card)] bg-linen p-6">
                  <p className="eyebrow !text-olive">{CATEGORY_LABELS[p.category] ?? p.category}</p>
                  <p className="mt-2 font-semibold">{p.name} für {guests} Gäste</p>
                  <p className="mt-3 font-display text-3xl">{euro(total)}</p>
                  <p className="mt-1 text-sm text-ink-soft">{guests} × {euro(p.price_per_person_cents)}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {calc.length > 0 && (
          <section id="rechner" aria-labelledby="rechner-titel" className="mt-20 scroll-mt-28">
            <h2 id="rechner-titel" className="text-3xl md:text-4xl">Preisrechner</h2>
            <p className="mt-3 max-w-3xl text-lg text-ink-soft">Menü wählen, Gästezahl eintragen – und mit einem Klick ein genaues Angebot anfragen.</p>
            <div className="mt-8 max-w-3xl">
              <PriceCalculator packages={calc} />
            </div>
          </section>
        )}

        <section aria-labelledby="extras" className="mt-20 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 id="extras" className="text-3xl md:text-4xl">Was kommt optional dazu?</h2>
            <p className="mt-3 text-lg text-ink-soft">
              Der Preis pro Person gilt für die Speisen. Alles Weitere wählen Sie selbst – im Angebot steht jede Position einzeln, ohne versteckte Kosten.
            </p>
            <div className="mt-6">
              <Checklist
                items={[
                  "Lieferung und Anfahrt – je nach Adresse",
                  "Aufbau des Buffets und Abholung des Equipments",
                  "Servicepersonal für Buffet oder Tischservice",
                  "Geschirr, Besteck, Gläser und Tischwäsche",
                  "Getränke",
                ]}
              />
            </div>
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl">Was bestimmt den Preis?</h2>
            <div className="mt-6">
              <Checklist
                items={[
                  "Format: Fingerfood und Lunch kosten weniger als ein Menü mit mehreren Gängen",
                  "Gästezahl: Jedes Menü hat eine Mindestanzahl an Personen",
                  "Speisenauswahl: Gerichte lassen sich tauschen und ergänzen",
                  "Service: nur liefern, liefern und aufbauen oder mit Personal",
                  "Ort: bei Ihnen in Wedel, Hamburg und Umgebung – oder bei uns im Al Sole",
                ]}
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="spartipps" className="mt-20 rounded-[var(--radius-card)] bg-linen p-6 md:p-10">
          <h2 id="spartipps" className="text-3xl md:text-4xl">So halten Sie die Kosten im Rahmen</h2>
          <ul className="mt-6 grid gap-5 md:grid-cols-2">
            <li><strong>Eigenes Geschirr nutzen:</strong> <span className="text-ink-soft">Wenn Geschirr und Gläser vor Ort vorhanden sind, brauchen Sie kein Leihgeschirr.</span></li>
            <li><strong>Fingerfood für den Empfang:</strong> <span className="text-ink-soft">Für Stehempfang oder Abendveranstaltung reichen oft kleine Happen statt einer Hauptmahlzeit.</span></li>
            <li><strong>Selbst aufbauen:</strong> <span className="text-ink-soft">Wenn Sie nur Lieferung wählen, entfallen Aufbau und Personal.</span></li>
            <li><strong>Früh anfragen:</strong> <span className="text-ink-soft">Mit genug Vorlauf können wir Menü und Mengen in Ruhe mit Ihnen planen.</span></li>
          </ul>
        </section>

        <section aria-labelledby="faq-kosten" className="mt-20 max-w-4xl">
          <h2 id="faq-kosten" className="text-3xl md:text-4xl">Häufige Fragen zu den Kosten</h2>
          <div className="mt-6">
            <FaqList items={faqItems} />
          </div>
        </section>
      </div>

      <CtaBand title="Ihr genaues Angebot" text="Sagen Sie uns Datum, Gästezahl und Ort – Sie erhalten ein schriftliches, unverbindliches Angebot mit allen Positionen." />
      <JsonLd data={faqJsonLd(faqItems)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Catering Kosten", path: "/catering-kosten" }])} />
    </>
  );
}
