import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { BUDGETS, FORMATS, OCCASIONS, SERVICE_LEVELS, STATUS_LABELS, labelFor } from "@/lib/enquiry-schema";

const esc = (v: unknown) => {
  let s = v === null || v === undefined ? "" : String(v);
  // Neutralise spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const kind = url.searchParams.get("kind");
  const sql = db();
  const rows = await sql`
    select e.*, to_char(e.event_date, 'YYYY-MM-DD') as event_date, p.name as package_name
    from enquiries e left join packages p on p.id = e.package_id
    where true
    ${status && STATUS_LABELS[status] ? sql`and e.status = ${status}` : sql`and e.status <> 'spam'`}
    ${kind === "quote" || kind === "contact" ? sql`and e.kind = ${kind}` : sql``}
    order by e.created_at desc limit 5000`;
  const header = ["Nummer", "Eingang", "Art", "Status", "Anlass", "Datum", "Uhrzeit", "Gäste", "PLZ", "Ort", "Im Liefergebiet", "Service", "Formate", "Menü", "Budget", "Ernährung", "Name", "Firma", "E-Mail", "Telefon", "Nachricht", "Angebot (EUR)", "Notizen"];
  const lines = rows.map((r) =>
    [
      r.reference,
      new Date(r.created_at).toISOString(),
      r.kind === "quote" ? "Angebot" : "Kontakt",
      STATUS_LABELS[r.status],
      labelFor(OCCASIONS, r.occasion),
      r.event_date,
      r.event_time,
      r.guests,
      r.postal_code,
      r.city,
      r.in_delivery_area === null ? "" : r.in_delivery_area ? "ja" : "nein",
      labelFor(SERVICE_LEVELS, r.service_level),
      (r.formats as string[]).map((f) => labelFor(FORMATS, f)).join(", "),
      r.package_name,
      labelFor(BUDGETS, r.budget),
      r.dietary_notes,
      r.name,
      r.company,
      r.email,
      r.phone,
      r.message,
      r.quoted_amount_cents === null ? "" : (r.quoted_amount_cents / 100).toFixed(2).replace(".", ","),
      r.internal_notes,
    ]
      .map(esc)
      .join(";"),
  );
  const body = "﻿" + [header.map(esc).join(";"), ...lines].join("\r\n");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="anfragen-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
