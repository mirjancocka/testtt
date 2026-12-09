import Link from "next/link";
import { OCCASIONS, labelFor } from "@/lib/enquiry-schema";
import { dateDe, dateTimeDe } from "@/lib/format";
import type { EnquiryRow } from "@/lib/admin-queries";
import { StatusBadge } from "./status-badge";

export function EnquiryTable({ rows, empty }: { rows: EnquiryRow[]; empty: string }) {
  if (rows.length === 0) {
    return <p className="rounded-xl border border-dashed border-sand bg-white p-8 text-center text-ink-soft">{empty}</p>;
  }
  return (
    <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-sand">
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="border-b border-sand bg-linen/50 text-xs uppercase tracking-wider text-ink-soft">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">Anfrage</th>
            <th scope="col" className="px-4 py-3 font-semibold">Anlass</th>
            <th scope="col" className="px-4 py-3 font-semibold">Termin</th>
            <th scope="col" className="px-4 py-3 font-semibold">Gäste</th>
            <th scope="col" className="px-4 py-3 font-semibold">Ort</th>
            <th scope="col" className="px-4 py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-sand/70">
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-cream">
              <td className="px-4 py-3">
                <Link href={`/admin/anfragen/${r.id}`} className="font-semibold text-ink hover:text-terracotta">
                  {r.name}
                </Link>
                <div className="text-xs text-ink-soft">
                  {r.reference} · {dateTimeDe(r.created_at)}
                </div>
              </td>
              <td className="px-4 py-3">{r.kind === "contact" ? <span className="text-ink-soft">Kontaktnachricht</span> : labelFor(OCCASIONS, r.occasion)}</td>
              <td className="px-4 py-3 whitespace-nowrap">{dateDe(r.event_date)}</td>
              <td className="px-4 py-3">{r.guests ?? "–"}</td>
              <td className="px-4 py-3">
                {r.postal_code ? (
                  <>
                    {r.postal_code} {r.city}
                    {r.in_delivery_area === false && <span className="ml-1 text-xs text-terracotta">(außerhalb)</span>}
                  </>
                ) : (
                  "–"
                )}
              </td>
              <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
