import { requireUser } from "@/lib/auth";
import { buildConfirmation, SAMPLE_CONFIRMATION } from "@/lib/enquiry-mail";

export const dynamic = "force-dynamic";

/** The customer confirmation e-mail with sample data, as the customer would see it. */
export async function GET() {
  await requireUser("owner");
  const mail = await buildConfirmation(SAMPLE_CONFIRMATION);
  return new Response(mail.html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
