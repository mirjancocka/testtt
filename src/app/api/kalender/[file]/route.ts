import { bookedEvents, buildCalendar, tokenMatches } from "@/lib/calendar-feed";
import { alertMinutes, getReminderSettings } from "@/lib/reminders";

export const dynamic = "force-dynamic";

/** GET /api/kalender/<secret>.ics – booked events for Outlook / Google / Apple calendar subscriptions. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const token = file.replace(/\.ics$/i, "");
  if (!(await tokenMatches(token))) {
    return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  }
  const [rows, cfg] = await Promise.all([bookedEvents(), getReminderSettings()]);
  const body = buildCalendar(rows, new Date(), alertMinutes(cfg.calendarAlert));
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="al-sole-buchungen.ics"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
