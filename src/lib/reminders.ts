import "./zod";
import * as z from "zod";
import { db } from "./db";
import { sendMail } from "./email";
import { OCCASIONS, labelFor } from "./enquiry-schema";
import { dateDe, siteUrl } from "./format";
import { getSettingsFresh } from "./settings";

/*
 * Booking reminders:
 *  - calendarAlert: alarm written into the calendar feed (iPhone/Apple honour it; Google and Outlook
 *    usually use their own notification settings for subscribed calendars)
 *  - emailDays: a daily job (Vercel Cron → /api/cron/erinnerungen) mails the team about booked
 *    events that are exactly N days away. Each (event, N) is sent once.
 */

export const REMINDER_DAY_OPTIONS = [
  { value: 14, label: "14 Tage vorher" },
  { value: 7, label: "7 Tage vorher" },
  { value: 3, label: "3 Tage vorher" },
  { value: 1, label: "1 Tag vorher" },
  { value: 0, label: "Am Tag selbst" },
] as const;

export const CALENDAR_ALERT_OPTIONS = [
  { value: "none", label: "Keine Erinnerung", minutes: null },
  { value: "1h", label: "1 Stunde vorher", minutes: 60 },
  { value: "3h", label: "3 Stunden vorher", minutes: 180 },
  { value: "1d", label: "1 Tag vorher", minutes: 1440 },
  { value: "2d", label: "2 Tage vorher", minutes: 2880 },
] as const;

export const reminderSettingsSchema = z.object({
  emailEnabled: z.boolean(),
  emailDays: z.array(z.number().int().min(0).max(30)).max(5),
  calendarAlert: z.enum(["none", "1h", "3h", "1d", "2d"]),
});
export type ReminderSettings = z.infer<typeof reminderSettingsSchema>;
export const defaultReminderSettings: ReminderSettings = { emailEnabled: true, emailDays: [7, 1], calendarAlert: "1d" };

export async function getReminderSettings(): Promise<ReminderSettings> {
  const rows = await db()<{ value: unknown }[]>`select value from settings where key = 'reminders'`;
  const parsed = reminderSettingsSchema.safeParse(rows[0]?.value);
  return parsed.success ? parsed.data : defaultReminderSettings;
}

export async function saveReminderSettings(value: ReminderSettings) {
  await db()`
    insert into settings (key, value, updated_at) values ('reminders', ${db().json(value as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

export function alertMinutes(alert: ReminderSettings["calendarAlert"]): number | null {
  return CALENDAR_ALERT_OPTIONS.find((o) => o.value === alert)?.minutes ?? null;
}

type Due = {
  id: string;
  reference: string;
  event_date: string;
  event_time: string | null;
  guests: number | null;
  occasion: string | null;
  name: string;
  company: string | null;
  phone: string | null;
  city: string | null;
  venue: string | null;
  days_before: number;
};

const today = (now: Date) => now.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

function whenLabel(days: number) {
  if (days === 0) return "Heute";
  if (days === 1) return "Morgen";
  return `In ${days} Tagen`;
}

export type ReminderRun = { sent: boolean; events: number; to: string | null; reason?: string };

/** Finds booked events exactly N days ahead (for each configured N) that were not reminded yet and mails one digest. */
export async function runBookingReminders({ now = new Date(), force = false }: { now?: Date; force?: boolean } = {}): Promise<ReminderRun> {
  const cfg = await getReminderSettings();
  if (!cfg.emailEnabled && !force) return { sent: false, events: 0, to: null, reason: "Erinnerungs-E-Mails sind ausgeschaltet." };
  if (!cfg.emailDays.length) return { sent: false, events: 0, to: null, reason: "Keine Tage ausgewählt." };
  const s = await getSettingsFresh();
  const to = s.notificationEmail ?? s.email;
  if (!to) return { sent: false, events: 0, to: null, reason: "Keine Benachrichtigungs-E-Mail hinterlegt." };

  const base = today(now);
  const due = await db()<Due[]>`
    select e.id, e.reference, to_char(e.event_date, 'YYYY-MM-DD') as event_date, e.event_time, e.guests, e.occasion,
           e.name, e.company, e.phone, e.city, e.details->>'venue' as venue, d.n as days_before
      from enquiries e
      join unnest(${cfg.emailDays}::int[]) as d(n) on e.event_date = ${base}::date + d.n
     where e.status = 'booked'
       and not exists (select 1 from booking_reminders r where r.enquiry_id = e.id and r.event_date = e.event_date and r.days_before = d.n)
     order by e.event_date, e.event_time nulls first`;
  if (!due.length) return { sent: false, events: 0, to, reason: "Keine anstehenden Buchungen für die gewählten Tage." };

  const lines: string[] = [
    "Guten Morgen,",
    "",
    due.length === 1 ? "hier ist Ihre Erinnerung an eine anstehende Buchung:" : `hier sind Ihre Erinnerungen an ${due.length} anstehende Buchungen:`,
    "",
  ];
  for (const e of due) {
    const occasion = e.occasion ? labelFor(OCCASIONS, e.occasion) : "Catering";
    const who = e.company ? `${e.company} (${e.name})` : e.name;
    const place = e.venue === "al-sole" ? "im Al Sole" : e.city ? `in ${e.city}` : null;
    lines.push(
      `• ${whenLabel(e.days_before)}: ${dateDe(e.event_date)}${e.event_time ? `, ${e.event_time} Uhr` : ""} – ${occasion}, ${who}` +
        `${e.guests ? `, ${e.guests} Gäste` : ""}${place ? `, ${place}` : ""}${e.phone ? ` · Tel. ${e.phone}` : ""}`,
      `  ${siteUrl()}/admin/anfragen/${e.id}`,
    );
  }
  lines.push("", "Diese E-Mail kommt automatisch. Einstellungen → „Buchungen im Kalender“ legt fest, wann erinnert wird.");

  const first = due[0];
  const subject = due.length === 1
    ? `Erinnerung: ${whenLabel(first.days_before)} ${first.occasion ? labelFor(OCCASIONS, first.occasion) : "Catering"} – ${first.company ?? first.name}`
    : `Erinnerung: ${due.length} anstehende Buchungen`;
  const ok = await sendMail({ to, subject, text: lines.join("\n") });
  if (!ok) return { sent: false, events: due.length, to, reason: "E-Mail konnte nicht gesendet werden (E-Mail-Versand prüfen)." };
  for (const e of due) {
    await db()`insert into booking_reminders (enquiry_id, event_date, days_before) values (${e.id}, ${e.event_date}, ${e.days_before}) on conflict do nothing`;
  }
  return { sent: true, events: due.length, to };
}
