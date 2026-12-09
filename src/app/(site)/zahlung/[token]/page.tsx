import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { euro } from "@/lib/format";
import { PAYMENT_STATUS_LABELS, paymentByToken, paymentsEnabled } from "@/lib/payments";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Zahlung", robots: { index: false, follow: false } };

export default async function ZahlungPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ r?: string; fehler?: string }>;
}) {
  const [{ token }, sp, settings] = await Promise.all([params, searchParams, getSettings()]);
  const payment = await paymentByToken(token);
  if (!payment) notFound();
  const [enquiry] = await db()<{ reference: string; name: string }[]>`select reference, name from enquiries where id = ${payment.enquiry_id}`;
  const canPay = paymentsEnabled() && (payment.status === "open" || payment.status === "failed");

  return (
    <div className="container-page max-w-xl py-16">
      <p className="eyebrow">Zahlung · {enquiry.reference}</p>
      <h1 className="mt-3 text-4xl">{payment.description}</h1>
      <div className="mt-8 rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-sand">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-ink-soft">Betrag</span>
          <span className="font-display text-4xl">{euro(payment.amount_cents)}</span>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <span className="text-ink-soft">Status</span>
          <span data-testid="payment-status" className={`rounded-full px-3 py-1 text-sm font-semibold ${payment.status === "paid" ? "bg-olive text-cream" : "bg-linen"}`}>
            {PAYMENT_STATUS_LABELS[payment.status]}
          </span>
        </div>

        <div className="mt-6" aria-live="polite">
          {payment.status === "paid" && <p className="rounded-xl bg-olive/10 p-4 font-medium text-olive-dark">Vielen Dank, {enquiry.name}! Ihre Zahlung ist bei uns eingegangen.</p>}
          {payment.status === "pending" && <p className="rounded-xl bg-linen p-4">Ihre Zahlung wird noch verarbeitet (z. B. bei SEPA-Lastschrift kann das einige Tage dauern). Sie müssen nichts weiter tun.</p>}
          {payment.status !== "paid" && payment.status !== "pending" && sp.r === "erfolg" && (
            <p className="rounded-xl bg-linen p-4">Danke! Wir warten noch auf die Bestätigung des Zahlungsanbieters. Bitte laden Sie die Seite in einem Moment neu.</p>
          )}
          {sp.r === "abgebrochen" && payment.status !== "paid" && <p className="rounded-xl bg-linen p-4">Die Zahlung wurde abgebrochen. Sie können es jederzeit erneut versuchen.</p>}
          {payment.status === "failed" && <p className="rounded-xl bg-[#a3261a]/5 p-4 text-[#7d1c12]">Die letzte Zahlung ist fehlgeschlagen. Bitte versuchen Sie es erneut oder wählen Sie eine andere Zahlungsart.</p>}
          {sp.fehler && <p role="alert" className="rounded-xl bg-[#a3261a]/5 p-4 text-[#7d1c12]">Die Zahlung konnte gerade nicht gestartet werden. Bitte versuchen Sie es später erneut.</p>}
          {(payment.status === "cancelled" || payment.status === "expired") && <p className="rounded-xl bg-linen p-4">Dieser Zahlungslink ist nicht mehr gültig. Bitte wenden Sie sich an uns.</p>}
        </div>

        {canPay && (
          <form action={`/api/payments/${payment.token}/checkout`} method="post" className="mt-6">
            <button className="btn btn-primary w-full" type="submit">Jetzt sicher bezahlen</button>
            <p className="mt-3 text-center text-sm text-ink-soft">Sie werden zu unserem Zahlungsanbieter Stripe weitergeleitet.</p>
          </form>
        )}
        {!paymentsEnabled() && payment.status === "open" && (
          <p className="mt-6 text-ink-soft">Online-Zahlung ist derzeit nicht verfügbar. Bitte überweisen Sie den Betrag gemäß Angebot oder kontaktieren Sie uns{settings.email ? ` unter ${settings.email}` : ""}.</p>
        )}
      </div>
    </div>
  );
}
