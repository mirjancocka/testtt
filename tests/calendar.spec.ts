import { expect, test } from "@playwright/test";
import { testDb } from "./db";
import { OWNER } from "./global-setup";

// Owner creates a private calendar link; booked enquiries show up as iCalendar events.
test("calendar feed: private link lists booked events and can be revoked", async ({ page, request }) => {
  const sql = testDb();
  const ref = `AS-2099-K${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const other = `${ref}X`;
  const [booked] = await sql`insert into enquiries (reference, kind, status, occasion, event_date, event_time, guests, postal_code, city, name, company, email, phone, details, consent_at)
    values (${ref}, 'quote', 'booked', 'hochzeit', current_date + 30, '17:30', 80, '22880', 'Wedel', 'Kalender, Test; Person', null, 'kal@example.test', '0410 123',
            ${sql.json({ venue: "al-sole", eventEnd: "01:00" })}, now()) returning id`;
  await sql`insert into enquiries (reference, kind, status, occasion, event_date, guests, name, email, consent_at)
    values (${other}, 'quote', 'new', 'geburtstag', current_date + 31, 20, 'Nicht Gebucht', 'n@example.test', now())`;

  try {
    await page.goto("/admin/login");
    await page.getByLabel("E-Mail").fill(OWNER.email);
    await page.getByLabel("Passwort").fill(OWNER.password);
    await page.getByRole("button", { name: "Anmelden" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto("/admin/einstellungen#kalender");
    const section = page.locator("#kalender");
    const create = section.getByRole("button", { name: "Kalender-Link erstellen" });
    if (await create.isVisible()) await create.click();
    const field = section.getByLabel("Ihr privater Kalender-Link");
    await expect(field).toHaveValue(/\/api\/kalender\/[A-Za-z0-9_-]{32,}\.ics$/);
    const url = new URL(await field.inputValue());

    const res = await request.get(url.pathname);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/calendar");
    const ics = (await res.text()).replace(/\r\n /g, ""); // unfold
    expect(ics).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(ics).toContain(`UID:${booked.id}@alsolecatering.de`);
    expect(ics).toContain("SUMMARY:Hochzeit: Kalender\\, Test\; Person · 80 Pers.");
    expect(ics).toMatch(/DTSTART;TZID=Europe\/Berlin:\d{8}T173000/);
    expect(ics).toMatch(/DTEND;TZID=Europe\/Berlin:\d{8}T010000/); // past midnight → next day
    expect(ics).toContain("LOCATION:Al Sole\\, Strandbaddamm 3\\, 22880 Wedel");
    expect(ics).not.toContain(other);
    expect(ics).toMatch(/BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:[^\r]+\r\nTRIGGER:-PT\d+M\r\nEND:VALARM/);
    for (const line of (await res.text()).split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);

    expect((await request.get("/api/kalender/falsch-falsch-falsch-falsch-falsch-1234.ics")).status()).toBe(404);

    // a new link invalidates the old one
    page.once("dialog", (d) => d.accept());
    await section.getByRole("button", { name: "Neuen Link erstellen" }).click();
    await expect(section.getByText(/alte Link funktioniert nicht mehr/)).toBeVisible();
    expect((await request.get(url.pathname)).status()).toBe(404);
  } finally {
    await sql`delete from enquiries where reference in (${ref}, ${other})`;
    await sql.end();
  }
});
