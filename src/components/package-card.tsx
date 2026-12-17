import Link from "next/link";
import { euro } from "@/lib/format";
import { MenuList } from "./menu-list";
import { brochureFor } from "@/lib/brochures";
import { CATEGORY_LABELS, DIETARY_LABELS, type Package } from "@/lib/packages";

export function PackageCard({ pkg }: { pkg: Package }) {
  const brochure = brochureFor(pkg);
  return (
    <article className="flex h-full flex-col rounded-[var(--radius-card)] border border-sand bg-white p-6 md:p-7">
      <p className="eyebrow !text-olive">{CATEGORY_LABELS[pkg.category] ?? pkg.category}</p>
      <h3 className="mt-2 text-2xl">{pkg.name}</h3>
      {pkg.summary && <p className="mt-2 leading-relaxed text-ink-soft">{pkg.summary}</p>}
      <MenuList items={pkg.items} />
      {pkg.dietary.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Ernährungshinweise">
          {pkg.dietary.map((d) => (
            <li key={d} className="rounded-full bg-olive/10 px-3 py-1 text-sm font-medium text-olive-dark">{DIETARY_LABELS[d] ?? d}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
        <div>
          {pkg.price_per_person_cents !== null ? (
            <p>
              <span className="text-sm text-ink-soft">ab </span>
              <span className="font-display text-2xl">{euro(pkg.price_per_person_cents)}</span>
              <span className="text-sm text-ink-soft"> pro Person, inkl. MwSt.</span>
            </p>
          ) : (
            <p className="font-semibold">Preis auf Anfrage</p>
          )}
          {pkg.min_guests && <p className="text-sm text-ink-soft">ab {pkg.min_guests} Personen</p>}
        </div>
        <Link href={`/anfrage?menue=${pkg.slug}`} className="btn btn-secondary !min-h-11 !py-2">
          Anfragen <span className="sr-only">: {pkg.name}</span>
        </Link>
      </div>
      {brochure && (
        <a
          href={brochure.href}
          download
          className="mt-4 inline-flex items-center gap-2 self-start text-sm font-semibold text-terracotta underline-offset-4 hover:underline"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
          Broschüre herunterladen <span className="sr-only">: {pkg.name}</span>
          <span className="font-normal text-ink-soft">(PDF, {(brochure.sizeKb / 1024).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB)</span>
        </a>
      )}
    </article>
  );
}
