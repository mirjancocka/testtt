import "server-only";
import { db } from "./db";

export type EnquiryRow = {
  id: string;
  reference: string;
  kind: "quote" | "contact";
  status: string;
  occasion: string | null;
  event_date: string | null;
  event_time: string | null;
  guests: number | null;
  postal_code: string | null;
  city: string | null;
  in_delivery_area: boolean | null;
  service_level: string | null;
  formats: string[];
  package_id: string | null;
  package_name: string | null;
  dietary_notes: string | null;
  details: import("./enquiry-schema").EnquiryDetails | null;
  budget: string | null;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  internal_notes: string;
  quoted_amount_cents: number | null;
  created_at: string;
  updated_at: string;
};

export const PAGE_SIZE = 25;

export async function listEnquiries(opts: { status?: string; kind?: string; q?: string; page?: number; upcoming?: boolean }) {
  const sql = db();
  const page = Math.max(1, opts.page ?? 1);
  const q = opts.q?.trim() ? `%${opts.q.trim().replace(/[%_\\]/g, (m) => `\\${m}`)}%` : null;
  const where = sql`
    where true
    ${opts.status ? sql`and e.status = ${opts.status}` : sql``}
    ${!opts.status ? sql`and e.status <> 'spam'` : sql``}
    ${opts.kind ? sql`and e.kind = ${opts.kind}` : sql``}
    ${opts.upcoming ? sql`and e.event_date >= current_date` : sql``}
    ${q ? sql`and (e.name ilike ${q} or e.email ilike ${q} or e.reference ilike ${q} or coalesce(e.company,'') ilike ${q} or coalesce(e.city,'') ilike ${q})` : sql``}`;
  const rows = await sql<(EnquiryRow & { total: number })[]>`
    select e.*, to_char(e.event_date, 'YYYY-MM-DD') as event_date, p.name as package_name, count(*) over()::int as total
    from enquiries e left join packages p on p.id = e.package_id
    ${where}
    order by ${opts.upcoming ? sql`e.event_date asc` : sql`e.created_at desc`}
    limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}`;
  return { rows, total: rows[0]?.total ?? 0, page };
}

export async function getEnquiry(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sql = db();
  const [[row], events] = await Promise.all([
    sql<EnquiryRow[]>`
    select e.*, to_char(e.event_date, 'YYYY-MM-DD') as event_date, p.name as package_name
    from enquiries e left join packages p on p.id = e.package_id where e.id = ${id}`,
    sql<{ id: number; type: string; detail: string; created_at: string; actor_name: string | null }[]>`
    select ev.id, ev.type, ev.detail, ev.created_at, u.name as actor_name
    from enquiry_events ev left join admin_users u on u.id = ev.actor
    where ev.enquiry_id = ${id} order by ev.created_at desc`,
  ]);
  if (!row) return null;
  return { row, events };
}

export async function dashboardStats() {
  const sql = db();
  const [[counts], upcoming, latest] = await Promise.all([
    sql<{ new: number; open: number; booked_upcoming: number; last30: number }[]>`
    select
      count(*) filter (where status = 'new')::int as new,
      count(*) filter (where status in ('contacted','quoted'))::int as open,
      count(*) filter (where status = 'booked' and event_date >= current_date)::int as booked_upcoming,
      count(*) filter (where created_at > now() - interval '30 days' and status <> 'spam')::int as last30
    from enquiries`,
    sql<EnquiryRow[]>`
    select e.*, to_char(e.event_date, 'YYYY-MM-DD') as event_date, p.name as package_name from enquiries e
    left join packages p on p.id = e.package_id
    where e.status in ('booked','quoted','contacted','new') and e.event_date between current_date and current_date + 45
    order by e.event_date asc limit 8`,
    sql<EnquiryRow[]>`
    select e.*, to_char(e.event_date, 'YYYY-MM-DD') as event_date, null as package_name from enquiries e
    where e.status <> 'spam' order by e.created_at desc limit 8`,
  ]);
  return { counts, upcoming, latest };
}
