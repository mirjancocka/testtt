/*
 * Building blocks for the service pages: trust bar, promises, comparison, steps,
 * scope ("what we do and what not") and reviews. Copy is limited to facts the site
 * already states – no invented ratings, response times or references.
 */
import Image from "next/image";
import Link from "next/link";
import type { Photo } from "@/lib/photos";
import { RATING, REVIEWS } from "@/lib/reviews";
import { IconArrow } from "./icons";

const Check = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);

export function ServiceHero({
  eyebrow,
  title,
  intro,
  image,
  primary,
  secondary,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  image: Photo;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="border-b border-sand/70 bg-linen/60">
      <div className="container-page grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.08] md:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft md:text-xl">{intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={primary.href} className="btn btn-primary">{primary.label} <IconArrow /></Link>
            {secondary && <Link href={secondary.href} className="btn btn-secondary">{secondary.label}</Link>}
          </div>
          <p className="mt-5 text-sm text-ink-soft">Unverbindlich · Schriftliches Angebot · Allergene gekennzeichnet</p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] font-medium">
            {["Eigene Restaurantküche in Wedel", "Vegetarisch & vegan möglich", "Lieferung, Aufbau oder Service"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-olive text-cream"><Check className="h-3 w-3" /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <Image
          src={image.src}
          alt={image.alt}
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-[0_30px_60px_rgba(43,33,25,0.16)] lg:aspect-[4/5]"
          style={{ objectPosition: image.position }}
        />
      </div>
    </section>
  );
}

/** Four facts under the hero. */
export function FactStrip({ areaCount }: { areaCount: number }) {
  const facts = [
    { big: "Al Sole", small: "Restaurant am Wedeler Strandbad" },
    { big: "Angebot", small: "Unverbindlich & schriftlich vorab" },
    { big: "Ihre Wahl", small: "Lieferung, Aufbau oder Service" },
    { big: `${areaCount} Orte`, small: "Wedel, Elbvororte & Kreis Pinneberg" },
  ];
  return (
    <div className="container-page -mt-8 relative z-10">
      <ul className="grid grid-cols-2 overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[0_20px_50px_rgba(43,33,25,0.10)] ring-1 ring-sand lg:grid-cols-4">
        {facts.map((f, i) => (
          <li key={f.big} className={`p-4 sm:p-5 md:p-6 ${i % 2 ? "border-l border-sand" : ""} ${i > 1 ? "border-t border-sand lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
            <p className="font-display text-xl text-terracotta sm:text-2xl">{f.big}</p>
            <p className="mt-1 text-sm text-ink-soft">{f.small}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PROMISES = [
  { title: "Mediterrane Restaurantküche", text: "Gekocht wird in der Küche des Al Sole am Wedeler Strandbad – mit frischen Zutaten und Rezepten aus Italien und dem Mittelmeerraum." },
  { title: "Persönliche Abstimmung", text: "Sie sprechen mit dem Team, das für Sie kocht – von der ersten Frage bis zum Ablauf am Tag Ihrer Feier." },
  { title: "Schriftliches Angebot", text: "Sie sehen vorab, was enthalten ist: Speisen, Mengen, Service und Lieferung. Verbindlich wird es erst mit Ihrer Zusage." },
  { title: "Allergene gekennzeichnet", text: "Mit jedem Angebot erhalten Sie eine Übersicht der Allergene. Vegetarische und vegane Alternativen planen wir mit ein." },
  { title: "So viel Service, wie Sie möchten", text: "Nur liefern, liefern und aufbauen oder mit Servicepersonal – Sie entscheiden, wie viel Sie selbst übernehmen." },
  { title: "Kurze Wege", text: "Von Wedel aus beliefern wir die Elbvororte, den Hamburger Westen und den Kreis Pinneberg – frisch und auf kurzen Wegen." },
];

export function Promises() {
  return (
    <section className="container-page mt-24" aria-labelledby="verlassen">
      <p className="eyebrow">Unser Versprechen</p>
      <h2 id="verlassen" className="mt-2 max-w-2xl text-3xl md:text-5xl">Darauf können Sie sich verlassen</h2>
      <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {PROMISES.map((p) => (
          <li key={p.title} className="rounded-[var(--radius-card)] border border-sand bg-white p-7">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-terracotta/10 text-terracotta"><Check className="h-5 w-5" /></span>
            <h3 className="mt-4 text-2xl">{p.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-soft">{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const COMPARISON = [
  { topic: "Küche", us: "Frisch gekocht in unserer Restaurantküche in Wedel", other: "Woher kommt das Essen – und wann wurde es zubereitet?" },
  { topic: "Angebot", us: "Schriftlich, mit Speisen, Mengen, Service und Lieferung", other: "Sind Lieferung, Equipment und Personal im Preis enthalten?" },
  { topic: "Allergene", us: "Übersicht mit jedem Angebot, Alternativen eingeplant", other: "Gibt es eine schriftliche Allergenkennzeichnung?" },
  { topic: "Service", us: "Lieferung, Aufbau oder Servicepersonal – nach Wahl", other: "Ist der Umfang klar beschrieben?" },
  { topic: "Ansprechpartner", us: "Das Team des Al Sole, von der Anfrage bis zur Feier", other: "Wer ist am Tag der Feier erreichbar?" },
];

export function Comparison() {
  return (
    <section className="mt-24 bg-ink py-20 text-cream" aria-labelledby="vergleich">
      <div className="container-page">
        <p className="eyebrow !text-[#f6cf8f]">Gut zu wissen</p>
        <h2 id="vergleich" className="mt-2 max-w-3xl text-3xl md:text-5xl">Woran Sie gutes Catering erkennen</h2>
        <p className="mt-4 max-w-2xl text-lg text-cream/75">Diese Fragen lohnen sich bei jedem Caterer – so beantworten wir sie.</p>
        <div className="mt-10 overflow-hidden rounded-[var(--radius-card)] ring-1 ring-cream/15">
          <table className="w-full text-left">
            <caption className="sr-only">Vergleich: Al Sole und worauf Sie bei Caterern achten sollten</caption>
            <thead className="bg-cream/5 text-sm uppercase tracking-[0.12em] text-cream/60">
              <tr>
                <th scope="col" className="hidden p-5 font-semibold md:table-cell">Thema</th>
                <th scope="col" className="p-5 font-semibold text-[#f6cf8f]">Bei Al Sole</th>
                <th scope="col" className="hidden p-5 font-semibold sm:table-cell">Fragen Sie nach</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/10">
              {COMPARISON.map((r) => (
                <tr key={r.topic}>
                  <th scope="row" className="hidden p-5 align-top font-semibold md:table-cell">{r.topic}</th>
                  <td className="p-5 align-top">
                    <span className="flex gap-3">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-olive text-cream"><Check /></span>
                      <span><span className="font-semibold md:hidden">{r.topic}: </span>{r.us}</span>
                    </span>
                  </td>
                  <td className="hidden p-5 align-top text-cream/70 sm:table-cell">{r.other}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { tag: "ca. 5 Minuten", title: "Anfrage im Konfigurator", text: "Anlass, Catering-Art, Getränke, Termin und Gästezahl – in sechs kurzen Schritten. Oder Sie rufen uns einfach an." },
  { tag: "Persönlich", title: "Rückmeldung & Abstimmung", text: "Wir melden uns, klären offene Fragen und schlagen Ihnen passende Speisen vor." },
  { tag: "Schriftlich", title: "Ihr Angebot", text: "Sie erhalten ein schriftliches Angebot mit allen Leistungen. Sie entscheiden in Ruhe." },
  { tag: "Ihr Tag", title: "Lieferung & Feier", text: "Wir liefern pünktlich, bauen auf Wunsch auf oder servieren – und Sie genießen Ihre Feier." },
];

export function Steps({ href }: { href: string }) {
  return (
    <section className="container-page mt-24" aria-labelledby="ablauf">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Ablauf</p>
          <h2 id="ablauf" className="mt-2 text-3xl md:text-5xl">Von der Anfrage bis zur Feier in 4 Schritten</h2>
        </div>
        <Link href={href} className="btn btn-primary shrink-0">Jetzt starten <IconArrow /></Link>
      </div>
      <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative rounded-[var(--radius-card)] bg-linen/80 p-7">
            <span className="font-display text-5xl leading-none text-saffron">{i + 1}</span>
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.12em] text-olive">{s.tag}</p>
            <h3 className="mt-1 text-2xl">{s.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-soft">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const SCOPE = [
  { title: "Allergien", text: "Wir kennzeichnen Allergene und planen Alternativen ein. Bei schweren Allergien sprechen Sie uns bitte vorab direkt an – wir sagen Ihnen ehrlich, was wir sicher leisten können." },
  { title: "Außerhalb des Liefergebiets", text: "Unser regelmäßiges Liefergebiet reicht von Wedel bis Altona und in den Kreis Pinneberg. Weiter entfernt? Fragen Sie an – wir prüfen es und nennen Ihnen die Konditionen." },
  { title: "Sehr kurzfristige Termine", text: "Wenn es schnell gehen muss, rufen Sie am besten an. Wir sagen Ihnen sofort, ob wir es schaffen – und versprechen nichts, was wir nicht halten können." },
];

export function Scope() {
  return (
    <section className="container-page mt-24" aria-labelledby="klarheit">
      <p className="eyebrow">Klarheit vorab</p>
      <h2 id="klarheit" className="mt-2 max-w-3xl text-3xl md:text-5xl">Was wir leisten – und wo wir ehrlich sind</h2>
      <dl className="mt-10 grid gap-5 md:grid-cols-3">
        {SCOPE.map((s) => (
          <div key={s.title} className="rounded-[var(--radius-card)] border-l-4 border-saffron bg-white p-7 ring-1 ring-sand">
            <dt className="text-xl font-semibold">{s.title}</dt>
            <dd className="mt-2 leading-relaxed text-ink-soft">{s.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Real reviews only – renders nothing until src/lib/reviews.ts has entries. */
export function Reviews() {
  if (REVIEWS.length === 0) return null;
  return (
    <section className="container-page mt-24" aria-labelledby="stimmen">
      <p className="eyebrow">Kundenstimmen</p>
      <h2 id="stimmen" className="mt-2 text-3xl md:text-5xl">
        {RATING ? <>{RATING.value.toLocaleString("de-DE")} ★ auf {RATING.source}</> : "Das sagen unsere Gäste"}
      </h2>
      {RATING && <p className="mt-3 text-ink-soft">basierend auf {RATING.count} Bewertungen</p>}
      <ul className="mt-10 columns-1 gap-5 md:columns-2 lg:columns-3">
        {REVIEWS.map((r) => (
          <li key={r.name + r.text.slice(0, 20)} className="mb-5 break-inside-avoid rounded-[var(--radius-card)] border border-sand bg-white p-6">
            <blockquote className="leading-relaxed">„{r.text}“</blockquote>
            <p className="mt-4 font-semibold">{r.name}</p>
            <p className="text-sm text-ink-soft">{[r.context, `${r.source}-Bewertung`].filter(Boolean).join(" · ")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
