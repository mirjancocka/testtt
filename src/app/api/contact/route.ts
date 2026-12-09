import { fieldErrors, json, looksAutomated, sameOrigin } from "@/lib/api";
import { contactSchema } from "@/lib/enquiry-schema";
import { createContactEnquiry } from "@/lib/enquiries";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Ungültige Herkunft der Anfrage." }, 403);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Ungültige Daten." }, 400);
  }
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return json({ error: "Bitte prüfen Sie Ihre Angaben.", fieldErrors: fieldErrors(parsed.error) }, 422);
  if (looksAutomated(parsed.data)) return json({ reference: "AS-0000-00000" }, 201);
  try {
    const limit = await rateLimit("contact", clientIp(req.headers), 5, 600);
    if (!limit.ok) return json({ error: "Zu viele Nachrichten in kurzer Zeit. Bitte versuchen Sie es später erneut." }, 429);
    const result = await createContactEnquiry(parsed.data);
    if (!result.ok) return json({ error: "Bitte prüfen Sie Ihre Angaben.", fieldErrors: result.fieldErrors }, 422);
    return json({ reference: result.reference }, 201);
  } catch (err) {
    console.error("[contact] failed", err);
    return json({ error: "Ihre Nachricht konnte gerade nicht gesendet werden. Bitte versuchen Sie es erneut." }, 500);
  }
}
