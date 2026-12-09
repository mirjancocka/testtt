import { NextResponse } from "next/server";
import { handleStripeEvent, stripe } from "@/lib/payments";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !process.env.STRIPE_SECRET_KEY) return new NextResponse("Payments not configured", { status: 503 });
  if (!signature) return new NextResponse("Missing signature", { status: 400 });
  const raw = await req.text();
  let event;
  try {
    event = stripe().webhooks.constructEvent(raw, signature, secret);
  } catch (err) {
    console.warn("[stripe] invalid signature", (err as Error).message);
    return new NextResponse("Invalid signature", { status: 400 });
  }
  try {
    await handleStripeEvent(event);
  } catch (err) {
    console.error("[stripe] handler failed", err);
    return new NextResponse("Handler error", { status: 500 });
  }
  return NextResponse.json({ received: true });
}
