"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { ServiceArea } from "@/lib/settings-schema";

type Result = { kind: "in"; area: string } | { kind: "out" } | null;

export function PostcodeChecker({ areas, tone = "light" }: { areas: ServiceArea[]; tone?: "light" | "dark" }) {
  const id = useId();
  const [plz, setPlz] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result>(null);

  function check(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{5}$/.test(plz)) {
      setError("Bitte geben Sie eine fünfstellige Postleitzahl ein.");
      setResult(null);
      return;
    }
    setError(null);
    const area = areas.find((a) => a.postalCodes.includes(plz));
    setResult(area ? { kind: "in", area: area.name } : { kind: "out" });
  }

  const dark = tone === "dark";
  return (
    <div>
      <form onSubmit={check} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex-1">
          <label htmlFor={id} className={`field-label ${dark ? "text-cream" : ""}`}>Postleitzahl des Veranstaltungsorts</label>
          <input
            id={id}
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            placeholder="z. B. 22880"
            className="input"
            value={plz}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-err` : undefined}
            onChange={(e) => {
              setPlz(e.target.value.replace(/\D/g, "").slice(0, 5));
              setResult(null);
            }}
          />
          {error && <p id={`${id}-err`} className={`field-error ${dark ? "!text-[#f6cf8f]" : ""}`}>{error}</p>}
        </div>
        <button type="submit" className={`btn ${dark ? "btn-light" : "btn-secondary"} sm:mt-[1.85rem]`}>Prüfen</button>
      </form>
      <div aria-live="polite" className="min-h-[1rem]">
        {result?.kind === "in" && (
          <div className={`mt-4 rounded-2xl p-4 ${dark ? "bg-cream/10 text-cream" : "bg-olive/10 text-olive-dark"}`}>
            <p className="font-semibold">Ja – {plz} gehört zu unserem Liefergebiet (<span translate="no" className="notranslate">{result.area}</span>).</p>
            <Link href={`/anfrage?plz=${plz}`} className={`mt-2 inline-block font-semibold underline underline-offset-4 ${dark ? "text-[#f6cf8f]" : "text-terracotta"}`}>
              Jetzt unverbindlich anfragen →
            </Link>
          </div>
        )}
        {result?.kind === "out" && (
          <div className={`mt-4 rounded-2xl p-4 ${dark ? "bg-cream/10 text-cream" : "bg-linen text-ink"}`}>
            <p className="font-semibold">{plz} liegt außerhalb unseres Standard-Liefergebiets.</p>
            <p className="mt-1 opacity-85">Fragen Sie trotzdem an – bei größeren Events liefern wir oft auch weiter.</p>
            <Link href={`/anfrage?plz=${plz}`} className={`mt-2 inline-block font-semibold underline underline-offset-4 ${dark ? "text-[#f6cf8f]" : "text-terracotta"}`}>
              Anfrage stellen →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
