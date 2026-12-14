import Link from "next/link";
import { euro } from "@/lib/format";
import { getPublishedPackages } from "@/lib/packages";
import { getSettings } from "@/lib/settings";

/**
 * "Auf einen Blick": a short, quotable summary near the top of a page – price, guests, area,
 * lead time, place and phone. Everything comes from the published menus and the site settings,
 * so it never states a fact the owner has not entered.
 */
export async function QuickFacts({ topic, categories }: { topic: string; categories?: string[] }) {
  const [settings, packages] = await Promise.all([getSettings(), getPublishedPackages()]);
  const priced = packages.filter((p) => p.price_per_person_cents !== null);
  const matching = categories?.length ? priced.filter((p) => categories.includes(p.category)) : priced;
  const shown = matching.length ? matching : priced;
  const minPrice = shown.length ? Math.min(...shown.map((p) => p.price_per_person_cents!)) : null;
  const guestCounts = shown.map((p) => p.min_guests).filter((n): n is number => n !== null);
  const minGuests = guestCounts.length ? Math.min(...guestCounts) : settings.minGuests ?? null;
  const place = settings.street && settings.city ? `${settings.street}, ${settings.postalCode ?? ""} ${settings.city}`.replace(/\s+/g, " ") : null;

  // the first category is the page's main format (e.g. the wedding menu on /hochzeitscatering)
  const lead = categories?.length ? matching.find((p) => p.category === categories[0]) : undefined;
  let summary = `${topic} von ${settings.businessName} aus Wedel`;
  if (lead) summary += `: ${lead.name} ab ${euro(lead.price_per_person_cents!)} pro Person inklusive Mehrwertsteuer`;
  else if (minPrice !== null) summary += `: ab ${euro(minPrice)} pro Person inklusive Mehrwertsteuer`;
  const leadGuests = lead ? lead.min_guests : minGuests;
  if (leadGuests) summary += `, für Feiern ab ${leadGuests} Gästen`;

  const facts: { term: string; value: React.ReactNode }[] = [];
  if (shown.length) {
    facts.push({
      term: "Preis",
      value: (
        <>
          {shown.map((p) => `${p.name} ab ${euro(p.price_per_person_cents!)}`).join(" · ")} <span className="text-ink-soft">pro Person, inkl. MwSt.</span>{" "}
          <Link href="/catering-kosten" className="font-semibold text-terracotta underline underline-offset-4">Alle Preise</Link>
        </>
      ),
    });
  }
  if (minGuests) facts.push({ term: "Gäste", value: `ab ${minGuests} Personen` });
  facts.push({ term: "Liefergebiet", value: "Wedel, ganz Hamburg und der Kreis Pinneberg" });
  if (place) facts.push({ term: "Feiern bei uns", value: `Al Sole, ${place} – Saal am Wasser` });
  if (settings.minLeadDays) facts.push({ term: "Vorlauf", value: `Anfrage mindestens ${settings.minLeadDays} Tage vor der Feier` });
  if (settings.phone) facts.push({ term: "Telefon", value: <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">{settings.phone}</a> });

  return (
    <section aria-labelledby="auf-einen-blick" className="container-page mt-12">
      <div className="rounded-[var(--radius-card)] border border-sand bg-white p-6 md:p-8">
        <h2 id="auf-einen-blick" className="eyebrow">Auf einen Blick</h2>
        <p className="mt-3 max-w-4xl text-lg leading-relaxed">
          {summary}. Wir liefern in Wedel, ganz Hamburg und den Kreis Pinneberg – oder Sie feiern bei uns im Al Sole am Wasser. Sie erhalten vorab ein schriftliches, unverbindliches Angebot.
        </p>
        <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map((f) => (
            <div key={f.term}>
              <dt className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{f.term}</dt>
              <dd className="mt-1">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
