import { timingSafeEqual } from "node:crypto";
import { runBookingReminders } from "@/lib/reminders";

export const dynamic = "force-dynamic";

/** Called once a day by Vercel Cron (see vercel.json) with "Authorization: Bearer $CRON_SECRET". */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  if (!secret || got.length !== want.length || !timingSafeEqual(Buffer.from(got), Buffer.from(want))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await runBookingReminders();
  return Response.json(result);
}
