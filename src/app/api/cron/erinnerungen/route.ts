import { timingSafeEqual } from "node:crypto";
import sitemap from "@/app/sitemap";
import { submitSitemapIfChanged } from "@/lib/indexnow";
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
  // The daily job also tells IndexNow (Bing & co.) about the pages once, and again when pages are added.
  const indexnow = await submitSitemapIfChanged((await sitemap()).map((e) => e.url)).catch(() => ({ submitted: false, count: 0 }));
  return Response.json({ ...result, indexnow });
}
