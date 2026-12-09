import Link from "next/link";
import { EnquiryTable } from "@/components/admin/enquiry-table";
import { PAGE_SIZE, listEnquiries } from "@/lib/admin-queries";
import { requireUser } from "@/lib/auth";
import { STATUS_LABELS } from "@/lib/enquiry-schema";

export const metadata = { title: "Anfragen" };

type SP = Promise<{ status?: string; kind?: string; q?: string; page?: string; geloescht?: string; ansicht?: string }>;

export default async function EnquiriesPage({ searchParams }: { searchParams: SP }) {
  await requireUser();
  const sp = await searchParams;
  const status = sp.status && STATUS_LABELS[sp.status] ? sp.status : undefined;
  const kind = sp.kind === "quote" || sp.kind === "contact" ? sp.kind : undefined;
  const upcoming = sp.ansicht === "termine";
  const { rows, total, page } = await listEnquiries({ status, kind, q: sp.q, page: Number(sp.page) || 1, upcoming });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) => {
    const u = new URLSearchParams();
    if (status) u.set("status", status);
    if (kind) u.set("kind", kind);
    if (sp.q) u.set("q", sp.q);
    if (upcoming) u.set("ansicht", "termine");
    u.set("page", String(p));
    return `?${u}`;
  };
  const exportQs = new URLSearchParams({ ...(status ? { status } : {}), ...(kind ? { kind } : {}), ...(sp.q ? { q: sp.q } : {}) });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl">Anfragen</h1>
          <p className="mt-1 text-ink-soft">{total} {total === 1 ? "Eintrag" : "Einträge"}</p>
        </div>
        <a href={`/admin/anfragen/export?${exportQs}`} className="btn btn-secondary !min-h-10 !py-2 text-sm">CSV exportieren</a>
      </div>
      {sp.geloescht && <p role="status" className="rounded-lg bg-olive/10 px-4 py-3 text-olive-dark">Die Anfrage wurde gelöscht.</p>}
      <form method="get" className="grid gap-3 rounded-xl bg-white p-4 ring-1 ring-sand md:grid-cols-[1fr_12rem_12rem_10rem_auto] md:items-end">
        <div>
          <label htmlFor="q" className="field-label text-sm">Suche</label>
          <input id="q" name="q" defaultValue={sp.q} placeholder="Name, E-Mail, Nummer, Ort …" className="input !min-h-10" />
        </div>
        <div>
          <label htmlFor="status" className="field-label text-sm">Status</label>
          <select id="status" name="status" defaultValue={status ?? ""} className="input !min-h-10">
            <option value="">Alle (ohne Spam)</option>
            {Object.entries(STATUS_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="kind" className="field-label text-sm">Art</label>
          <select id="kind" name="kind" defaultValue={kind ?? ""} className="input !min-h-10">
            <option value="">Alle</option>
            <option value="quote">Angebotsanfragen</option>
            <option value="contact">Kontaktnachrichten</option>
          </select>
        </div>
        <div>
          <label htmlFor="ansicht" className="field-label text-sm">Sortierung</label>
          <select id="ansicht" name="ansicht" defaultValue={upcoming ? "termine" : ""} className="input !min-h-10">
            <option value="">Neueste zuerst</option>
            <option value="termine">Nächste Termine</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-primary !min-h-10 !py-2" type="submit">Filtern</button>
          <Link href="/admin/anfragen" className="btn btn-secondary !min-h-10 !py-2">Zurücksetzen</Link>
        </div>
      </form>
      <EnquiryTable rows={rows} empty={sp.q || status || kind ? "Keine Anfragen für diese Filter." : "Noch keine Anfragen."} />
      {pages > 1 && (
        <nav aria-label="Seiten" className="flex items-center justify-between">
          {page > 1 ? <Link className="font-semibold text-terracotta" href={qs(page - 1)}>← Zurück</Link> : <span />}
          <span className="text-sm text-ink-soft">Seite {page} von {pages}</span>
          {page < pages ? <Link className="font-semibold text-terracotta" href={qs(page + 1)}>Weiter →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
