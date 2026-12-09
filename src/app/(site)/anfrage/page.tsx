import { QuoteForm } from "@/components/quote-form";
import { OCCASIONS } from "@/lib/enquiry-schema";
import { telHref } from "@/lib/format";
import { getPublishedPackages } from "@/lib/packages";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMetadata({
  title: "Catering-Angebot anfragen",
  description: "In drei Schritten zum unverbindlichen Catering-Angebot: Anlass, Datum, Gästezahl und Wünsche angeben – wir melden uns persönlich.",
  path: "/anfrage",
});

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function AnfragePage({ searchParams }: { searchParams: SP }) {
  const [settings, packages, sp] = await Promise.all([getSettings(), getPublishedPackages(), searchParams]);
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const occasion = OCCASIONS.some((o) => o.value === one("anlass")) ? one("anlass") : "";
  const plz = /^\d{5}$/.test(one("plz")) ? one("plz") : "";
  const menue = packages.some((p) => p.slug === one("menue")) ? one("menue") : "";

  return (
    <div className="bg-linen/60">
      <div className="container-page grid gap-10 py-12 md:py-16 lg:grid-cols-[1fr_20rem] lg:gap-14">
        <div>
          <p className="eyebrow">Unverbindliche Anfrage</p>
          <h1 className="mt-3 text-4xl leading-tight md:text-5xl">Ihr Catering-Angebot in drei Schritten</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">
            Je mehr wir wissen, desto genauer wird das Angebot – aber nur die mit * markierten Felder sind Pflicht.
          </p>
          <div className="mt-8">
            <QuoteForm
              initial={{ occasion, postalCode: plz, packageSlug: menue }}
              packages={packages.map((p) => ({ slug: p.slug, name: p.name }))}
              areas={settings.serviceAreas}
              minLeadDays={settings.minLeadDays}
              minGuests={settings.minGuests}
              phone={settings.phone}
              email={settings.email}
            />
          </div>
        </div>
        <aside className="space-y-5 lg:pt-36">
          <div className="rounded-[var(--radius-card)] bg-cream p-6 ring-1 ring-sand">
            <h2 className="text-xl font-semibold">So geht es weiter</h2>
            <ol className="mt-3 space-y-3 text-ink-soft">
              <li><strong className="text-ink">1.</strong> Sie erhalten eine Bestätigung mit Ihrer Anfragenummer.</li>
              <li><strong className="text-ink">2.</strong> Wir melden uns persönlich und klären offene Fragen.</li>
              <li><strong className="text-ink">3.</strong> Sie bekommen ein schriftliches Angebot – erst Ihre Zusage macht es verbindlich.</li>
            </ol>
          </div>
          {(settings.phone || settings.email) && (
            <div className="rounded-[var(--radius-card)] bg-cream p-6 ring-1 ring-sand">
              <h2 className="text-xl font-semibold">Lieber direkt?</h2>
              {settings.phone && (
                <p className="mt-2"><a className="font-semibold text-terracotta underline underline-offset-4" href={telHref(settings.phone)}>{settings.phone}</a></p>
              )}
              {settings.email && (
                <p className="mt-1"><a className="text-terracotta underline underline-offset-4" href={`mailto:${settings.email}`}>{settings.email}</a></p>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
