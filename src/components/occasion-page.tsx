import Image from "next/image";
import Link from "next/link";
import type { Faq } from "@/lib/content";
import type { Photo } from "@/lib/photos";
import { breadcrumbJsonLd } from "@/lib/seo";
import { IconArrow } from "./icons";
import { JsonLd } from "./json-ld";
import { OccasionTownLinks } from "./service-pages";
import { QuickFacts } from "./quick-facts";
import { Checklist, CtaBand, FaqList, PageHero, PhotoGallery } from "./sections";

export type OccasionContent = {
  path: string;
  crumb: string;
  occasion: string;
  eyebrow: string;
  title: string;
  intro: string;
  image: Photo;
  includedTitle: string;
  included: string[];
  ideas: { title: string; text: string; image?: Photo }[];
  gallery?: { title: string; photos: Photo[] };
  planning: { title: string; text: string }[];
  faqs: Faq[];
  cta: { title: string; text: string };
  /** replaces the "Menüs ansehen" button in the hero */
  secondary?: { href: string; label: string };
  /** menu categories whose prices the "Auf einen Blick" box shows (default: all) */
  priceCategories?: string[];
};

export function OccasionPage({ c }: { c: OccasionContent }) {
  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} intro={c.intro} image={c.image}>
        <Link href={`/anfrage?anlass=${c.occasion}`} className="btn btn-primary">Angebot anfragen <IconArrow /></Link>
        <Link href={c.secondary?.href ?? "/menues"} className="btn btn-secondary">{c.secondary?.label ?? "Menüs ansehen"}</Link>
      </PageHero>
      <QuickFacts topic={/^[a-zäöü]/.test(c.crumb) ? `Catering für ${c.crumb}` : c.crumb} categories={c.priceCategories} />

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
              <div key={i.title} className="overflow-hidden rounded-[var(--radius-card)] bg-cream ring-1 ring-sand">
                {i.image && (
                  <Image src={i.image.src} alt={i.image.alt} placeholder="blur" sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[3/2] w-full object-cover" style={{ objectPosition: i.image.position }} />
                )}
                <div className="p-7">
                  <h3 className="text-2xl">{i.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{i.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {c.gallery && (
        <section className="container-page mt-20">
          <p className="eyebrow">Einblicke</p>
          <h2 className="mt-2 text-3xl md:text-4xl">{c.gallery.title}</h2>
          <div className="mt-10"><PhotoGallery photos={c.gallery.photos} label={c.gallery.title} /></div>
        </section>
      )}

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

      <OccasionTownLinks slug={c.path.slice(1)} />

      <CtaBand title={c.cta.title} text={c.cta.text} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Startseite", path: "/" }, { name: c.crumb, path: c.path }])} />
    </>
  );
}
