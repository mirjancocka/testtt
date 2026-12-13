import "server-only";
import { randomBytes } from "node:crypto";
import Stripe from "stripe";
import { db } from "./db";
import { siteUrl } from "./format";

export type Payment = {
  id: string;
  enquiry_id: string;
  token: string;
  description: string;
  amount_cents: number;
  status: "open" | "pending" | "paid" | "failed" | "expired" | "cancelled";
  stripe_session_id: string | null;
  created_at: string;
  paid_at: string | null;
};

export function paymentsEnabled(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

let client: Stripe | null = null;
export function stripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not configured");
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

export async function createPaymentRequest(enquiryId: string, description: string, amountCents: number) {
  const token = randomBytes(18).toString("base64url");
  const [row] = await db()<Payment[]>`
    insert into payments (enquiry_id, token, description, amount_cents)
    values (${enquiryId}, ${token}, ${description}, ${amountCents}) returning *`;
  return row;
}

export async function paymentByToken(token: string): Promise<Payment | null> {
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(token)) return null;
  const rows = await db()<Payment[]>`select * from payments where token = ${token}`;
  return rows[0] ?? null;
}

export async function paymentsForEnquiry(enquiryId: string): Promise<Payment[]> {
  return db()<Payment[]>`select * from payments where enquiry_id = ${enquiryId} order by created_at desc`;
}

/** Creates a Stripe Checkout session for an open payment request and returns its URL. */
export async function startCheckout(payment: Payment, customerEmail: string, businessName: string): Promise<string> {
  const base = siteUrl();
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    locale: "de",
    customer_email: customerEmail,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: payment.amount_cents,
          product_data: { name: payment.description, description: businessName },
        },
      },
    ],
    metadata: { payment_id: payment.id },
    payment_intent_data: { metadata: { payment_id: payment.id } },
    success_url: `${base}/zahlung/${payment.token}?r=erfolg`,
    cancel_url: `${base}/zahlung/${payment.token}?r=abgebrochen`,
  });
  await db()`update payments set stripe_session_id = ${session.id}, updated_at = now() where id = ${payment.id}`;
  if (!session.url) throw new Error("Stripe returned no checkout URL");
  return session.url;
}

async function setStatus(sessionId: string, paymentId: string | undefined, status: Payment["status"]) {
  const sql = db();
  const rows = await sql<{ id: string; enquiry_id: string; status: string }[]>`
    update payments set status = ${status}, updated_at = now(),
      paid_at = case when ${status} = 'paid' then now() else paid_at end
    where (stripe_session_id = ${sessionId} or id::text = ${paymentId ?? ""}) and status <> 'paid'
    returning id, enquiry_id, status`;
  for (const r of rows) {
    await sql`insert into enquiry_events (enquiry_id, type, detail) values (${r.enquiry_id}, 'payment', ${`Zahlung: ${status}`})`;
    if (status === "paid") {
      // an online-paid invoice is marked paid as well
      const docs = await sql<{ id: string }[]>`
        update documents set status = 'paid', paid_at = now(), updated_at = now()
        where id = (select document_id from payments where id = ${r.id}) and status = 'open' returning id`;
      for (const d of docs) await sql`insert into document_events (document_id, type, detail) values (${d.id}, 'event', 'Online bezahlt (Stripe)')`;
    }
  }
}

/** Applies a verified Stripe event. Idempotent: a paid payment is never changed again. */
export async function handleStripeEvent(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object;
      await setStatus(s.id, s.metadata?.payment_id, s.payment_status === "paid" ? "paid" : "pending");
      break;
    }
    case "checkout.session.async_payment_succeeded":
      await setStatus(event.data.object.id, event.data.object.metadata?.payment_id, "paid");
      break;
    case "checkout.session.async_payment_failed":
      await setStatus(event.data.object.id, event.data.object.metadata?.payment_id, "failed");
      break;
    case "checkout.session.expired":
      // The customer can start a new checkout from the same payment link.
      await db()`update payments set status = 'open', stripe_session_id = null, updated_at = now()
        where stripe_session_id = ${event.data.object.id} and status in ('open','pending')`;
      break;
  }
}

export const PAYMENT_STATUS_LABELS: Record<Payment["status"], string> = {
  open: "Offen",
  pending: "In Bearbeitung",
  paid: "Bezahlt",
  failed: "Fehlgeschlagen",
  expired: "Abgelaufen",
  cancelled: "Storniert",
};
