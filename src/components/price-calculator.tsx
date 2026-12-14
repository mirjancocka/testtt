"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { euro } from "@/lib/format";

export type CalcPackage = { slug: string; name: string; format: string; priceCents: number; minGuests: number | null };

/** Rough food cost: package price per person × guests. Delivery and service are quoted separately. */
export function PriceCalculator({ packages }: { packages: CalcPackage[] }) {
  const id = useId();
  const [slug, setSlug] = useState(packages[0]?.slug ?? "");
  const [guests, setGuests] = useState("50");
  const pkg = packages.find((p) => p.slug === slug) ?? packages[0];
  if (!pkg) return null;
  const n = Math.max(0, Math.min(9999, Math.floor(Number(guests) || 0)));
  const belowMin = pkg.minGuests !== null && n > 0 && n < pkg.minGuests;
  const total = pkg.priceCents * n;
  const href = `/anfrage?menue=${encodeURIComponent(pkg.slug)}${n > 0 ? `&gaeste=${n}` : ""}`;

  return (
    <div className="rounded-[var(--radius-card)] border border-sand bg-white p-6 md:p-8">
      <fieldset>
        <legend className="field-label text-lg">1. Menü wählen</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {packages.map((p) => (
            <label
              key={p.slug}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${p.slug === pkg.slug ? "border-terracotta bg-terracotta/5" : "border-sand hover:border-ink-soft"}`}
            >
              <input type="radio" name={`${id}-pkg`} value={p.slug} checked={p.slug === pkg.slug} onChange={() => setSlug(p.slug)} className="mt-1 accent-terracotta" />
              <span>
                <span className="block font-semibold">{p.name}</span>
                <span className="block text-sm text-ink-soft">
                  {p.format} · ab {euro(p.priceCents)} p. P.{p.minGuests ? ` · ab ${p.minGuests} Pers.` : ""}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6">
        <label htmlFor={`${id}-guests`} className="field-label text-lg">2. Anzahl Gäste</label>
        <input
          id={`${id}-guests`}
          type="number"
          inputMode="numeric"
          min={1}
          max={9999}
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className="input mt-2 max-w-40 text-lg"
        />
      </div>

      <div className="mt-6 rounded-2xl bg-linen p-5" aria-live="polite">
        <p className="text-sm text-ink-soft">Speisen für {n} {n === 1 ? "Gast" : "Gäste"} · {pkg.name}</p>
        <p className="mt-1 font-display text-4xl">ab {euro(total)}</p>
        <p className="mt-1 text-sm text-ink-soft">inkl. MwSt. – Lieferung, Servicepersonal, Geschirr und Getränke stehen auf Wunsch zusätzlich im Angebot.</p>
        {belowMin && (
          <p className="mt-3 text-sm font-semibold text-terracotta">
            Dieses Menü bieten wir ab {pkg.minGuests} Personen an. Für kleinere Runden fragen Sie gern an – wir finden eine Lösung.
          </p>
        )}
      </div>

      <Link href={href} className="btn btn-primary mt-6">Genaues Angebot anfragen</Link>
    </div>
  );
}
