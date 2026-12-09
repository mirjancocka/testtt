import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/format";
import { paymentByToken, paymentsEnabled, startCheckout } from "@/lib/payments";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const back = (q = "") => NextResponse.redirect(`${siteUrl()}/zahlung/${token}${q}`, 303);
  const payment = await paymentByToken(token);
  if (!payment) return new NextResponse("Not found", { status: 404 });
  if (!paymentsEnabled() || !(payment.status === "open" || payment.status === "failed")) return back();
  const limit = await rateLimit("checkout", clientIp(req.headers), 10, 600);
  if (!limit.ok) return back("?fehler=1");
  try {
    const [enquiry] = await db()<{ email: string }[]>`select email from enquiries where id = ${payment.enquiry_id}`;
    const settings = await getSettings();
    const url = await startCheckout(payment, enquiry.email, settings.businessName);
    return NextResponse.redirect(url, 303);
  } catch (err) {
    console.error("[checkout] failed", err);
    return back("?fehler=1");
  }
}
