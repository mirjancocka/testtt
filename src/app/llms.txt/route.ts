import { getArticles } from "@/lib/articles";
import { euro, siteUrl } from "@/lib/format";
import { parseMenu } from "@/lib/menu-format";
import { CATEGORY_LABELS, getPublishedPackages } from "@/lib/packages";
import { OCCASION_NAV, SERVICES, TOWNS } from "@/lib/services";
import { getSettings } from "@/lib/settings";

export const revalidate = 3600;

/**
 * /llms.txt – a plain overview of the business for AI assistants and crawlers (llmstxt.org).
 * Built from the same settings and menus as the site, so it never says more than the pages do.
 */
export async function GET() {
  const [s, packages, articles] = await Promise.all([getSettings(), getPublishedPackages(), getArticles().catch(() => [])]);
  const base = siteUrl();
  const priced = packages.filter((p) => p.price_per_person_cents !== null);
  const address = s.street && s.postalCode && s.city ? `${s.street}, ${s.postalCode} ${s.city}` : null;
  const lines: string[] = [];
  const add = (...l: string[]) => lines.push(...l);

  add(`# ${s.businessName}`, "");
  add(
    `> ${s.businessName} ist der Catering-Service des Restaurants Al Sole in Wedel bei Hamburg. ` +
      "Wir liefern Fingerfood, mediterrane Buffets und Menüs für Hochzeiten, Geburtstage, Firmen- und Weihnachtsfeiern " +
      "in Wedel, ganz Hamburg und den Kreis Pinneberg – oder Gäste feiern bei uns im Saal am Wasser.",
    "",
  );

  add("## Kontakt & Fakten", "");
  if (address) add(`- Adresse: ${address}`);
  if (s.phone) add(`- Telefon: ${s.phone}`);
  if (s.email) add(`- E-Mail: ${s.email}`);
  add(`- Website: ${base}`);
  if (s.restaurantUrl) add(`- Restaurant: ${s.restaurantUrl}`);
  if (s.legalName) add(`- Betreiber: ${s.legalName}${s.owner ? ` (${s.owner})` : ""}`);
  add(`- Liefergebiet: ${s.serviceAreas.map((a) => a.name).join(", ")}`);
  if (s.deliveryNote) add(`- Hinweis zur Lieferung: ${s.deliveryNote}`);
  if (s.minLeadDays) add(`- Vorlauf: Anfrage mindestens ${s.minLeadDays} Tage vor der Feier`);
  add("- Angebot: schriftlich und unverbindlich, alle Preise inklusive Mehrwertsteuer");
  add("");

  if (priced.length) {
    add("## Menüs und Preise pro Person (inkl. MwSt.)", "");
    for (const p of priced) {
      const sections = parseMenu(p.items)
        .map((sec) => sec.title?.replace(/:$/, ""))
        .filter(Boolean);
      add(
        `- ${p.name} (${CATEGORY_LABELS[p.category] ?? p.category}): ab ${euro(p.price_per_person_cents!)} pro Person` +
          (p.min_guests ? `, ab ${p.min_guests} Personen` : "") +
          (p.summary ? `. ${p.summary}` : "") +
          (sections.length ? ` Enthalten: ${sections.join(", ")}.` : ""),
      );
    }
    add("", "Lieferung, Aufbau, Servicepersonal, Geschirr und Getränke sind optional und stehen einzeln im Angebot.", "");
  }

  add("## Wichtige Seiten", "");
  add(`- [Catering anfragen](${base}/anfrage): Anfrage in wenigen Schritten, unverbindliches Angebot`);
  add(`- [Catering Kosten](${base}/catering-kosten): Preise pro Person, Rechenbeispiele, Preisrechner`);
  add(`- [Menüs](${base}/menues): alle Menüs mit Gerichten`);
  add(`- [Eventlocation Wedel](${base}/eventlocation-wedel): Feiern im Al Sole am Wasser`);
  add(`- [Seminare & Workshops](${base}/seminare-wedel)`);
  add(`- [Catering Hamburg](${base}/catering-hamburg)`);
  add(`- [Liefergebiet](${base}/liefergebiet)`);
  add(`- [Häufige Fragen](${base}/faq)`);
  add(`- [Kontakt](${base}/kontakt)`);
  add("");

  add("## Anlässe", "");
  for (const o of OCCASION_NAV) add(`- [${o.label}](${base}${o.href})`);
  add("");

  add("## Catering-Arten", "");
  for (const sv of SERVICES) add(`- [${sv.name}](${base}/${sv.slug})`);
  add("");

  add("## Orte", "");
  for (const t of TOWNS) add(`- [Catering in ${t.name}](${base}/liefergebiet/${t.slug})`);
  add("");

  if (articles.length > 0) {
    add("## Blog", "");
    for (const a of articles.slice(0, 30)) add(`- [${a.title ?? a.slug}](${base}/blog/${a.slug})${a.meta_description ? `: ${a.meta_description}` : ""}`);
    add("");
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" },
  });
}
