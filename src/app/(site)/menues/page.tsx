import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PackageCard } from "@/components/package-card";
import { CtaBand, PageHero } from "@/components/sections";
import { getPublishedPackages } from "@/lib/packages";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { PHOTOS } from "@/lib/photos";

export const metadata = pageMetadata({
  title: "Menüs & Formate: Fingerfood, Buffet, Menü",
  description:
    "Mediterranes Catering aus Wedel: Fingerfood, Buffet, gesetzte Menüs und Lunch fürs Büro. Alle Menüs lassen sich an Ihre Wünsche und Ernährungsbedürfnisse anpassen.",
  path: "/menues",
  image: PHOTOS.vitello,
});

export default async function MenuesPage() {
  const packages = await getPublishedPackages();

  return (
    <>
      <PageHero
        eyebrow="Menüs & Formate"
        title="Was wir für Sie kochen"
        intro="Unsere Menüs sind Vorschläge, kein starres Programm: Wir passen Speisen, Mengen und Service an Ihren Anlass an – inklusive vegetarischer, veganer und allergiegerechter Alternativen."
      >
        <Link href="/anfrage" className="btn btn-primary">Individuelles Angebot <IconArrow /></Link>
        <Link href="/catering-kosten" className="btn btn-secondary">Preise & Rechenbeispiele</Link>
      </PageHero>

      <div className="container-page mt-16">
        {packages.length === 0 ? (
          <div className="mx-auto max-w-2xl rounded-[var(--radius-card)] border border-dashed border-sand bg-white p-10 text-center">
            <h2 className="text-3xl">Ihr Menü stellen wir individuell zusammen</h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-soft">
              Fingerfood, Buffet, gesetztes Menü oder Lunch fürs Büro: Erzählen Sie uns von Anlass, Gästezahl und Vorlieben – Sie erhalten einen Menüvorschlag mit Angebot.
            </p>
            <Link href="/anfrage" className="btn btn-primary mt-8">Menüvorschlag anfragen</Link>
          </div>
        ) : (
          <section aria-labelledby="menues-liste">
            <h2 id="menues-liste" className="sr-only">Unsere Menüs</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {packages.map((p) => (
                <PackageCard key={p.id} pkg={p} />
              ))}
            </div>
          </section>
        )}

        <aside className="mt-16 rounded-[var(--radius-card)] bg-linen p-6 md:p-8">
          <h2 className="text-2xl">Allergene & Zusatzstoffe</h2>
          <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">
            Rezepturen können sich je nach Saison und Ihren Wünschen ändern. Deshalb erhalten Sie mit jedem Angebot eine schriftliche Übersicht der enthaltenen Allergene und kennzeichnungspflichtigen Zusatzstoffe. Sprechen Sie uns bei Unverträglichkeiten gern direkt an.
          </p>
        </aside>
      </div>

      <CtaBand title="Nichts Passendes dabei?" text="Kein Problem – die meisten unserer Menüs entstehen im Gespräch. Sagen Sie uns, worauf Sie Lust haben." />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: "Menüs", path: "/menues" }])} />
    </>
  );
}
