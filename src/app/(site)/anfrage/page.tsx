import { QuoteForm } from "@/components/quote-form";
import { FORMATS, OCCASIONS, VENUES } from "@/lib/enquiry-schema";
import { getPublishedPackages } from "@/lib/packages";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { PHOTOS } from "@/lib/photos";

export const metadata = pageMetadata({
  title: "Catering anfragen – in 2 Minuten zum Angebot",
  description:
    "Anlass wählen, Essen, Termin, Ort und Service anklicken – in rund zwei Minuten erhalten Sie ein kostenloses, unverbindliches Catering-Angebot von Al Sole aus Wedel.",
  path: "/anfrage",
  image: PHOTOS.miniBurgerBunt,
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
  const gaeste = /^\d{1,4}$/.test(one("gaeste")) && Number(one("gaeste")) > 0 ? one("gaeste") : "";

  return (
    <div className="bg-linen/60">
      <div className="container-page py-6 md:py-16">
        <div className="text-center">
          <p className="eyebrow">Catering anfragen</p>
          <h1 className="mt-2 text-3xl leading-tight md:mt-3 md:text-5xl">In 2 Minuten zu Ihrem Angebot</h1>
          <p className="mx-auto mt-4 hidden max-w-2xl text-lg text-ink-soft sm:block">Ein paar Klicks – wir melden uns mit einem persönlichen, unverbindlichen Angebot.</p>
        </div>
        <div className="mt-5 md:mt-10">
          <QuoteForm
            initial={{ occasion, format, postalCode: plz, packageSlug: menue, guests: gaeste || undefined, venue: venue || undefined }}
            packages={packages.map((p) => ({ slug: p.slug, name: p.name }))}
            areas={settings.serviceAreas}
            minLeadDays={settings.minLeadDays}
            minGuests={settings.minGuests}
            phone={settings.phone}
            email={settings.email}
          />
        </div>
        <ol className="mx-auto mt-12 grid max-w-4xl gap-4 text-ink-soft md:grid-cols-3">
          <li className="rounded-[var(--radius-card)] bg-cream p-5 ring-1 ring-sand"><strong className="text-ink">1. Bestätigung</strong> – Sie erhalten sofort Ihre Anfragenummer.</li>
          <li className="rounded-[var(--radius-card)] bg-cream p-5 ring-1 ring-sand"><strong className="text-ink">2. Rückmeldung</strong> – wir melden uns persönlich und klären offene Fragen.</li>
          <li className="rounded-[var(--radius-card)] bg-cream p-5 ring-1 ring-sand"><strong className="text-ink">3. Angebot</strong> – schriftlich und unverbindlich; erst Ihre Zusage macht es verbindlich.</li>
        </ol>
      </div>
    </div>
  );
}
