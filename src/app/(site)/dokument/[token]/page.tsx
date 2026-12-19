import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AcceptOffer } from "@/components/accept-offer";
import { computeTotals, euroDe, qtyDe } from "@/lib/document-math";
import { after } from "next/server";
import { currentUser } from "@/lib/auth";
import { documentByToken, trackDocument } from "@/lib/documents";
import { dateDe } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ihr Dokument", robots: { index: false, follow: false } };

export default async function PublicDocumentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = await documentByToken(token);
  if (!d) notFound();
  // count the customer's visits, not your own while logged in to the admin
  const isAdmin = Boolean(await currentUser().catch(() => null));
  if (!isAdmin) after(async () => {
    try {
      await trackDocument(token, "view");
    } catch (err) {
      console.error("[track] view failed", (err as Error).message);
    }
  });
  const label = d.kind === "offer" ? "Angebot" : d.title.startsWith("Stornorechnung") ? "Stornorechnung" : "Rechnung";
  const totals = computeTotals(d.items, d.prices_gross, d.small_business);
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  const expired = d.kind === "offer" && d.valid_until !== null && d.valid_until < today;

  return (
    <div className="container-page max-w-3xl py-14">
      <p className="eyebrow">{label} {d.number}</p>
      <h1 className="mt-3 text-4xl">{d.title || label}</h1>
      <p className="mt-3 text-ink-soft">
        für {d.customer_name}{d.customer_company ? `, ${d.customer_company}` : ""} · vom {dateDe(d.issue_date)}
        {d.kind === "offer" && d.valid_until && <> · gültig bis {dateDe(d.valid_until)}</>}
        {d.kind === "invoice" && d.due_date && d.status === "open" && <> · zahlbar bis {dateDe(d.due_date)}</>}
      </p>

      <div className="mt-8 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-sand md:p-8">
        <ul className="divide-y divide-sand">
          {d.items.map((it, i) => (
            <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
              <span className="max-w-md whitespace-pre-line">{it.description}</span>
              <span className="text-ink-soft">{qtyDe(it.quantity)} {it.unit} × {euroDe(it.unitPriceCents)}</span>
              <span className="w-full text-right font-semibold sm:w-auto">{euroDe(totals.lineTotals[i])}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 ml-auto max-w-xs space-y-1 border-t border-sand pt-4">
          {!d.small_business && totals.groups.filter((g) => g.rate > 0).map((g) => (
            <div key={g.rate} className="flex justify-between text-sm text-ink-soft"><dt>enth. {g.rate} % USt.</dt><dd>{euroDe(g.vatCents)}</dd></div>
          ))}
          <div className="flex justify-between text-lg font-semibold"><dt>Gesamtbetrag</dt><dd>{euroDe(d.gross_cents)}</dd></div>
        </dl>
        <a href={`/dokument/${token}/pdf`} className="btn btn-secondary mt-6">{label} als PDF herunterladen</a>
      </div>

      <div className="mt-8" aria-live="polite">
        {d.kind === "offer" && d.status === "open" && !expired && (
          <section className="rounded-[var(--radius-card)] bg-linen/70 p-6 md:p-8">
            <h2 className="text-2xl">Angebot annehmen</h2>
            <p className="mt-2 text-ink-soft">Passt alles? Dann nehmen Sie das Angebot hier direkt an – wir melden uns zur Bestätigung.</p>
            <div className="mt-5"><AcceptOffer token={token} defaultName={d.customer_name} /></div>
          </section>
        )}
        {d.kind === "offer" && d.status === "open" && expired && <p className="rounded-xl bg-linen p-4">Dieses Angebot ist abgelaufen. Bitte sprechen Sie uns an – wir erstellen Ihnen gern ein neues.</p>}
        {d.status === "accepted" && (
          <div className="rounded-xl bg-olive/10 p-4">
            <p role="status" className="font-medium text-olive-dark">Vielen Dank! Dieses Angebot wurde angenommen{d.accepted_by ? ` von ${d.accepted_by}` : ""}. Wir melden uns in Kürze mit den nächsten Schritten.</p>
            {d.accepted_signature && (
              <figure className="mt-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- stored data URL */}
                <img src={d.accepted_signature} alt={`Unterschrift von ${d.accepted_by ?? "Kunde"}`} className="h-16 w-auto max-w-full rounded-lg bg-white p-2" />
                {d.accepted_at && <figcaption className="mt-1 text-sm text-ink-soft">Unterschrieben am {new Date(d.accepted_at).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" })}</figcaption>}
              </figure>
            )}
          </div>
        )}
        {d.status === "paid" && <p className="rounded-xl bg-olive/10 p-4 font-medium text-olive-dark">Diese Rechnung ist bezahlt. Vielen Dank!</p>}
        {d.status === "cancelled" && (
          <p className="rounded-xl bg-linen p-4">
            {d.kind === "offer"
              ? "Dieses Angebot wurde durch eine neue Version ersetzt. Sie haben sie per E-Mail erhalten – bei Fragen rufen Sie uns gern an."
              : "Diese Rechnung wurde storniert."}
          </p>
        )}
        {d.status === "declined" && <p className="rounded-xl bg-linen p-4">Dieses Angebot ist nicht mehr gültig.</p>}
      </div>
    </div>
  );
}
