import { randomBytes, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import { OCCASIONS, labelFor, type EnquiryDetails } from "./enquiry-schema";
import { siteUrl } from "./format";

/*
 * Private iCalendar feed of booked events. Outlook, Google Calendar and Apple Calendar
 * subscribe to the secret URL and refresh it on their own schedule. The token lives in
 * the settings table (key "calendarFeed") and can be regenerated, which kills old links.
 */

const KEY = "calendarFeed";
export const TOKEN_RE = /^[A-Za-z0-9_-]{32,64}$/;

export async function getCalendarToken(): Promise<string | null> {
  const rows = await db()<{ value: { token?: string } }[]>`select value from settings where key = ${KEY}`;
  const t = rows[0]?.value?.token;
  return t && TOKEN_RE.test(t) ? t : null;
}

export async function rotateCalendarToken(): Promise<string> {
  const token = randomBytes(24).toString("base64url");
  await db()`
    insert into settings (key, value, updated_at) values (${KEY}, ${db().json({ token } as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
  return token;
}

export async function disableCalendarFeed(): Promise<void> {
  await db()`delete from settings where key = ${KEY}`;
}

export async function tokenMatches(candidate: string): Promise<boolean> {
  if (!TOKEN_RE.test(candidate)) return false;
  const current = await getCalendarToken();
  if (!current || current.length !== candidate.length) return false;
  return timingSafeEqual(Buffer.from(current), Buffer.from(candidate));
}

export function calendarFeedUrl(token: string): string {
  return `${siteUrl()}/api/kalender/${token}.ics`;
}

type Row = {
  id: string;
  reference: string;
  status: string;
  occasion: string | null;
  event_date: string;
  event_time: string | null;
  guests: number | null;
  postal_code: string | null;
  city: string | null;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  details: EnquiryDetails;
  updated_at: Date;
};

export async function bookedEvents(): Promise<Row[]> {
  return db()<Row[]>`
    select id, reference, status, occasion, to_char(event_date, 'YYYY-MM-DD') as event_date, event_time, guests,
           postal_code, city, name, company, email, phone, details, updated_at
      from enquiries
     where status in ('booked','completed') and event_date is not null
       and event_date >= current_date - 400
     order by event_date`;
}

/* ---------- iCalendar (RFC 5545) ---------- */

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Folds lines at 75 octets, as the spec requires. */
function fold(line: string): string {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let cur = "";
  for (const ch of line) {
    const limit = parts.length ? 74 : 75;
    if (Buffer.byteLength(cur + ch, "utf8") > limit) {
      parts.push(cur);
      cur = "";
    }
    cur += ch;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const hhmm = (s: string | null | undefined) => {
  const m = s?.match(/^(\d{1,2})[:.](\d{2})/);
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  return h < 24 && min < 60 ? { h, min } : null;
};
const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (iso: string) => iso.replace(/-/g, "");
function nextDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

const VTIMEZONE = [
  "BEGIN:VTIMEZONE", "TZID:Europe/Berlin",
  "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
  "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
  "END:VTIMEZONE",
];

/** Default length of a timed event when the customer gave no end time. */
const DEFAULT_HOURS = 4;

export function eventLines(e: Row, now = new Date(), alertMin: number | null = null): string[] {
  const d = e.details ?? {};
  const occasion = e.occasion ? labelFor(OCCASIONS, e.occasion) : "Catering";
  const who = e.company ? `${e.company} (${e.name})` : e.name;
  const summary = `${occasion}: ${who}${e.guests ? ` · ${e.guests} Pers.` : ""}`;
  const place = d.venue === "al-sole"
    ? "Al Sole, Strandbaddamm 3, 22880 Wedel"
    : d.venue === "offen"
      ? "Ort noch offen"
      : [d.street, [e.postal_code, e.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");

  const lines = ["BEGIN:VEVENT", `UID:${e.id}@alsolecatering.de`, `DTSTAMP:${stamp(now)}`, `LAST-MODIFIED:${stamp(new Date(e.updated_at))}`];
  const start = hhmm(e.event_time);
  if (start) {
    let end = hhmm(d.eventEnd);
    let endDate = e.event_date;
    if (!end) end = { h: (start.h + DEFAULT_HOURS) % 24, min: start.min };
    if (end.h * 60 + end.min <= start.h * 60 + start.min) endDate = nextDay(e.event_date); // runs past midnight
    lines.push(`DTSTART;TZID=Europe/Berlin:${ymd(e.event_date)}T${pad(start.h)}${pad(start.min)}00`);
    lines.push(`DTEND;TZID=Europe/Berlin:${ymd(endDate)}T${pad(end.h)}${pad(end.min)}00`);
  } else {
    lines.push(`DTSTART;VALUE=DATE:${ymd(e.event_date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(e.event_date))}`);
  }
  const admin = `${siteUrl()}/admin/anfragen/${e.id}`;
  const desc = [
    `Vorgang ${e.reference}`,
    e.guests ? `Gäste: ${e.guests}` : null,
    start && !d.eventEnd ? `Ende nicht angegeben (Termin auf ${DEFAULT_HOURS} Std. gesetzt)` : null,
    `Kontakt: ${e.name}${e.phone ? `, ${e.phone}` : ""}, ${e.email}`,
    `Im Admin öffnen: ${admin}`,
  ].filter(Boolean).join("\n");
  lines.push(`SUMMARY:${esc(summary)}`);
  if (place) lines.push(`LOCATION:${esc(place)}`);
  lines.push(`DESCRIPTION:${esc(desc)}`, `URL:${admin}`, "STATUS:CONFIRMED", "TRANSP:OPAQUE");
  if (alertMin) {
    // all-day events start at midnight: remind at 9:00 (same day for hour options, else N days before)
    const trigger = start
      ? `-PT${alertMin}M`
      : alertMin < 1440 ? "PT9H" : `-PT${(alertMin / 60) - 9}H`;
    lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(summary)}`, `TRIGGER:${trigger}`, "END:VALARM");
  }
  lines.push("END:VEVENT");
  return lines;
}

export function buildCalendar(rows: Row[], now = new Date(), alertMin: number | null = null): string {
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Al Sole Catering//Buchungen//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "X-WR-CALNAME:Al Sole – Buchungen", "X-WR-TIMEZONE:Europe/Berlin",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H", "X-PUBLISHED-TTL:PT1H",
    ...VTIMEZONE,
    ...rows.flatMap((r) => eventLines(r, now, alertMin)),
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
