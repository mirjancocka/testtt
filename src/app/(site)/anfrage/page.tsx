import { QuoteForm } from "@/components/quote-form";
import { FORMATS, OCCASIONS, VENUES } from "@/lib/enquiry-schema";
import { getPublishedPackages } from "@/lib/packages";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMetadata({
  title: "Catering-Konfigurator – Angebot anfragen",
  description:
    "Stellen Sie Ihr Catering in sechs kurzen Schritten zusammen: Anlass, Catering-Art, Getränke & Service, Termin und Ort, Gäste – und erhalten Sie ein unverbindliches Angebot.",
  path: "/anfrage",
});

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function AnfragePage({ searchParams }: { searchParams: SP }) {
  const [settings, packages, sp] = await Promise.all([getSettings(), getPublishedPackages(), searchParams]);
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const occasion = OCCASIONS.some((o) => o.value === one("anlass")) ? one("anlass") : "";
  const format = FORMATS.some((f) => f.value === one("art") && f.value !== "dessert") ? one("art") : "";
  const plz = /^\d{5}$/.test(one("plz")) ? one("plz") : "";
  const venue = VENUES.some((v) => v.value === one("ort")) ? one("ort") : "";
  const menue = packages.some((p) => p.slug === one("menue")) ? one("menue") : "";

  return (
    <div className="bg-linen/60">
      <div className="container-page py-12 md:py-16">
        <p className="eyebrow">Catering-Konfigurator</p>
        <h1 className="mt-3 text-4xl leading-tight md:text-5xl">Ihr Catering in sechs Schritten</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Klicken Sie sich durch – Sie erhalten danach ein persönliches, unverbindliches Angebot. Pflichtfelder sind mit * markiert,
          alles andere hilft uns, genauer zu planen.
        </p>
        <div className="mt-10">
          <QuoteForm
            initial={{ occasion, format, postalCode: plz, packageSlug: menue, ...(venue ? { venue } : {}) }}
            packages={packages.map((p) => ({ slug: p.slug, name: p.name }))}
            areas={settings.serviceAreas}
            minLeadDays={settings.minLeadDays}
            minGuests={settings.minGuests}
            phone={settings.phone}
            email={settings.email}
          />
        </div>
        <ol className="mt-12 grid gap-4 text-ink-soft md:grid-cols-3">
          <li className="rounded-[var(--radius-card)] bg-cream p-5 ring-1 ring-sand"><strong className="text-ink">1. Bestätigung</strong> – Sie erhalten sofort Ihre Anfragenummer.</li>
          <li className="rounded-[var(--radius-card)] bg-cream p-5 ring-1 ring-sand"><strong className="text-ink">2. Rückmeldung</strong> – wir melden uns persönlich und klären offene Fragen.</li>
          <li className="rounded-[var(--radius-card)] bg-cream p-5 ring-1 ring-sand"><strong className="text-ink">3. Angebot</strong> – schriftlich und unverbindlich; erst Ihre Zusage macht es verbindlich.</li>
        </ol>
      </div>
    </div>
  );
}
