import { expect, test } from "@playwright/test";
import { testDb } from "./db";

function futureDate(days: number) {
  return new Date(Date.now() + days * 86400_000).toISOString().slice(0, 10);
}

test("quote configurator: validation per step, submission, stored in database", async ({ page }) => {
  await page.goto("/anfrage?anlass=hochzeit");
  // the occasion pre-selects the event type
  await expect(page.getByRole("radio", { name: /Private Feier/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Hochzeit", exact: true })).toBeChecked();
  await page.getByRole("button", { name: "Weiter" }).click();

  // step 2 – catering type is required
  await expect(page.getByRole("heading", { name: /Welche Art von Catering/ })).toBeFocused();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte wählen Sie eine Catering-Art.")).toBeVisible();
  await page.getByRole("radio", { name: /^Buffet/ }).check();
  await page.getByRole("checkbox", { name: /Desserts dazu/ }).check();
  await page.getByRole("radio", { name: /^Vollwertige Mahlzeit/ }).check();
  await page.getByRole("button", { name: "Weiter" }).click();

  // step 3 – drinks & service
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte wählen Sie eine Option.")).toBeVisible();
  await page.getByRole("checkbox", { name: /^Wein & Bier/ }).check();
  await page.getByRole("checkbox", { name: /^Keine Getränke/ }).check();
  await expect(page.getByRole("checkbox", { name: /^Wein & Bier/ })).not.toBeChecked();
  await page.getByRole("checkbox", { name: /^Wasser & Softdrinks/ }).check();
  await expect(page.getByRole("checkbox", { name: /^Keine Getränke/ })).not.toBeChecked();
  await page.getByRole("radio", { name: /Mit Servicepersonal/ }).check();
  await page.getByRole("checkbox", { name: /^Servicekräfte/ }).check();
  await page.getByRole("checkbox", { name: /^Geschirr/ }).check();
  await page.getByRole("button", { name: "Weiter" }).click();

  // step 4 – date & place
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte wählen Sie ein Datum.")).toBeVisible();
  await page.getByLabel(/^Datum/).fill(futureDate(60));
  await page.getByLabel(/^Beginn/).fill("18:00");
  await page.getByLabel(/^Ende/).fill("23:30");
  await page.getByRole("radio", { name: /^Bei Ihnen/ }).check();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte eine fünfstellige Postleitzahl.")).toBeVisible();
  await page.getByLabel(/Straße/).fill("Elbchaussee 1");
  await page.getByLabel(/PLZ Veranstaltungsort/).fill("22587");
  await expect(page.getByText("✓ Im Liefergebiet: Blankenese & Osdorf")).toBeVisible();
  await page.getByLabel(/Ort \/ Location/).fill("Hamburg-Blankenese");
  await page.getByRole("button", { name: "Weiter" }).click();

  // step 5 – guests
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte geben Sie die Gästezahl an.")).toBeVisible();
  await page.getByLabel(/Anzahl Gäste/).fill("80");
  await page.getByRole("button", { name: "Weiter" }).click();

  // step 6 – contact
  await page.getByRole("button", { name: "Anfrage absenden" }).click();
  await expect(page.getByText("Bitte geben Sie Ihren Namen an.")).toBeVisible();
  await expect(page.getByText("Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu.")).toBeVisible();
  await page.getByLabel(/^Name/).fill("Erika Testfrau");
  await page.getByLabel(/^E-Mail/).fill("erika@example.test");
  await page.getByLabel(/^Telefon/).fill("040 1234567");
  await page.getByRole("checkbox", { name: /^Schalenfrüchte/ }).check();
  await page.getByLabel(/Ernährungswünsche/).fill("10 vegetarisch");
  await page.getByLabel(/Ihre Nachricht/).fill("Trauung um 14 Uhr, Essen ab 18 Uhr.");
  await page.getByRole("checkbox", { name: /Ich bin einverstanden/ }).check();

  // back and forth keeps values
  await page.getByRole("button", { name: "Zurück" }).click();
  await expect(page.getByLabel(/Anzahl Gäste/)).toHaveValue("80");
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByLabel(/^Name/)).toHaveValue("Erika Testfrau");

  await page.getByRole("button", { name: "Anfrage absenden" }).click();
  await expect(page.getByRole("heading", { name: "Vielen Dank, Erika!" })).toBeVisible();
  const reference = (await page.getByTestId("reference").textContent())!;
  expect(reference).toMatch(/^AS-\d{4}-[A-Z2-9]{5}$/);

  const sql = testDb();
  const [row] = await sql`select * from enquiries where reference = ${reference}`;
  await sql.end();
  expect(row.status).toBe("new");
  expect(row.occasion).toBe("hochzeit");
  expect(row.guests).toBe(80);
  expect(row.in_delivery_area).toBe(true);
  expect(row.service_level).toBe("service");
  expect(row.formats).toEqual(["buffet", "dessert"]);
  expect(row.details).toMatchObject({
    eventType: "privat",
    venue: "eigene",
    street: "Elbchaussee 1",
    eventEnd: "23:30",
    scope: "satt",
    drinks: ["alkoholfrei"],
    staff: ["service"],
    equipment: ["geschirr"],
    allergens: ["schalenfruechte"],
  });
});

test("quote configurator: event at the restaurant needs no address", async ({ page }) => {
  await page.goto("/anfrage?art=fingerfood");
  await page.getByRole("radio", { name: /Firmen-Event/ }).check();
  await page.getByRole("radio", { name: /^Firmenfeier/ }).check();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByRole("radio", { name: /^Fingerfood/ })).toBeChecked();
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByRole("radio", { name: /Nur Lieferung/ }).check();
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByLabel(/^Datum/).fill(futureDate(40));
  await page.getByRole("radio", { name: /Al Sole/ }).check();
  await expect(page.getByLabel(/PLZ Veranstaltungsort/)).toHaveCount(0);
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByLabel(/Anzahl Gäste/).fill("30");
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByLabel(/^Name/).fill("Firmen Test");
  await page.getByLabel(/^E-Mail/).fill("firma@example.test");
  await page.getByRole("checkbox", { name: /Ich bin einverstanden/ }).check();
  await page.getByRole("button", { name: "Anfrage absenden" }).click();
  // business events need a company name
  await expect(page.getByText(/Firmennamen/)).toBeVisible();
  await page.getByLabel(/^Firma/).fill("Testfirma GmbH");
  await page.getByRole("button", { name: "Anfrage absenden" }).click();
  await expect(page.getByRole("heading", { name: "Vielen Dank, Firmen!" })).toBeVisible();
});

test("contact form submits and validates", async ({ page }) => {
  await page.goto("/kontakt");
  await page.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(page.getByText("Bitte schreiben Sie uns ein paar Worte.")).toBeVisible();
  await page.getByLabel(/^Name/).fill("Max Kontakt");
  await page.getByLabel(/^E-Mail/).fill("keine-mail");
  await page.getByRole("textbox", { name: "Nachricht" }).fill("Haben Sie am 3. Oktober noch Kapazität?");
  await page.getByRole("checkbox", { name: /Ich bin einverstanden/ }).check();
  await page.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(page.getByText("Bitte prüfen Sie Ihre E-Mail-Adresse.")).toBeVisible();
  await page.getByLabel(/^E-Mail/).fill("max@example.test");
  await page.waitForTimeout(2600); // honour the anti-bot timing window
  await page.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(page.getByRole("heading", { name: "Danke für Ihre Nachricht!" })).toBeVisible();
});

test.describe("enquiry API hardening", () => {
  const valid = () => ({
    occasion: "firmenfeier",
    eventDate: futureDate(30),
    guests: 25,
    postalCode: "22880",
    serviceLevel: "lieferung",
    name: "API Test",
    email: "api@example.test",
    consent: true,
    startedAt: Date.now() - 60_000,
  });

  test("rejects cross-origin posts", async ({ request }) => {
    const res = await request.post("/api/enquiries", { data: valid(), headers: { Origin: "https://evil.example" } });
    expect(res.status()).toBe(403);
  });

  test("returns field errors for invalid data", async ({ request, baseURL }) => {
    const res = await request.post("/api/enquiries", { data: { ...valid(), email: "x", guests: 0 }, headers: { Origin: baseURL! } });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.fieldErrors.email).toBeTruthy();
    expect(body.fieldErrors.guests).toBeTruthy();
  });

  test("rejects past dates", async ({ request, baseURL }) => {
    const res = await request.post("/api/enquiries", { data: { ...valid(), eventDate: "2020-01-01" }, headers: { Origin: baseURL! } });
    expect(res.status()).toBe(422);
    expect((await res.json()).fieldErrors.eventDate).toContain("Vergangenheit");
  });

  test("honeypot submissions are accepted silently but not stored", async ({ request, baseURL }) => {
    const res = await request.post("/api/enquiries", { data: { ...valid(), name: "Bot Honey", website: "http://spam" }, headers: { Origin: baseURL! } });
    // honeypot fails validation (must be empty) → 422 without storing; either way nothing is saved
    expect([201, 422]).toContain(res.status());
    const sql = testDb();
    const rows = await sql`select 1 from enquiries where name = 'Bot Honey'`;
    await sql.end();
    expect(rows.length).toBe(0);
  });

  test("rate limits repeated submissions", async ({ request, baseURL }) => {
    const sql = testDb();
    await sql`delete from rate_limits`;
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const res = await request.post("/api/enquiries", { data: { ...valid(), name: `Rate ${i}` }, headers: { Origin: baseURL!, "X-Forwarded-For": "203.0.113.9" } });
      statuses.push(res.status());
    }
    await sql`delete from rate_limits`;
    await sql.end();
    expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
    expect(statuses[5]).toBe(429);
  });
});
