import Image from "next/image";
import Link from "next/link";
import type { Faq } from "@/lib/content";
import type { Photo } from "@/lib/photos";
import { IconArrow } from "./icons";

export function PageHero({ eyebrow, title, intro, image, children }: { eyebrow: string; title: string; intro: string; image?: Photo; children?: React.ReactNode }) {
  return (
    <section className="border-b border-sand/70 bg-linen/60">
      <div className={`container-page py-14 md:py-20 ${image ? "grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14" : ""}`}>
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.08] md:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft md:text-xl">{intro}</p>
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
        {image && (
          <Image
            src={image.src}
            alt={image.alt}
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-[0_30px_60px_rgba(43,33,25,0.16)] lg:aspect-[4/5]"
            style={{ objectPosition: image.position }}
          />
        )}
      </div>
    </section>
  );
}

/** Photo mosaic: the first picture is shown large, the rest fill the grid. */
export function PhotoGallery({ photos, label }: { photos: Photo[]; label: string }) {
  return (
    <ul aria-label={label} className="grid auto-rows-[11rem] grid-cols-2 gap-3 md:auto-rows-[13rem] md:grid-cols-4 md:gap-4">
      {photos.map((p, i) => (
        <li key={p.alt} className={`overflow-hidden rounded-[var(--radius-card)] bg-sand ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
          <Image
            src={p.src}
            alt={p.alt}
            placeholder="blur"
            sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            style={{ objectPosition: p.position }}
          />
        </li>
      ))}
    </ul>
  );
}

export function CtaBand({ title, text }: { title: string; text: string }) {
  return (
    <section className="container-page mt-24">
      <div className="relative overflow-hidden rounded-[2rem] bg-terracotta px-6 py-14 text-cream md:px-14 md:py-16">
        <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-saffron/35" />
        <div aria-hidden="true" className="absolute -right-6 -top-6 h-36 w-36 rounded-full bg-saffron/50" />
        <div className="relative max-w-2xl">
          <h2 className="text-3xl leading-tight md:text-5xl">{title}</h2>
          <p className="mt-4 text-lg text-cream">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/anfrage" className="btn btn-light">Angebot anfragen <IconArrow /></Link>
            <Link href="/kontakt" className="btn text-cream ring-1 ring-cream/60 hover:bg-cream/10">Lieber erst sprechen</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="divide-y divide-sand border-y border-sand">
      {items.map((f) => (
        <details key={f.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-linen text-terracotta transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="max-w-3xl pb-5 leading-relaxed text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function faqJsonLd(items: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <span aria-hidden="true" className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-olive text-cream">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
          </span>
          <span className="leading-relaxed">{it}</span>
        </li>
      ))}
    </ul>
  );
}
