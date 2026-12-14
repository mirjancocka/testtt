import Image from "next/image";
import Link from "next/link";
import { SERVICES } from "@/lib/services";
import { SunRow } from "@/components/illustrations";
import { IconArrow, IconBuffet, IconFingerfood, IconLunch, IconMenu } from "@/components/icons";
import { PackageCard } from "@/components/package-card";
import { PostcodeChecker } from "@/components/postcode-checker";
import { CtaBand, FaqList, PhotoGallery } from "@/components/sections";
import { FAQS } from "@/lib/content";
import { getPublishedPackages } from "@/lib/packages";
import { FOOD_GALLERY, PHOTOS } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = pageMetadata({
  title: "Catering Wedel & Hamburg | Al Sole Catering",
  absoluteTitle: true,
  description:
    "Mediterranes Catering aus Wedel: Fingerfood, Buffet und Menüs für Hochzeiten, Firmen und Feiern – geliefert in ganz Hamburg und in den Kreis Pinneberg. Jetzt unverbindlich anfragen.",
  path: "/",
  image: PHOTOS.buffet,
});

const OCCASIONS = [
  {
    href: "/hochzeitscatering",
    title: "Hochzeiten",
    image: PHOTOS.festtafel,
    text: "Vom Sektempfang bis zum Mitternachtssnack – abgestimmt auf Ihre Location und Ihren Ablauf.",
    tone: "bg-terracotta text-cream",
  },
  {
    href: "/firmencatering",
    title: "Firmen & Büro",
    image: PHOTOS.fingerfoodBuffet,
    text: "Lunch für Meetings, Fingerfood für den Empfang, Buffet für die Sommerfeier – mit Rechnung für Ihre Buchhaltung.",
    tone: "bg-sea text-cream",
  },
  {
    href: "/private-feiern",
    title: "Private Feiern",
    image: PHOTOS.geburtstag,
    text: "Geburtstag, Taufe, Jubiläum oder Gartenfest: Sie feiern, wir kümmern uns ums Essen.",
    tone: "bg-olive text-cream",
  },
];

const FORMATS = [
  { icon: IconFingerfood, title: "Fingerfood", text: "Kleine Happen für Empfänge und Stehpartys – ohne Besteck, mit viel Geschmack." },
  { icon: IconBuffet, title: "Buffet", text: "Warm und kalt, zum Selbstbedienen. Ideal, wenn alle ins Gespräch kommen sollen." },
  { icon: IconMenu, title: "Gesetztes Menü", text: "Mehrere Gänge am Tisch serviert – für Hochzeiten und festliche Abende." },
  { icon: IconLunch, title: "Lunch & Büro", text: "Verzehrfertig geliefert für Teams, Workshops und Schulungen." },
];

const STEPS = [
  { n: "1", title: "Anfragen", text: "Datum, Gästezahl, Ort und Wünsche – in drei kurzen Schritten. Kostenlos und unverbindlich." },
  { n: "2", title: "Abstimmen", text: "Wir melden uns persönlich, klären Details und schicken ein schriftliches Angebot mit allen Positionen." },
  { n: "3", title: "Genießen", text: "Wir liefern pünktlich, bauen auf Wunsch auf und servieren. Sie kümmern sich um Ihre Gäste." },
];

