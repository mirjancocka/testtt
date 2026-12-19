import Link from "next/link";
import { DocStatus } from "@/components/admin/doc-status";
import { requireUser } from "@/lib/auth";
import { DOC_STATUS_LABEL, euroDe } from "@/lib/document-math";
import { listDocuments } from "@/lib/documents";
import { dateDe } from "@/lib/format";

export const metadata = { title: "Angebote & Rechnungen" };

type SP = Promise<{ art?: string; status?: string; q?: string; geloescht?: string }>;

export default async function DocumentsPage({ searchParams }: { searchParams: SP }) {
  await requireUser();
  const sp = await searchParams;
  const kind = sp.art === "angebote" ? "offer" : sp.art === "rechnungen" ? "invoice" : undefined;
  const status = sp.status && DOC_STATUS_LABEL[sp.status] ? sp.status : undefined;
  const rows = await listDocuments({ kind, status, q: sp.q });
  const openInvoices = rows.filter((r) => r.kind === "invoice" && r.status === "open");
  const tab = (art: string | undefined, label: string) => (
    <Link
      href={art ? `/admin/dokumente?art=${art}` : "/admin/dokumente"}
      aria-current={sp.art === art ? "page" : undefined}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold ${sp.art === art ? "bg-ink text-cream" : "bg-white ring-1 ring-sand hover:ring-terracotta"}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl">Angebote & Rechnungen</h1>
          <p className="mt-1 text-ink-soft">
            {rows.length} {rows.length === 1 ? "Dokument" : "Dokumente"}
            {openInvoices.length > 0 && <> · offene Rechnungen: <strong>{euroDe(openInvoices.reduce((a, r) => a + r.gross_cents, 0))}</strong></>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/dokumente/neu?art=angebot" className="btn btn-primary !min-h-10 !py-2 text-sm">Neues Angebot</Link>
          <Link href="/admin/dokumente/neu?art=rechnung" className="btn btn-secondary !min-h-10 !py-2 text-sm">Neue Rechnung</Link>
        </div>
      </div>
      {sp.geloescht && <p role="status" className="rounded-lg bg-olive/10 px-4 py-3 text-olive-dark">Der Entwurf wurde gelöscht.</p>}
      <nav aria-label="Dokumentart" className="flex flex-wrap gap-2">
        {tab(undefined, "Alle")}
        {tab("angebote", "Angebote")}
        {tab("rechnungen", "Rechnungen")}
      </nav>
      <form method="get" className="grid gap-3 rounded-xl bg-white p-4 ring-1 ring-sand md:grid-cols-[1fr_12rem_auto] md:items-end">
        {sp.art && <input type="hidden" name="art" value={sp.art} />}
        <div>
          <label htmlFor="q" className="field-label text-sm">Suche</label>
          <input id="q" name="q" defaultValue={sp.q} placeholder="Kunde, Nummer, Betreff …" className="input !min-h-10" />
        </div>
        <div>
          <label htmlFor="status" className="field-label text-sm">Status</label>
          <select id="status" name="status" defaultValue={status ?? ""} className="input !min-h-10">
            <option value="">Alle</option>
            {Object.entries(DOC_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <button className="btn btn-primary !min-h-10 !py-2" type="submit">Filtern</button>
      </form>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sand bg-white p-8 text-center text-ink-soft">Noch keine Dokumente. Erstellen Sie ein Angebot direkt hier oder aus einer Anfrage heraus.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-sand">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="border-b border-sand bg-linen/50 text-xs uppercase tracking-wider text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Nummer</th>
                <th scope="col" className="px-4 py-3 font-semibold">Kunde</th>
                <th scope="col" className="px-4 py-3 font-semibold">Betreff</th>
                <th scope="col" className="px-4 py-3 font-semibold">Datum</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Betrag</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/70">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-cream">
                  <td className="px-4 py-3">
                    <Link href={`/admin/dokumente/${r.id}`} className="font-semibold hover:text-terracotta">{r.number ?? "Entwurf"}</Link>
                    <div className="text-xs text-ink-soft">{r.kind === "offer" ? "Angebot" : "Rechnung"}</div>
                  </td>
                  <td className="px-4 py-3">{r.customer_name}{r.customer_company && <div className="text-xs text-ink-soft">{r.customer_company}</div>}</td>
                  <td className="px-4 py-3">{r.title || "–"}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{dateDe(r.issue_date)}</td>
                  <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">{euroDe(r.gross_cents)}</td>
                  <td className="px-4 py-3">
                    <DocStatus status={r.status} />
                    {r.sent_at && (
                      <div className="mt-1 text-xs whitespace-nowrap text-ink-soft">
                        {r.viewed_at ? "✓ online angesehen" : r.email_opened_at ? "✓ E-Mail geöffnet" : "gesendet, ungeöffnet"}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
