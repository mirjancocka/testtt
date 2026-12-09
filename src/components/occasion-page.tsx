import Link from "next/link";
import type { Faq } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";
import { IconArrow } from "./icons";
import { JsonLd } from "./json-ld";
import { Checklist, CtaBand, FaqList, PageHero } from "./sections";

export type OccasionContent = {
  path: string;
  crumb: string;
  occasion: string;
  eyebrow: string;
  title: string;
  intro: string;
  includedTitle: string;
  included: string[];
  ideas: { title: string; text: string }[];
  planning: { title: string; text: string }[];
  faqs: Faq[];
  cta: { title: string; text: string };
};

export function OccasionPage({ c }: { c: OccasionContent }) {
  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} intro={c.intro}>
        <Link href={`/anfrage?anlass=${c.occasion}`} className="btn btn-primary">Angebot anfragen <IconArrow /></Link>
        <Link href="/menues" className="btn btn-secondary">Menüs ansehen</Link>
      </PageHero>

      <section className="container-page mt-20 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">Ihr Rundum-Paket</p>
          <h2 className="mt-2 text-3xl md:text-4xl">{c.includedTitle}</h2>
        </div>
        <Checklist items={c.included} />
      </section>

      <section className="mt-20 bg-linen/70 py-20">
        <div className="container-page">
          <p className="eyebrow">Passende Formate</p>
          <h2 className="mt-2 text-3xl md:text-4xl">So kann es aussehen</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {c.ideas.map((i) => (
              <div key={i.title} className="rounded-[var(--radius-card)] bg-cream p-7 ring-1 ring-sand">
                <h3 className="text-2xl">{i.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{i.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page mt-20">
        <p className="eyebrow">Planungstipps</p>
        <h2 className="mt-2 text-3xl md:text-4xl">Worauf Sie achten sollten</h2>
        <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {c.planning.map((p) => (
            <div key={p.title} className="border-l-4 border-saffron pl-5">
              <dt className="text-xl font-semibold">{p.title}</dt>
              <dd className="mt-1.5 leading-relaxed text-ink-soft">{p.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-page mt-20">
        <h2 className="text-3xl md:text-4xl">Fragen zu {c.crumb}</h2>
        <div className="mt-8"><FaqList items={c.faqs} /></div>
      </section>

      <CtaBand title={c.cta.title} text={c.cta.text} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: c.crumb, path: c.path }])} />
    </>
  );
}