export default async function HomePage() {
  const [settings, packages] = await Promise.all([getSettings(), getPublishedPackages()]);
  const featured = packages.slice(0, 3);
  const faqs = FAQS.slice(0, 5);

  return (
    <>
      <section className="overflow-hidden">
        <div className="container-page grid items-center gap-10 pb-16 pt-10 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24">
          <div>
            <p className="eyebrow">Catering mit Lieferung · Wedel & Hamburg</p>
            <h1 className="mt-4 text-[2.7rem] leading-[1.02] sm:text-6xl lg:text-[4.6rem]">
              Mediterran gekocht. <span className="italic text-terracotta">Zu Ihnen</span> gebracht.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft md:text-xl">
              {settings.businessName} kocht für Hochzeiten, Firmen und Feiern zwischen Elbe und Hamburg – als Fingerfood, Buffet oder Menü. Geliefert, auf Wunsch aufgebaut und serviert.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/anfrage" className="btn btn-primary">Unverbindliches Angebot <IconArrow /></Link>
              <Link href="/menues" className="btn btn-secondary">Menüs & Formate</Link>
            </div>
            <ul className="mt-10 grid max-w-xl grid-cols-1 gap-x-8 gap-y-3 text-[0.95rem] text-ink-soft sm:grid-cols-2">
              <li className="flex items-center gap-2"><Dot /> Persönliches Angebot statt Warenkorb</li>
              <li className="flex items-center gap-2"><Dot /> Lieferung in Wedel, ganz Hamburg & Kreis Pinneberg</li>
              <li className="flex items-center gap-2"><Dot /> Vegetarische & vegane Wünsche willkommen</li>
              <li className="flex items-center gap-2"><Dot /> Allergeninfos zu jedem Angebot</li>
            </ul>
          </div>
          <div className="relative">
            <Image
              src={PHOTOS.miniBurgerBunt.src}
              alt={PHOTOS.miniBurgerBunt.alt}
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="aspect-[5/4] w-full rounded-[2rem] object-cover shadow-[0_30px_60px_rgba(43,33,25,0.18)]"
            />
            <Image
              src={PHOTOS.lachstatar.src}
              alt={PHOTOS.lachstatar.alt}
              placeholder="blur"
              sizes="(min-width: 1024px) 16vw, 35vw"
              className="absolute -bottom-8 left-3 aspect-square w-[38%] rounded-[1.5rem] object-cover ring-[6px] ring-cream shadow-[0_20px_40px_rgba(43,33,25,0.2)] md:-left-8"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="anlaesse" className="container-page">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Für jeden Anlass</p>
            <h2 id="anlaesse" className="mt-2 text-3xl md:text-5xl">Wofür dürfen wir kochen?</h2>
          </div>
          <SunRow className="hidden h-3 w-32 text-saffron md:block" />
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {OCCASIONS.map((o) => (
            <Link key={o.href} href={o.href} className={`group flex flex-col overflow-hidden rounded-[var(--radius-card)] transition-transform hover:-translate-y-1 ${o.tone}`}>
              <Image
                src={o.image.src}
                alt=""
                placeholder="blur"
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-[4/3] w-full object-cover"
                style={{ objectPosition: o.image.position }}
              />
              <div className="flex flex-1 flex-col justify-between gap-5 p-7">
                <h3 className="text-3xl">{o.title}</h3>
                <div>
                  <p className="leading-relaxed">{o.text}</p>
                  <span className="mt-5 inline-flex items-center gap-2 font-semibold">
                    Mehr erfahren <IconArrow className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="kulinarik" className="container-page mt-24 md:mt-32">
        <p className="eyebrow">Kulinarik</p>
        <h2 id="kulinarik" className="mt-2 text-3xl md:text-5xl">Was darf es sein?</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((sv) => (
            <li key={sv.slug}>
              <Link href={`/${sv.slug}`} className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-sand bg-white p-3 pr-5 hover:border-terracotta">
                <Image src={sv.image.src} alt="" placeholder="blur" sizes="96px" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                <span>
                  <span className="block text-xl font-display group-hover:text-terracotta">{sv.name}</span>
                  <span className="mt-0.5 block text-sm text-ink-soft">Mehr erfahren →</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ablauf" className="container-page mt-24 md:mt-32">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">So einfach geht&apos;s</p>
            <h2 id="ablauf" className="mt-2 text-3xl md:text-5xl">Von der Anfrage bis zum letzten Teller</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">
              Kein Online-Warenkorb, keine Kleingedruckten-Überraschungen: Sie sprechen mit den Menschen, die für Sie kochen.
            </p>
          </div>
          <ol className="grid gap-5">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-6 rounded-[var(--radius-card)] border border-sand bg-white p-6">
                <span className="font-display text-5xl leading-none text-saffron">{s.n}</span>
                <div>
                  <h3 className="text-2xl">{s.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="kueche" className="container-page mt-24 md:mt-32">
        <p className="eyebrow">Aus unserer Küche</p>
        <h2 id="kueche" className="mt-2 max-w-2xl text-3xl md:text-5xl">Mediterran, frisch und mit Liebe angerichtet</h2>
        <div className="mt-10">
          <PhotoGallery photos={FOOD_GALLERY} label="Fotos von Speisen aus unserer Küche" />
        </div>
      </section>

      <section aria-labelledby="formate" className="mt-24 bg-linen/70 py-20 md:mt-32 md:py-24">
        <div className="container-page">
          <p className="eyebrow">Formate</p>
          <h2 id="formate" className="mt-2 max-w-2xl text-3xl md:text-5xl">Vom Häppchen bis zum Hochzeitsmenü</h2>
          <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {FORMATS.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-cream text-terracotta ring-1 ring-sand">
                  <Icon />
                </span>
                <h3 className="mt-5 text-2xl">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 grid gap-4 rounded-[var(--radius-card)] bg-cream p-6 ring-1 ring-sand md:grid-cols-3 md:p-8">
            <ServiceLevel title="Nur Lieferung" text="Verzehrfertig an Ihre Tür – Sie richten an." />
            <ServiceLevel title="Mit Aufbau" text="Wir bauen Buffet oder Platten bei Ihnen auf." />
            <ServiceLevel title="Mit Service" text="Unser Team betreut das Buffet oder serviert am Tisch." />
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="menues" className="container-page mt-24 md:mt-32">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Beispiele aus unserer Küche</p>
              <h2 id="menues" className="mt-2 text-3xl md:text-5xl">Menüs zum Anfragen</h2>
            </div>
            <Link href="/menues" className="inline-flex items-center gap-2 font-semibold text-terracotta">
              Alle Menüs <IconArrow />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="liefergebiet" className="container-page mt-24 md:mt-32">
        <div className="grid gap-10 overflow-hidden rounded-[2rem] bg-sea p-7 text-cream md:p-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow !text-[#f6cf8f]">Liefergebiet</p>
            <h2 id="liefergebiet" className="mt-2 text-3xl md:text-5xl">Liefern wir zu Ihnen?</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-cream/85">
              Von Wedel aus beliefern wir ganz Hamburg und den Kreis Pinneberg. Prüfen Sie Ihre Postleitzahl.
            </p>
            <Link href="/liefergebiet" className="mt-6 inline-flex items-center gap-2 font-semibold text-[#f6cf8f]">
              Alle Orte im Liefergebiet <IconArrow />
            </Link>
          </div>
          <div className="self-center rounded-[var(--radius-card)] bg-ink/25 p-6">
            <PostcodeChecker areas={settings.serviceAreas} tone="dark" />
          </div>
        </div>
      </section>

      <section aria-labelledby="faq" className="container-page mt-24 md:mt-32">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Gut zu wissen</p>
            <h2 id="faq" className="mt-2 text-3xl md:text-5xl">Häufige Fragen</h2>
            <Link href="/faq" className="mt-6 inline-flex items-center gap-2 font-semibold text-terracotta">
              Alle Fragen & Antworten <IconArrow />
            </Link>
          </div>
          <FaqList items={faqs} />
        </div>
      </section>

      <CtaBand title="Erzählen Sie uns von Ihrem Fest." text="Datum, Gästezahl, Ort – mehr brauchen wir für den Anfang nicht. Sie erhalten ein unverbindliches Angebot." />
    </>
  );
}

function Dot() {
  return <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-saffron" />;
}

function ServiceLevel({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex gap-3">
      <span aria-hidden="true" className="mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-terracotta" />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-ink-soft">{text}</p>
      </div>
    </div>
  );
}
