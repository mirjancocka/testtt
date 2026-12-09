import { fieldErrors, json, looksAutomated, sameOrigin } from "@/lib/api";
import { quoteSchema } from "@/lib/enquiry-schema";
import { createQuoteEnquiry } from "@/lib/enquiries";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Ungültige Herkunft der Anfrage." }, 403);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Ungültige Daten." }, 400);
  }
  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) return json({ error: "Bitte prüfen Sie Ihre Angaben.", fieldErrors: fieldErrors(parsed.error) }, 422);

  // Bots get a normal-looking answer, but nothing is stored or sent.
  if (looksAutomated(parsed.data)) return json({ reference: "AS-0000-00000", inDeliveryArea: null, shortNotice: false }, 201);

  try {
    const limit = await rateLimit("enquiry", clientIp(req.headers), 5, 600);
    if (!limit.ok) return json({ error: "Zu viele Anfragen in kurzer Zeit. Bitte versuchen Sie es in einigen Minuten erneut." }, 429);
    const result = await createQuoteEnquiry(parsed.data);
    if (!result.ok) return json({ error: "Bitte prüfen Sie Ihre Angaben.", fieldErrors: result.fieldErrors }, 422);
    return json({ reference: result.reference, inDeliveryArea: result.inDeliveryArea, shortNotice: result.shortNotice }, 201);
  } catch (err) {
    console.error("[enquiry] failed", err);
    return json({ error: "Ihre Anfrage konnte gerade nicht gespeichert werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt." }, 500);
  }
}
